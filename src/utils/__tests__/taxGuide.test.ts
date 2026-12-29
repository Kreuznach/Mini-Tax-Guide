import { describe, expect, it } from 'vitest';
import businessTypesData from '../../data/businessTypes.json';
import industriesData from '../../data/industries.json';
import taxCalendarData from '../../data/taxCalendar.json';
import taxSolutionsData from '../../data/taxSolutions.json';
import checklistData from '../../data/checklist.json';
import faqData from '../../data/faq.json';
import officialLinksData from '../../data/officialLinks.json';
import type {
  BusinessTypeProfile,
  ChecklistItem,
  FaqItem,
  Industry,
  OfficialLink,
  TaxEvent,
  TaxSolution,
} from '../../types';
import {
  filterEventsForProfile,
  getDeadlineMonth,
  getEventNextDeadline,
  getNextTaxEventForProfile,
  parseLocalDate,
} from '../taxDate';
import { buildTaxCalendarIcs } from '../icsExport';
import {
  computeTaxDiagnostic,
  formatManWon,
  getCorpMarginalBracket,
  getIncomeMarginalBracket,
  getYellowUmbrellaLimit,
} from '../taxDiagnostic';

const businessTypes = (businessTypesData as { types: BusinessTypeProfile[] }).types;
const industries = (industriesData as { industries: Industry[] }).industries;
const events = (taxCalendarData as { events: TaxEvent[] }).events;
const solutions = (taxSolutionsData as { solutions: TaxSolution[] }).solutions;
const checklist = (checklistData as { items: ChecklistItem[] }).items;
const faqs = (faqData as { items: FaqItem[] }).items;
const links = (officialLinksData as { links: OfficialLink[] }).links;

describe('2027 Tax Date & D-Day Utilities', () => {
  it('returns exact D-Day (0) on the deadline calendar day regardless of time', () => {
    const mayIncome = events.find(e => e.id === 'income-tax-may-2027')!;
    expect(mayIncome).toBeDefined();

    const morningOfDeadline = new Date(2027, 4, 31, 8, 30, 0);
    const lateEveningOfDeadline = new Date(2027, 4, 31, 22, 45, 0);

    expect(getEventNextDeadline(mayIncome, morningOfDeadline).dDay).toBe(0);
    expect(getEventNextDeadline(mayIncome, lateEveningOfDeadline).dDay).toBe(0);
  });

  it('computes exact D-26 for 2027-01-11 rolled-over deadline from 2026-12-16', () => {
    const dec16 = new Date(2026, 11, 16, 9, 0, 0);
    const nextSole = getNextTaxEventForProfile(events, 'sole-general', null, dec16);
    expect(nextSole).not.toBeNull();
    expect(nextSole!.event.deadline2027).toBe('2027-01-11');
    expect(nextSole!.dDay).toBe(26);
  });

  it('returns freelancer-relevant next event (excludes employer withholding)', () => {
    const dec16 = new Date(2026, 11, 16, 9, 0, 0);
    const nextFreelancer = getNextTaxEventForProfile(
      events.filter(e => e.urgent),
      'freelancer',
      'it-freelancer',
      dec16
    );
    expect(nextFreelancer).not.toBeNull();
    expect(nextFreelancer!.event.businessTypes).toContain('freelancer');
    expect(nextFreelancer!.event.id).toBe('exempt-status-feb-2027');
  });

  it('never returns a preparation suggestion as the next tax deadline', () => {
    const next = getNextTaxEventForProfile(events, 'freelancer', null, new Date(2027, 8, 1));
    expect(next!.event.type).not.toBe('prep');
    expect(next!.event.deadline2027).toBe('2027-11-30');
  });

  it('filters corporation events to include March corporate tax and August interim', () => {
    const corpEvents = filterEventsForProfile(events, 'corporation', null);
    const ids = corpEvents.map(e => e.id);
    expect(ids).toContain('corp-tax-mar-2027');
    expect(ids).toContain('corp-interim-aug-2027');
    expect(ids).not.toContain('vat-simplified-jan-2027');
  });
});

