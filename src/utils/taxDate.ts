import type { BusinessTypeId, IndustryId, TaxEvent } from '../types';

/** YYYY-MM-DD 문자열을 로컬 자정 Date로 파싱 */
export function parseLocalDate(isoDate: string): Date {
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 0, 0, 0, 0);
}

/** 오늘 로컬 자정 Date 반환 */
export function getTodayMidnight(now = new Date()): Date {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
}

/**
 * 이벤트의 다음 마감일(Date)과 정확한 D-Day(정수) 계산.
 * 2027년 일정이 이미 지났다면 다음 해 동일 월/일로 자동 순환합니다.
 */
export function getEventNextDeadline(
  event: TaxEvent,
  now = new Date()
): { deadline: Date; dDay: number } {
  const today = getTodayMidnight(now);
  let target = parseLocalDate(event.deadline2027);

  // 오늘보다 과거인 경우 연도를 1년씩 올려 가장 가까운 미래 마감일 탐색
  if (target.getTime() < today.getTime()) {
    const endDay = event.endDay ?? event.startDay;
    let candidateYear = today.getFullYear();
    target = new Date(candidateYear, event.month - 1, endDay, 0, 0, 0, 0);
    if (target.getTime() < today.getTime()) {
      candidateYear += 1;
      target = new Date(candidateYear, event.month - 1, endDay, 0, 0, 0, 0);
    }
  }

  const diffMs = target.getTime() - today.getTime();
  const dDay = Math.round(diffMs / (1000 * 60 * 60 * 24));
  return { deadline: target, dDay };
}

/** 사업자 유형 및 업종에 해당하는 세금 일정 필터링 */
export function filterEventsForProfile(
  events: TaxEvent[],
  businessType: BusinessTypeId,
  industry: IndustryId | null
): TaxEvent[] {
  return events.filter(event => {
    if (!event.businessTypes.includes(businessType)) return false;
    if (industry && !event.industries.includes('all') && !event.industries.includes(industry)) {
      return false;
    }
    return true;
  });
}

/**
 * 선택된 프로필 기준 가장 가까운 주요 세금 일정 반환.
 * 가능하면 urgent 일정을 우선하되, 동일 날짜나 더 가까운 일정이 있으면 가까운 순으로 정렬.
 */
export function getNextTaxEventForProfile(
  events: TaxEvent[],
  businessType: BusinessTypeId,
  industry: IndustryId | null,
  now = new Date()
): { event: TaxEvent; deadline: Date; dDay: number } | null {
  const matched = filterEventsForProfile(events, businessType, industry);
  if (matched.length === 0) return null;

  const ranked = matched
    .map(event => {
      const { deadline, dDay } = getEventNextDeadline(event, now);
      return { event, deadline, dDay };
    })
    .filter(item => item.dDay >= 0)
    .sort((a, b) => {
      if (a.dDay !== b.dDay) return a.dDay - b.dDay;
      if (a.event.urgent !== b.event.urgent) return a.event.urgent ? -1 : 1;
      return 0;
    });

  return ranked[0] ?? null;
}

/** 날짜 포맷: YYYY.MM.DD */
export function formatDotDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}.${m}.${d}`;
}

/** 이벤트 기간 포맷 */
export function formatEventRange(event: TaxEvent): string {
  const { month, startDay, endDay } = event;
  if (!endDay || endDay === startDay) return `${month}월 ${startDay}일`;
  return `${month}월 ${startDay}일 ~ ${endDay}일`;
}
