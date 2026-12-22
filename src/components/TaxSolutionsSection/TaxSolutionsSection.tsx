import { useMemo, useState } from 'react';
import solutionsData from '../../data/taxSolutions.json';
import type {
  BusinessTypeId,
  IndustryId,
  SolutionCategory,
  TaxSolution,
  VatDeductionRule,
} from '../../types';
import Disclosure from '../Disclosure/Disclosure';
import Icon from '../Icon/Icon';
import styles from './TaxSolutionsSection.module.css';

interface TaxSolutionsSectionProps {
  selectedBusinessType: BusinessTypeId;
  selectedIndustry: IndustryId | null;
  activeProfileLabel: string;
}

const allSolutions = (solutionsData as { solutions: TaxSolution[] }).solutions;
const vatRules = (solutionsData as { vatRules: VatDeductionRule[] }).vatRules;

/** 처음에는 이만큼만 보여 주고 나머지는 '더 보기'로 펼침 */
const INITIAL_COUNT = 4;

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
  const [showAll, setShowAll] = useState(false);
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

  const shownSolutions = showAll
    ? filteredSolutions
    : filteredSolutions.slice(0, INITIAL_COUNT);
  const hiddenCount = filteredSolutions.length - INITIAL_COUNT;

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
                ? `${activeProfileLabel}에게 맞는 방법 ${filteredSolutions.length}가지입니다. 궁금한 것만 펼쳐 보세요.`
                : `모든 사업자용 방법 ${filteredSolutions.length}가지입니다. 궁금한 것만 펼쳐 보세요.`}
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
            {shownSolutions.map(sol => {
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

        {hiddenCount > 0 && (
          <button
            type="button"
            className={`btn btn-outline btn-md no-print ${styles.moreBtn}`}
            aria-expanded={showAll}
            onClick={() => setShowAll(prev => !prev)}
          >
            {showAll ? '간단히 보기' : `나머지 ${hiddenCount}가지 더 보기`}
          </button>
        )}

        {/* Always-on VAT Deductible vs Non-Deductible Matrix */}
        <div className={styles.vatMatrix}>
          <div>
            <h3 className={styles.vatTitle}>이 지출, 부가세를 돌려받을 수 있을까요?</h3>
            <p className={styles.vatSub}>
              임차료·차량·식대처럼 자주 헷갈리는 지출 {vatRules.length}가지를 정리했습니다.
            </p>
          </div>
          <Disclosure label="지출별 공제 여부 확인하기">
            <div className={styles.vatHeader}>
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
          </Disclosure>
        </div>
      </div>
    </section>
  );
}