describe('RFC 5545 .ics Calendar Export', () => {
  it('anchors the event and its reminders to the deadline, not the filing start date', () => {
    const sample = events.filter(e => e.id === 'income-tax-may-2027');
    const ics = buildTaxCalendarIcs(sample, '2027 테스트 캘린더');

    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('END:VCALENDAR');
    expect(ics).toContain('DTSTART;VALUE=DATE:20270531');
    expect(ics).not.toContain('20270501');
    // May 31 inclusive -> June 1 exclusive
    expect(ics).toContain('DTEND;VALUE=DATE:20270601');
    // 3 days before at 09:00, and 09:00 on the deadline day
    expect(ics).toContain('TRIGGER:-P2DT15H');
    expect(ics).toContain('TRIGGER:PT9H');
    expect(ics).toContain('X-WR-CALNAME:2027 테스트 캘린더');
  });

  it('folds long Korean lines to 75 octets without corrupting the text', () => {
    const ics = buildTaxCalendarIcs(events);
    const encoder = new TextEncoder();
    for (const line of ics.split('\r\n')) {
      expect(encoder.encode(line).length, line).toBeLessThanOrEqual(75);
    }
    expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true);

    const unfolded = ics.replace(/\r\n /g, '');
    for (const ev of events.filter(e => e.type !== 'prep')) {
      expect(unfolded).toContain(`SUMMARY:[세무 마감] ${ev.title.replace(/[,;]/g, '\\$&')}\r\n`);
    }
  });

  it('leaves preparation suggestions out of the exported deadlines', () => {
    const ics = buildTaxCalendarIcs(events);
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(
      events.filter(e => e.type !== 'prep').length
    );
  });
});

