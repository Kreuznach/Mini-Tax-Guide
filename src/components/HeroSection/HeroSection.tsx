import { useMemo } from 'react';
import businessTypesData from '../../data/businessTypes.json';
import calendarData from '../../data/taxCalendar.json';
import type {
  BusinessTypeId,
  BusinessTypeProfile,
  IndustryId,
  TaxEvent,
} from '../../types';
import {
  formatDotDate,
  getNextTaxEventForProfile,
} from '../../utils/taxDate';
import Icon from '../Icon/Icon';
import styles from './HeroSection.module.css';

interface HeroSectionProps {
  selectedBusinessType: BusinessTypeId;
  selectedIndustry: IndustryId | null;
  onSelectBusinessType: (id: BusinessTypeId) => void;
}

const businessTypes = (businessTypesData as { types: BusinessTypeProfile[] }).types;
const allEvents = (calendarData as { events: TaxEvent[] }).events;
const coreEvents = allEvents.filter(e => e.urgent);
const payrollEvents = allEvents.filter(e => e.payrollOnly);

const REFORM_HIGHLIGHTS = [
  { label: '인적용역 원천징수', value: '3.3% → 2.2% (2027)' },
  { label: '노란우산공제 한도', value: '연 최대 600만 원' },
  { label: '법인세율 개정', value: '전 구간 +1%p (2027.3 신고)' },
  { label: '카드 매출세액공제', value: '1,000만 원 한도 유지' },
];

export default function HeroSection({
  selectedBusinessType,
  selectedIndustry,
  onSelectBusinessType,
}: HeroSectionProps) {
  const activeType = useMemo(
    () => businessTypes.find(t => t.id === selectedBusinessType) ?? businessTypes[0],
    [selectedBusinessType]
  );

  const nextInfo = useMemo(
    () => getNextTaxEventForProfile(coreEvents, selectedBusinessType, selectedIndustry),
    [selectedBusinessType, selectedIndustry]
  );

  const nextPayroll = useMemo(
    () => getNextTaxEventForProfile(payrollEvents, selectedBusinessType, selectedIndustry),
    [selectedBusinessType, selectedIndustry]
  );

  const dDayLabel =
    nextInfo == null
      ? '—'
      : nextInfo.dDay === 0
      ? 'D-Day'
      : `D-${nextInfo.dDay}`;

  const scrollTo = (selector: string) => {
    const el = document.querySelector(selector);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <div className={styles.bgOverlay} aria-hidden="true" />

      <div className={styles.inner}>
        {/* Left: Core Message & Quick Business Type Switcher */}
        <div className={styles.textBlock}>
          <div className={styles.eyebrowRow}>
            <span className={styles.eyebrowBadge}>2027 세법 개정 반영</span>
            <span className={styles.eyebrowText}>종소세 · 법인세 · 상시 부가세 절세</span>
          </div>

          <h1 id="hero-title" className={styles.title}>
            사업자 유형·직종별
            <br />
            <span className={styles.titleHighlight}>2027 절세 솔루션</span> 한눈에
          </h1>

          <p className={styles.subtitle}>
            내 사업자 유형만 고르세요. 언제, 무엇을 해야 하는지 쉽게 알려 드립니다.
          </p>

          {/* Quick Business Type Segmented Switcher */}
          <div className={styles.quickSwitchWrap}>
            <span className={styles.quickSwitchLabel}>사업자 유형 바로 전환</span>
            <div
              className={`${styles.quickSwitch} scroll-strip`}
              role="tablist"
              aria-label="사업자 유형 빠른 선택"
            >
              {businessTypes.map(type => {
                const isActive = type.id === selectedBusinessType;
                return (
                  <button
                    key={type.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`${styles.quickChip} ${isActive ? styles.quickChipActive : ''}`}
                    onClick={() => onSelectBusinessType(type.id)}
                  >
                    <Icon id={type.iconId} size={15} />
                    <span>{type.shortName}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className={styles.ctaGroup}>
            <button
              type="button"
              className={`btn btn-accent btn-lg ${styles.primaryCta}`}
              onClick={() => scrollTo('#tax-diagnostic')}
            >
              <Icon id="calculator" size={18} />
              30초 절세·세무 진단하기
            </button>
            <button
              type="button"
              className={styles.secondaryBtn}
              onClick={() => scrollTo('#tax-solutions')}
            >
              <span>맞춤 절세 전략 보기</span>
              <Icon id="arrow-right" size={16} />
            </button>
          </div>
        </div>

        {/* Right: Personalized Next Tax Event Card */}
        <aside className={styles.previewCard} aria-live="polite" aria-label="다음 세금 신고 일정">
          <div className={styles.previewTop}>
            <div className={styles.previewHeader}>
              <div className={styles.previewIconWrap} aria-hidden="true">
                <Icon id="calendar" size={18} />
              </div>
              <span className={styles.previewLabel}>내 다음 세금 일정</span>
            </div>
            <span className={styles.previewTypeTag}>{activeType.shortName}</span>
          </div>

          <div className={styles.previewBody}>
            <div className={styles.dDayRow}>
              <p className={`${styles.previewDDay} num`}>{dDayLabel}</p>
              {nextInfo && (
                <span className={`${styles.deadlineChip} num`}>
                  마감 {formatDotDate(nextInfo.deadline)}
                </span>
              )}
            </div>
            <p className={styles.previewTitle}>
              {nextInfo?.event.title ?? '예정된 일정 없음'}
            </p>
            {nextInfo?.event.adjustedNote2027 && (
              <p className={styles.rolloverNote}>
                <Icon id="info" size={13} />
                <span>{nextInfo.event.adjustedNote2027}</span>
              </p>
            )}
            {nextPayroll && (
              <p className={styles.previewTip}>
                <strong>직원·외주비가 있다면:</strong>{' '}
                {formatDotDate(nextPayroll.deadline)}까지 {nextPayroll.event.title}
              </p>
            )}
          </div>

          <button
            type="button"
            className={styles.previewAction}
            onClick={() => scrollTo('#tax-schedule')}
          >
            <span>2027 전체 일정 보기</span>
            <Icon id="arrow-right" size={15} />
          </button>
        </aside>
      </div>

      {/* 2027 Tax Reform Highlights Strip */}
      <div className={styles.reformStrip} aria-label="2027 주요 세법 핵심 요약">
        <div className={styles.reformInner}>
          {REFORM_HIGHLIGHTS.map(item => (
            <div key={item.label} className={styles.reformItem}>
              <span className={styles.reformLabel}>{item.label}</span>
              <strong className={`${styles.reformValue} num`}>{item.value}</strong>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
