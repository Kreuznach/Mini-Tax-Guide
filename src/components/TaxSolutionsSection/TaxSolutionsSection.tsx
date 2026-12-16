import { useMemo, useState } from 'react';
import solutionsData from '../../data/taxSolutions.json';
import type {
  BusinessTypeId,
  IndustryId,
  SolutionCategory,
  TaxSolution,
  VatDeductionRule,
} from '../../types';
import Icon from '../Icon/Icon';
import styles from './TaxSolutionsSection.module.css';

interface TaxSolutionsSectionProps {
  selectedBusinessType: BusinessTypeId;
  selectedIndustry: IndustryId | null;
  activeProfileLabel: string;
}

const allSolutions = (solutionsData as { solutions: TaxSolution[] }).solutions;
const vatRules = (solutionsData as { vatRules: VatDeductionRule[] }).vatRules;

type CategoryFilter = 'all' | SolutionCategory;
type VatFilter = 'all' | 'yes' | 'conditional' | 'no';

const CATEGORY_TABS: { id: CategoryFilter; label: string }[] = [
  { id: 'all', label: '전체 전략' },
  { id: 'reform-2027', label: '2027 개정 핵심' },
  { id: 'income-2027', label: '2027 종소세·공제' },
  { id: 'vat-always', label: '상시 부가세 절세' },
  { id: 'corporate', label: '법인 절세' },
];

const CATEGORY_LABEL: Record<SolutionCategory, string> = {
  'reform-2027': '2027 개정',
  'income-2027': '종소세·소득공제',
  'vat-always': '상시 부가세',
  corporate: '법인 절세',
};