describe('2026~2027 Tax Diagnostic & Savings Engine', () => {
  const food = industries.find(i => i.id === 'food-beverage')!;
  const online = industries.find(i => i.id === 'online-seller')!;
  const rental = industries.find(i => i.id === 'rental')!;
  const pro = industries.find(i => i.id === 'professional')!;
  const itIndustry = industries.find(i => i.id === 'it-freelancer')!;

  it('applies 2025~2027 Yellow Umbrella limits accurately (600/500/400/200 & corp CEO 8,000만 cutoff)', () => {
    expect(getYellowUmbrellaLimit(4000, false)).toBe(600);
    expect(getYellowUmbrellaLimit(5500, false)).toBe(500);
    expect(getYellowUmbrellaLimit(8000, false)).toBe(400);
    expect(getYellowUmbrellaLimit(12000, false)).toBe(200);
    // Corporate CEO: eligible up to 8,000만, ineligible above 8,000만
    expect(getYellowUmbrellaLimit(8000, true)).toBe(400);
    expect(getYellowUmbrellaLimit(8001, true)).toBe(0);
  });

  it('applies 2026~2027 increased corporate tax rates (10% <= 2억, 20% > 2억)', () => {
    expect(getCorpMarginalBracket(20000).baseRate).toBe(10);
    expect(getCorpMarginalBracket(20000).effectiveRate).toBe(11);
    expect(getCorpMarginalBracket(25000).baseRate).toBe(20);
    expect(getCorpMarginalBracket(25000).effectiveRate).toBe(22);
  });

  it('applies accurate income tax brackets with local income tax (10%)', () => {
    expect(getIncomeMarginalBracket(1400).effectiveRate).toBe(6.6);
    expect(getIncomeMarginalBracket(5000).effectiveRate).toBe(16.5);
    expect(getIncomeMarginalBracket(8800).effectiveRate).toBe(26.4);
    expect(getIncomeMarginalBracket(15000).effectiveRate).toBe(38.5);
  });

  it('distinguishes 음식점 간편장부(1.5억) vs 도소매 간편장부(3억) vs 전문직(무조건 복식)', () => {
    const foodAt200M = computeTaxDiagnostic({
      businessType: 'sole-general',
      industry: food,
      annualRevenueMan: 20000,
      annualProfitMan: 4500,
      yellowUmbrellaMan: 500,
      pensionIrpMan: 600,
    });
    expect(foodAt200M.bookTitle).toBe('복식부기 의무자');

    const onlineAt200M = computeTaxDiagnostic({
      businessType: 'sole-general',
      industry: online,
      annualRevenueMan: 20000,
      annualProfitMan: 4500,
      yellowUmbrellaMan: 500,
      pensionIrpMan: 600,
    });
    expect(onlineAt200M.bookTitle).toContain('간편장부');

    const proAt30M = computeTaxDiagnostic({
      businessType: 'sole-general',
      industry: pro,
      annualRevenueMan: 3000,
      annualProfitMan: 2000,
      yellowUmbrellaMan: 500,
      pensionIrpMan: 600,
    });
    expect(proAt30M.bookTitle).toContain('복식부기 필수');
    expect(proAt30M.vatStatusTitle).toContain('간이과세 배제');
  });

  it('never relabels a general taxpayer as simplified just because revenue is low', () => {
    for (const industry of industries) {
      for (const annualRevenueMan of [3000, 6000, 9000, 20000]) {
        const { vatStatusTitle } = computeTaxDiagnostic({
          businessType: 'sole-general',
          industry,
          annualRevenueMan,
          annualProfitMan: 2000,
          yellowUmbrellaMan: 0,
          pensionIrpMan: 0,
        });
        expect(vatStatusTitle).toMatch(/^일반과세자/);
      }
    }
  });

  it('does not claim an e-invoice duty for a rental owner below 8,000만', () => {
    const { vatStatusDetail } = computeTaxDiagnostic({
      businessType: 'sole-simplified',
      industry: rental,
      annualRevenueMan: 6000,
      annualProfitMan: 3000,
      yellowUmbrellaMan: 0,
      pensionIrpMan: 0,
    });
    expect(vatStatusDetail).not.toContain('전자세금계산서');
  });

  it('asks mixed-industry owners to confirm instead of assuming the 3억 threshold', () => {
    const other = industries.find(i => i.id === 'other')!;
    const at = (annualRevenueMan: number) =>
      computeTaxDiagnostic({
        businessType: 'sole-general',
        industry: other,
        annualRevenueMan,
        annualProfitMan: 3000,
        yellowUmbrellaMan: 0,
        pensionIrpMan: 0,
      });
    expect(at(7000).bookTitle).toContain('간편장부');
    expect(at(20000).bookTitle).toContain('확인 필요');
    expect(at(20000).doubleEntryBonusMan).toBe(0);
    expect(at(80000).bookTitle).toContain('확인 필요');
  });

  it('enforces stricter simplified VAT threshold for rental (4,800만) vs general (1억 400만)', () => {
    const rentalAt60M = computeTaxDiagnostic({
      businessType: 'sole-simplified',
      industry: rental,
      annualRevenueMan: 6000,
      annualProfitMan: 3000,
      yellowUmbrellaMan: 300,
      pensionIrpMan: 300,
    });
    expect(rentalAt60M.vatStatusTitle).toContain('일반과세자');

    const onlineAt60M = computeTaxDiagnostic({
      businessType: 'sole-simplified',
      industry: online,
      annualRevenueMan: 6000,
      annualProfitMan: 3000,
      yellowUmbrellaMan: 300,
      pensionIrpMan: 300,
    });
    expect(onlineAt60M.vatStatusTitle).toContain('간이과세');
  });

  it('applies the 7,500만 bookkeeping cutoff to freelancers in any industry', () => {
    const sellerFreelancer = computeTaxDiagnostic({
      businessType: 'freelancer',
      industry: online,
      annualRevenueMan: 8000,
      annualProfitMan: 5000,
      yellowUmbrellaMan: 0,
      pensionIrpMan: 0,
    });
    expect(sellerFreelancer.bookTitle).toBe('복식부기 의무자');

    const freelancerAt80M = computeTaxDiagnostic({
      businessType: 'freelancer',
      industry: itIndustry,
      annualRevenueMan: 8000,
      annualProfitMan: 5000,
      yellowUmbrellaMan: 500,
      pensionIrpMan: 600,
    });
    expect(freelancerAt80M.vatStatusTitle).toContain('면세');
    expect(freelancerAt80M.bookTitle).toBe('복식부기 의무자');
  });

  it('formats Korean man-won amounts cleanly', () => {
    expect(formatManWon(4500)).toBe('4,500만 원');
    expect(formatManWon(10000)).toBe('1억 원');
    expect(formatManWon(10400)).toBe('1억 400만 원');
  });
});

