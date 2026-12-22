import { useMemo, useState } from 'react';
import calendarData from '../../data/taxCalendar.json';
import type {
  BusinessTypeId,
  IndustryId,
  TaxEvent,
  TaxEventType,
} from '../../types';
import { downloadTaxCalendarIcs } from '../../utils/icsExport';
import {
  filterEventsForProfile,
  formatDeadline,
  getDeadlineMonth,
} from '../../utils/taxDate';
import Disclosure from '../Disclosure/Disclosure';
import Icon from '../Icon/Icon';
import styles from './TaxCalendarSection.module.css';

interface TaxCalendarSectionProps {
  selectedBusinessType: BusinessTypeId;
  selectedIndustry: IndustryId | null;
  activeProfileLabel: string;
  selectedMonth: number;
  onMonthChange: (month: number) => void;
}

const allEvents = (calendarData as { events: TaxEvent[] }).events;
const MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

const TYPE_META: Record<TaxEventType, { label: string; colorClass: string }> = {
  vat: { label: '부가가치세', colorClass: styles.typeVat },
  income: { label: '종합소득세', colorClass: styles.typeIncome },
  corporate: { label: '법인세', colorClass: styles.typeCorporate },
  withholding: { label: '원천세', colorClass: styles.typeWithholding },
  local: { label: '지방세', colorClass: styles.typeOther },
  other: { label: '명세서·기타', colorClass: styles.typeOther },
  prep: { label: '미리 준비', colorClass: styles.typePrep },
};

