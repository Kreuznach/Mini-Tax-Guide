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

/** RFC 5545 §3.1: 한 줄은 UTF-8 75바이트 이하. 넘으면 CRLF + 공백으로 접되 글자 중간은 자르지 않음 */
function foldIcsLine(line: string): string {
  const encoder = new TextEncoder();
  let folded = '';
  let size = 0;
  for (const char of line) {
    const charSize = encoder.encode(char).length;
    if (size + charSize > 75) {
      folded += '\r\n ';
      size = 1;
    }
    folded += char;
    size += charSize;
  }
  return folded;
}

function buildAlarm(trigger: string, message: string): string[] {
  return [
    'BEGIN:VALARM',
    `TRIGGER:${trigger}`,
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeIcsText(message)}`,
    'END:VALARM',
  ];
}

/**
 * 선택된 세금 일정 배열을 RFC 5545 .ics 파일 문자열로 생성.
 * 알림(TRIGGER)은 DTSTART를 기준으로 울리므로 DTSTART에는 반드시 신고 시작일이 아닌 마감일을 넣습니다.
 * 법정 마감이 아닌 준비 일정(prep)은 내보내지 않습니다.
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

  for (const ev of events.filter(e => e.type !== 'prep')) {
    const descParts = [
      ev.summary,
      ev.description,
      ev.adjustedNote2027 ? `2027년 기한 안내: ${ev.adjustedNote2027}` : '',
      `대상: ${ev.targetAudience.join(', ')}`,
      `준비서류: ${ev.preparations.join(', ')}`,
      `절세 팁: ${ev.savingTip}`,
    ].filter(Boolean);

    lines.push('BEGIN:VEVENT');
    lines.push(`UID:${ev.id}-2027@mini-tax-guide`);
    lines.push(`DTSTAMP:${stamp}`);
    // 예전 파일을 이미 가져온 캘린더에서 같은 UID 일정이 새 내용으로 바뀌도록 버전을 올림
    lines.push('SEQUENCE:1');
    lines.push('TRANSP:TRANSPARENT');
    lines.push(`DTSTART;VALUE=DATE:${toIcsDate(ev.deadline2027)}`);
    lines.push(`DTEND;VALUE=DATE:${nextDayIcsDate(ev.deadline2027)}`);
    lines.push(`SUMMARY:${escapeIcsText(`[세무 마감] ${ev.title}`)}`);
    lines.push(`DESCRIPTION:${escapeIcsText(descParts.join('\n'))}`);
    // 마감일 0시 기준 -2일 15시간 = 3일 전 오전 9시, +9시간 = 당일 오전 9시
    lines.push(...buildAlarm('-P2DT15H', `${ev.title} 마감 3일 전입니다.`));
    lines.push(...buildAlarm('PT9H', `${ev.title} 오늘이 마감일입니다.`));
    lines.push('END:VEVENT');
  }

  lines.push('END:VCALENDAR');
  return lines.map(foldIcsLine).join('\r\n') + '\r\n';
}

export function downloadTaxCalendarIcs(
  events: TaxEvent[],
  filename: string,
  calendarTitle: string
): void {
  const content = buildTaxCalendarIcs(events, calendarTitle);
  // BOM을 붙이면 첫 줄 BEGIN:VCALENDAR를 인식하지 못하는 캘린더가 있음
  const blob = new Blob([content], {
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