describe('Static Tax Data Integrity (All 7 JSON Datasets)', () => {
  const validTypeIds = new Set(businessTypes.map(t => t.id));
  const validIndustryIds = new Set<string>(['all', ...industries.map(i => i.id)]);

  it('contains unique IDs and valid 2027 dates across all tax calendar events', () => {
    const ids = new Set<string>();
    for (const ev of events) {
      expect(ids.has(ev.id)).toBe(false);
      ids.add(ev.id);
      expect(ev.startDate2027).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(ev.deadline2027).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(parseLocalDate(ev.deadline2027).getTime()).toBeGreaterThanOrEqual(
        parseLocalDate(ev.startDate2027).getTime()
      );
      ev.businessTypes.forEach(bt => expect(validTypeIds.has(bt)).toBe(true));
      ev.industries.forEach(ind => expect(validIndustryIds.has(ind)).toBe(true));
    }
    // Verify corrected May local income tax & no bogus June local income tax
    expect(events.some(e => e.id === 'local-income-tax-jun')).toBe(false);
    expect(events.find(e => e.id === 'income-tax-may-2027')?.title).toContain('개인지방소득세');
  });

  it('leaves no empty month for any business type, even without employees', () => {
    for (const type of businessTypes) {
      const months = new Set(
        filterEventsForProfile(events, type.id, 'it-freelancer')
          .filter(e => !e.payrollOnly)
          .map(getDeadlineMonth)
      );
      expect([...months].sort((a, b) => a - b), type.id).toEqual([
        1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12,
      ]);
    }
  });

  it('never sets a statutory deadline on a 2027 weekend or public holiday', () => {
    const holidays = new Set([
      '2027-01-01', '2027-02-08', '2027-02-09', '2027-03-01', '2027-05-03', '2027-05-05',
      '2027-05-13', '2027-07-19', '2027-08-16', '2027-09-14', '2027-09-15', '2027-09-16',
      '2027-10-04', '2027-10-11', '2027-12-27',
    ]);
    for (const ev of events) {
      expect([0, 6], ev.id).not.toContain(parseLocalDate(ev.deadline2027).getDay());
      expect(holidays.has(ev.deadline2027), ev.id).toBe(false);
    }
  });

  it('shows simplified-taxpayer VAT events only to simplified taxpayers', () => {
    const general = filterEventsForProfile(events, 'sole-general', null);
    expect(general.some(e => e.id.startsWith('vat-simplified'))).toBe(false);
    expect(general.filter(e => e.type === 'vat').map(getDeadlineMonth)).toEqual([1, 4, 7, 10]);
  });

  it('validates all solutions, checklist items, FAQs, and official links', () => {
    expect(solutions.length).toBeGreaterThanOrEqual(12);
    expect(checklist.length).toBeGreaterThanOrEqual(20);
    expect(faqs.length).toBeGreaterThanOrEqual(8);

    const checkIds = new Set<string>();
    for (const item of checklist) {
      expect(checkIds.has(item.id)).toBe(false);
      checkIds.add(item.id);
      expect(item.weight).toBeGreaterThan(0);
      item.businessTypes.forEach(bt => expect(validTypeIds.has(bt)).toBe(true));
      item.industries.forEach(ind => expect(validIndustryIds.has(ind)).toBe(true));
    }

    // Verify bogus efund.or.kr removed & wetax.go.kr present
    const urls = links.map(l => l.url);
    expect(urls.every(u => u.startsWith('https://'))).toBe(true);
    expect(urls.some(u => u.includes('efund.or.kr'))).toBe(false);
    expect(urls.some(u => u.includes('wetax.go.kr'))).toBe(true);
    expect(urls.some(u => u.includes('hometax.go.kr'))).toBe(true);
  });
});