export default function TaxSolutionsSection({
  selectedBusinessType,
  selectedIndustry,
  activeProfileLabel,
}: TaxSolutionsSectionProps) {
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [onlyMyProfile, setOnlyMyProfile] = useState(true);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [vatFilter, setVatFilter] = useState<VatFilter>('all');

  const filteredSolutions = useMemo(() => {
    return allSolutions.filter(sol => {
      if (category !== 'all' && sol.category !== category) return false;
      if (onlyMyProfile) {
        if (!sol.businessTypes.includes(selectedBusinessType)) return false;
        if (
          selectedIndustry &&
          !sol.industries.includes('all') &&
          !sol.industries.includes(selectedIndustry)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [category, onlyMyProfile, selectedBusinessType, selectedIndustry]);

  const filteredVatRules = useMemo(() => {
    if (vatFilter === 'all') return vatRules;
    return vatRules.filter(r => r.deductible === vatFilter);
  }, [vatFilter]);

  const toggleExpand = (id: string) => {
    setExpandedIds(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      id="tax-solutions"
      className={styles.section}
      aria-labelledby="solutions-title"
    >
      <div className={styles.inner}>
        {/* Header */}
        <div className={styles.headerRow}>
          <div className={styles.headerText}>
            <span className="section-eyebrow">STEP 2 · 실전 절세 허브</span>
            <h2 id="solutions-title" className="section-title">
              2027 종합소득세 · 상시 부가세 절세 솔루션
            </h2>
            <p className="section-subtitle">
              {onlyMyProfile
                ? `${activeProfileLabel} 기준으로 바로 실행할 수 있는 핵심 절세 전략 ${filteredSolutions.length}가지를 추렸습니다.`
                : `전체 사업자 대상 절세 전략 ${filteredSolutions.length}가지를 모두 표시 중입니다.`}
            </p>
          </div>

          <button
            type="button"
            className={`${styles.scopeToggle} ${onlyMyProfile ? styles.scopeToggleActive : ''}`}
            onClick={() => setOnlyMyProfile(prev => !prev)}
            aria-pressed={onlyMyProfile}
          >
            <Icon id="sliders" size={15} />
            <span>{onlyMyProfile ? '내 맞춤만 보는 중' : '전체 전략 보는 중'}</span>
          </button>
        </div>

        {/* Category Tabs (Horizontal Snap Strip on Mobile) */}
        <div
          className={`${styles.tabStrip} scroll-strip`}
          role="tablist"
          aria-label="절세 전략 카테고리"
        >
          {CATEGORY_TABS.map(tab => {
            const active = category === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`${styles.tabBtn} ${active ? styles.tabBtnActive : ''}`}
                onClick={() => setCategory(tab.id)}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Solution Cards */}
        {filteredSolutions.length === 0 ? (
          <div className={styles.emptyBox}>
            <p>현재 선택한 유형({activeProfileLabel})과 카테고리에 직접 해당하는 전략이 없습니다.</p>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                setCategory('all');
                setOnlyMyProfile(false);
              }}
            >
              전체 절세 전략 보기
            </button>
          </div>
        ) : (
          <div className={styles.grid}>
            {filteredSolutions.map(sol => {
              const isOpen = !!expandedIds[sol.id];
              return (
                <article key={sol.id} className={styles.card}>
                  <div className={styles.cardTop}>
                    <div className={styles.badges}>
                      <span
                        className={`${styles.catBadge} ${styles[`cat_${sol.category}`]}`}
                      >
                        {CATEGORY_LABEL[sol.category]}
                      </span>
                      {sol.is2027Reform && (
                        <span className={styles.reformBadge}>2027 핵심</span>
                      )}
                    </div>
                    <span className={`${styles.benefitPill} num`}>
                      <Icon id="trending-down" size={13} />
                      {sol.maxBenefit}
                    </span>
                  </div>

                  <h3 className={styles.cardTitle}>{sol.title}</h3>
                  <p className={styles.cardSummary}>{sol.summary}</p>

                  <button
                    type="button"
                    className={styles.expandBtn}
                    onClick={() => toggleExpand(sol.id)}
                    aria-expanded={isOpen}
                    aria-controls={`sol-detail-${sol.id}`}
                  >
                    <span>{isOpen ? '실행 단계 접기' : '실행 방법 · 주의사항 펼치기'}</span>
                    <Icon
                      id="chevron-down"
                      size={16}
                      className={`${styles.chevron} ${isOpen ? styles.chevronOpen : ''}`}
                    />
                  </button>

                  {isOpen && (
                    <div id={`sol-detail-${sol.id}`} className={styles.detailBox}>
                      <ol className={styles.steps}>
                        {sol.actionSteps.map((step, i) => (
                          <li key={i} className={styles.stepItem}>
                            <span className={styles.stepIndex}>{i + 1}</span>
                            <span>{step}</span>
                          </li>
                        ))}
                      </ol>
                      <div className={styles.cautionBox}>
                        <Icon id="alert-circle" size={15} className={styles.cautionIcon} />
                        <span>
                          <strong>주의:</strong> {sol.caution}
                        </span>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}

        {/* Always-on VAT Deductible vs Non-Deductible Matrix */}
        <div className={styles.vatMatrix}>
          <div className={styles.vatHeader}>
            <div>
              <h3 className={styles.vatTitle}>
                상시 부가가치세 매입세액 공제 vs 불공제 판별표
              </h3>
              <p className={styles.vatSub}>
                불공제 항목을 잘못 공제하면 부가세 추징 + 가산세가 발생합니다. 지출 전 바로 확인하세요.
              </p>
            </div>
            <div className={`${styles.vatFilterGroup} scroll-strip`} role="group" aria-label="공제 여부 필터">
              {[
                { id: 'all' as VatFilter, label: '전체' },
                { id: 'yes' as VatFilter, label: '공제 가능' },
                { id: 'conditional' as VatFilter, label: '조건부' },
                { id: 'no' as VatFilter, label: '불공제' },
              ].map(btn => (
                <button
                  key={btn.id}
                  type="button"
                  className={`${styles.vatFilterBtn} ${vatFilter === btn.id ? styles.vatFilterBtnActive : ''}`}
                  onClick={() => setVatFilter(btn.id)}
                >
                  {btn.label}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.vatGrid}>
            {filteredVatRules.map(rule => (
              <div key={rule.id} className={styles.vatCard}>
                <div className={styles.vatCardTop}>
                  <strong className={styles.vatItemName}>{rule.item}</strong>
                  <span
                    className={`${styles.verdictBadge} ${styles[`verdict_${rule.deductible}`]}`}
                  >
                    {rule.verdict}
                  </span>
                </div>
                <p className={styles.vatDetail}>{rule.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
