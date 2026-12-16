import type { TaxEvent } from '../types';

function toIcsDate(isoDate: string): string {
  return isoDate.replace(/-/g, '');
}

/** 종일 이벤트의 DTEND는 종료일 다음 날(exclusive) */
function nextDayIcsDate(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const next = new Date(y, (m || 1) - 1, (d || 1) + 1);
  const yy = next.getFullYear();
  const mm = String(next.getMonth() + 1).padStart(2, '0');
  const dd = String(next.getDate()).padStart(2, '0');
  return `${yy}${mm}${dd}`;
}

function escapeIcsText(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

/**
 * 선택된 세금 일정 배열을 RFC 5545 .ics 파일 문자열로 생성
 */
export function buildTaxCalendarIcs(
  events: TaxEvent[],
  calendarTitle = 'Mini Tax Guide 2027 세무 일정'
): string {
  const stamp = new Date()
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}Z$/, 'Z');

  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Mini Tax Guide//2027 Korean Tax Calendar//KO',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeIcsText(calendarTitle)}`,
    'X-WR-TIMEZONE:Asia/Seoul',
  ];

  for (const ev of events) {
    const descParts = [
      ev.description,
      ev.adjustedNote2027 ? `2027년 기한 안내: ${ev.adjustedNote2027}` : '',
      `대상: ${ev.targetAudience.join(', ')}`,
      `준비서류: ${ev.preparations.join(', ')}`,
      `절세 팁: ${ev.savingTip}`,
    ].filter(Boolean);

    lines.push('BEGIN:VEVENT');
    lines.push(`UID:${ev.id}-2027@mini-tax-guide`);
    lines.push(`DTSTAMP:${stamp}`);
    lines.push(`DTSTART;VALUE=DATE:${toIcsDate(ev.startDate2027)}`);
    lines.push(`DTEND;VALUE=DATE:${nextDayIcsDate(ev.deadline2027)}`);
    lines.push(`SUMMARY:${escapeIcsText(`[세무] ${ev.title}`)}`);
    lines.push(`DESCRIPTION:${escapeIcsText(descParts.join('\n'))}`);
    lines.push('BEGIN:VALARM');
    lines.push('TRIGGER:-P3D');
    lines.push('ACTION:DISPLAY');
    lines.push(`DESCRIPTION:${escapeIcsText(`${ev.title} 마감 3일 전입니다.`)}`);
    lines.push('END:VALARM');
    lines.push('END:VEVENT');
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

export function downloadTaxCalendarIcs(
  events: TaxEvent[],
  filename: string,
  calendarTitle: string
): void {
  const content = buildTaxCalendarIcs(events, calendarTitle);
  const blob = new Blob(['\uFEFF' + content], {
    type: 'text/calendar;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