export default function TaxCalendarSection({
  selectedBusinessType,
  selectedIndustry,
  activeProfileLabel,
  selectedMonth,
  onMonthChange,
}: TaxCalendarSectionProps) {
  const [viewMode, setViewMode] = useState<'month' | 'year'>('month');
  const [onlyMyType, setOnlyMyType] = useState<boolean>(true);
  const [includePayroll, setIncludePayroll] = useState<boolean>(true);
  const [icsFeedback, setIcsFeedback] = useState<boolean>(false);

  const scopedEvents = useMemo(() => {
    const events = onlyMyType
      ? filterEventsForProfile(allEvents, selectedBusinessType, selectedIndustry)
      : allEvents;
    return includePayroll ? events : events.filter(e => !e.payrollOnly);
  }, [onlyMyType, includePayroll, selectedBusinessType, selectedIndustry]);

  // 프리랜서처럼 직원·외주 일정이 없는 유형에서는 버튼을 숨김
  const canTogglePayroll = !onlyMyType || selectedBusinessType !== 'freelancer';

  const monthUrgentSet = useMemo(() => {
    const set = new Set<number>();
    scopedEvents.forEach(ev => {
      if (ev.urgent) set.add(getDeadlineMonth(ev));
    });
    return set;
  }, [scopedEvents]);

  const visibleEvents = useMemo(() => {
    if (viewMode === 'year') {
      return scopedEvents.filter(e => e.urgent);
    }
    return scopedEvents.filter(e => getDeadlineMonth(e) === selectedMonth);
  }, [scopedEvents, viewMode, selectedMonth]);

  const handleDownloadIcs = () => {
    const filename = `mini-tax-guide-2027-${selectedBusinessType}.ics`;
    downloadTaxCalendarIcs(
      scopedEvents,
      filename,
      `2027 세무일정 (${activeProfileLabel})`
    );
    setIcsFeedback(true);
    window.setTimeout(() => setIcsFeedback(false), 2600);
  };

  return (
    <section
      id="tax-schedule"
      className={styles.section}
      aria-labelledby="calendar-title"
    >
      <div className={styles.inner}>
        {/* Header */}
        <div className={styles.headerRow}>
          <div className={styles.headerText}>
            <span className="section-eyebrow">STEP 4 · 2027 세무 캘린더</span>
            <h2 id="calendar-title" className="section-title">
              놓치면 가산세! 2027년 맞춤 세금 일정
            </h2>
            <p className="section-subtitle">
              모든 날짜는 주말·공휴일을 반영한 <strong>마감일</strong>입니다. 휴대폰 캘린더에 저장하면 마감 3일 전과 당일 오전 9시에 알려 줍니다.
            </p>
          </div>

          <button
            type="button"
            className="btn btn-primary btn-md no-print"
            onClick={handleDownloadIcs}
          >
            <Icon id={icsFeedback ? 'check' : 'download'} size={16} />
            <span>{icsFeedback ? '2027 일정(.ics) 저장됨' : '2027 일정 .ics 저장'}</span>
          </button>
        </div>

        {/* Control Toolbar */}
        <div className={styles.toolbar}>
          <div className={styles.modeGroup} role="tablist" aria-label="일정 보기 방식">
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'month'}
              className={`${styles.modeBtn} ${viewMode === 'month' ? styles.modeBtnActive : ''}`}
              onClick={() => setViewMode('month')}
            >
              월별 보기
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'year'}
              className={`${styles.modeBtn} ${viewMode === 'year' ? styles.modeBtnActive : ''}`}
              onClick={() => setViewMode('year')}
            >
              연간 핵심 모아보기
            </button>
          </div>

          <div className={styles.filterGroup}>
            {canTogglePayroll && (
              <button
                type="button"
                className={`${styles.filterToggle} ${includePayroll ? styles.filterToggleActive : ''}`}
                onClick={() => setIncludePayroll(prev => !prev)}
                aria-pressed={includePayroll}
              >
                {includePayroll && <Icon id="check" size={14} />}
                <span>직원·외주비 일정 포함</span>
              </button>
            )}
            <button
              type="button"
              className={`${styles.filterToggle} ${onlyMyType ? styles.filterToggleActive : ''}`}
              onClick={() => setOnlyMyType(prev => !prev)}
              aria-pressed={onlyMyType}
            >
              <Icon id="sliders" size={14} />
              <span>{onlyMyType ? `${activeProfileLabel} 일정` : '전체 사업자 일정'}</span>
            </button>
          </div>
        </div>

        {/* Touch-friendly 1~12 Month Pill Strip */}
        {viewMode === 'month' && (
          <div
            className={`${styles.monthStrip} scroll-strip`}
            role="tablist"
            aria-label="월 선택"
          >
            {MONTHS.map(m => {
              const isSelected = m === selectedMonth;
              const hasUrgent = monthUrgentSet.has(m);
              return (
                <button
                  key={m}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`${styles.monthPill} ${isSelected ? styles.monthPillActive : ''}`}
                  onClick={() => onMonthChange(m)}
                >
                  <span className="num">{m}월</span>
                  {hasUrgent && (
                    <span
                      className={`${styles.urgentDot} ${isSelected ? styles.urgentDotActive : ''}`}
                      title="중요 신고 일정 있음"
                    />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Source Note */}
        <p className={styles.sourceNote}>
          출처:{' '}
          <a href={calendarData.sourceUrl} target="_blank" rel="noopener noreferrer">
            {calendarData.sourceName}
          </a>{' '}
          · {calendarData.notice}
        </p>

        {/* Event Cards */}
        {visibleEvents.length === 0 ? (
          <div className={styles.empty} role="status">
            <Icon id="calendar" size={34} className={styles.emptyIcon} />
            <p>
              {selectedMonth}월에는 현재 선택한 사업자 유형에 해당하는 주요 정기 신고가 없습니다.
            </p>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setViewMode('year')}
            >
              2027 연간 핵심 일정 전체 보기
            </button>
          </div>
        ) : (
          <ul
            className={styles.eventList}
            aria-label={
              viewMode === 'year'
                ? '2027년 연간 핵심 세금 일정'
                : `${selectedMonth}월 세금 일정`
            }
          >
            {visibleEvents.map(event => {
              const typeMeta = TYPE_META[event.type];
              return (
                <li key={event.id} className={styles.eventCard}>
                  <div className={styles.eventMeta}>
                    <span className={`${styles.typeBadge} ${typeMeta.colorClass}`}>
                      {typeMeta.label}
                    </span>
                    {event.urgent && (
                      <span className={styles.urgentBadge}>
                        <Icon id="alert-circle" size={12} />
                        핵심 마감
                      </span>
                    )}
                    <span className={`${styles.dateRange} num`}>
                      <Icon id="calendar" size={14} />
                      {formatDeadline(event)} {event.type === 'prep' ? '권장' : '마감'}
                    </span>
                  </div>

                  <h3 className={styles.eventTitle}>{event.title}</h3>
                  <p className={styles.eventDesc}>{event.summary}</p>

                  <Disclosure label="대상·준비물 자세히 보기" context={event.title}>
                    <p className={styles.eventDesc}>{event.description}</p>
                    {event.adjustedNote2027 && (
                      <p className={styles.rolloverNote}>{event.adjustedNote2027}</p>
                    )}

                    <div className={styles.savingTipBox}>
                      <Icon id="sparkles" size={15} className={styles.savingTipIcon} />
                      <span>
                        <strong>챙길 점:</strong> {event.savingTip}
                      </span>
                    </div>

                    <div className={styles.eventDetails}>
                      <div className={styles.detailRow}>
                        <span className={styles.detailLabel}>대상</span>
                        <span className={styles.detailValue}>
                          {event.targetAudience.join(' · ')}
                        </span>
                      </div>
                      {event.preparations.length > 0 && (
                        <div className={styles.detailRow}>
                          <span className={styles.detailLabel}>준비물</span>
                          <ul className={styles.prepList}>
                            {event.preparations.map((prep, i) => (
                              <li key={i} className={styles.prepItem}>
                                {prep}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </Disclosure>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
