import businessTypesData from '../../data/businessTypes.json';
import industriesData from '../../data/industries.json';
import type {
  BusinessTypeId,
  BusinessTypeProfile,
  Industry,
  IndustryId,
} from '../../types';
import Disclosure from '../Disclosure/Disclosure';
import Icon from '../Icon/Icon';
import styles from './ProfileSetupSection.module.css';

interface ProfileSetupSectionProps {
  selectedBusinessType: BusinessTypeId;
  selectedIndustry: IndustryId | null;
  onSelectBusinessType: (id: BusinessTypeId) => void;
  onSelectIndustry: (id: IndustryId) => void;
}

const businessTypes = (businessTypesData as { types: BusinessTypeProfile[] }).types;
const industries = (industriesData as { industries: Industry[] }).industries;

export default function ProfileSetupSection({
  selectedBusinessType,
  selectedIndustry,
  onSelectBusinessType,
  onSelectIndustry,
}: ProfileSetupSectionProps) {
  const activeType =
    businessTypes.find(t => t.id === selectedBusinessType) ?? businessTypes[0];
  const activeIndustry = selectedIndustry
    ? industries.find(i => i.id === selectedIndustry) ?? null
    : null;

  const scrollTo = (selector: string) => {
    const el = document.querySelector(selector);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      id="profile-setup"
      className={styles.section}
      aria-labelledby="profile-setup-title"
    >
      <div className={styles.inner}>
        <div className={styles.header}>
          <span className="section-eyebrow">STEP 1 · 맞춤 필터</span>
          <h2 id="profile-setup-title" className="section-title">
            사업자 유형과 업종을 선택하세요
          </h2>
          <p className="section-subtitle">
            선택 즉시 아래 절세 전략, 세무 진단기, 2027 일정, 체크리스트가 내 사업장에 맞게 자동 재구성됩니다.
          </p>
        </div>

        {/* Axis 1: Business Type */}
        <div className={styles.block}>
          <div className={styles.blockHeader}>
            <span className={styles.stepNum}>1</span>
            <h3 className={styles.blockTitle}>사업자 유형 (과세 형태)</h3>
          </div>

          <div
            className={styles.typeGrid}
            role="radiogroup"
            aria-label="사업자 유형 선택"
          >
            {businessTypes.map(type => {
              const isSelected = selectedBusinessType === type.id;
              return (
                <button
                  key={type.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  className={`${styles.typeCard} ${isSelected ? styles.typeCardSelected : ''}`}
                  onClick={() => onSelectBusinessType(type.id)}
                >
                  <div className={styles.typeTop}>
                    <span
                      className={`${styles.typeIcon} ${isSelected ? styles.typeIconSelected : ''}`}
                      aria-hidden="true"
                    >
                      <Icon id={type.iconId} size={20} />
                    </span>
                    <span className={styles.typeBadge}>{type.badge}</span>
                  </div>
                  <strong className={styles.typeName}>{type.name}</strong>
                  <p className={styles.typeTagline}>{type.tagline}</p>
                  {isSelected && (
                    <span className={styles.selectedIndicator} aria-hidden="true">
                      <Icon id="check" size={14} /> 적용 중
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Axis 2: Industry */}
        <div className={styles.block}>
          <div className={styles.blockHeader}>
            <span className={styles.stepNum}>2</span>
            <h3 className={styles.blockTitle}>
              업종 선택 <span className={styles.optionalNote}>(선택 시 직종 특화 항목 강조)</span>
            </h3>
          </div>

          <div className={styles.industryGrid} role="list" aria-label="업종 목록">
            {industries.map(industry => {
              const isSelected = selectedIndustry === industry.id;
              return (
                <div key={industry.id} role="listitem">
                  <button
                    type="button"
                    className={`${styles.industryCard} ${isSelected ? styles.industryCardSelected : ''}`}
                    onClick={() => onSelectIndustry(industry.id)}
                    aria-pressed={isSelected}
                  >
                    <span
                      className={`${styles.industryIcon} ${isSelected ? styles.industryIconSelected : ''}`}
                      aria-hidden="true"
                    >
                      <Icon id={industry.iconId} size={20} />
                    </span>
                    <span className={styles.industryBody}>
                      <strong className={styles.industryName}>{industry.name}</strong>
                      <span className={styles.industryDesc}>{industry.description}</span>
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Live Combined Briefing Panel */}
        <div className={styles.briefing} aria-live="polite">
          <div className={styles.briefingHead}>
            <div className={styles.briefingTitleGroup}>
              <span className={styles.briefingEyebrow}>내 사업장 맞춤 세무 브리핑</span>
              <h3 className={styles.briefingTitle}>
                {activeType.name}
                {activeIndustry ? ` × ${activeIndustry.name}` : ' (전체 업종)'}
              </h3>
            </div>
            <div className={styles.briefingActions}>
              <button
                type="button"
                className="btn btn-accent btn-sm"
                onClick={() => scrollTo('#tax-solutions')}
              >
                절세 전략 보기
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => scrollTo('#checklist')}
              >
                체크리스트
              </button>
            </div>
          </div>

          <div className={styles.cycleGrid}>
            <div className={styles.cycleBox}>
              <span className={styles.cycleLabel}>부가가치세 주기</span>
              <p className={styles.cycleText}>{activeType.vatCycle}</p>
            </div>
            <div className={styles.cycleBox}>
              <span className={styles.cycleLabel}>종합소득세 · 법인세 주기</span>
              <p className={styles.cycleText}>{activeType.incomeTaxCycle}</p>
            </div>
          </div>

          <Disclosure label="핵심 기준과 절세 팁 자세히 보기">
            <div className={styles.pointsGrid}>
              <div className={styles.pointCol}>
                <h4 className={styles.pointColTitle}>
                  <Icon id="alert-circle" size={16} className={styles.pointIcon} />
                  {activeType.shortName} 핵심 기준 · 체크포인트
                </h4>
                <ul className={styles.pointList}>
                  {activeType.keyThresholds.map((item, idx) => (
                    <li key={idx} className={styles.pointItem}>
                      <Icon id="check-circle" size={15} className={styles.checkIcon} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className={styles.pointCol}>
                <h4 className={styles.pointColTitle}>
                  <Icon id="sparkles" size={16} className={styles.pointIcon} />
                  {activeIndustry
                    ? `${activeIndustry.name} 실전 절세 팁`
                    : `${activeType.shortName} 절세 우선순위`}
                </h4>
                {activeIndustry ? (
                  <div className={styles.industryTips}>
                    <p className={styles.tipLine}>
                      <span className={styles.tipBadgeVat}>부가세</span>
                      <span>{activeIndustry.vatTip}</span>
                    </p>
                    <p className={styles.tipLine}>
                      <span className={styles.tipBadgeIncome}>종소세·법인</span>
                      <span>{activeIndustry.incomeTaxTip}</span>
                    </p>
                    <p className={styles.thresholdCaption}>
                      ※ 기장·성실신고 기준: {activeIndustry.thresholdNote}
                    </p>
                  </div>
                ) : (
                  <ul className={styles.pointList}>
                    {activeType.coreFocus.map((item, idx) => (
                      <li key={idx} className={styles.pointItem}>
                        <Icon id="check-circle" size={15} className={styles.checkIcon} />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </Disclosure>
        </div>
      </div>
    </section>
  );
}
