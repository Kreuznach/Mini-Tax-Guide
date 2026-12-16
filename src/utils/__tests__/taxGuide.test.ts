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
    const nextFreelancer = getNextTaxEventForProfile(events, 'freelancer', 'it-freelancer', dec16);
    expect(nextFreelancer).not.toBeNull();
    expect(nextFreelancer!.event.businessTypes).toContain('freelancer');
    expect(nextFreelancer!.event.id).toBe('exempt-status-feb-2027');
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
  it('generates valid VCALENDAR with exclusive DTEND and 3-day reminder', () => {
    const sample = events.filter(e => e.id === 'income-tax-may-2027');
    const ics = buildTaxCalendarIcs(sample, '2027 테스트 캘린더');

    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('END:VCALENDAR');
    expect(ics).toContain('DTSTART;VALUE=DATE:20270501');
    // May 31 inclusive -> June 1 exclusive
    expect(ics).toContain('DTEND;VALUE=DATE:20270601');
    expect(ics).toContain('TRIGGER:-P3D');
    expect(ics).toContain('X-WR-CALNAME:2027 테스트 캘린더');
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

  it('applies 7,500만 simple bookkeeping cutoff for IT freelancers', () => {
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
