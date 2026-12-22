import { useMemo, useState } from 'react';
import checklistData from '../../data/checklist.json';
import type {
  BusinessTypeId,
  CheckedItems,
  ChecklistCategory,
  ChecklistItem,
  IndustryId,
} from '../../types';
import Disclosure from '../Disclosure/Disclosure';
import Icon from '../Icon/Icon';
import styles from './ChecklistSection.module.css';

interface ChecklistSectionProps {
  selectedBusinessType: BusinessTypeId;
  selectedIndustry: IndustryId | null;
  activeProfileLabel: string;
  checkedItems: CheckedItems;
  onCheckItem: (itemId: string, checked: boolean) => void;
  onResetItems: (itemIds: string[]) => void;
}

/** 처음에는 중요한 순서로 이만큼만 보여 주고 나머지는 '더 보기'로 펼침 */
const INITIAL_COUNT = 5;

const allItems = (checklistData as { items: ChecklistItem[] }).items;

function getVisibleItems(
  businessType: BusinessTypeId,
  industry: IndustryId | null
): ChecklistItem[] {
  return allItems.filter(item => {
    if (!item.businessTypes.includes(businessType)) return false;
    if (
      industry &&
      !item.industries.includes('all') &&
      !item.industries.includes(industry)
    ) {
      return false;
    }
    return true;
  });
}

function calcScore(items: ChecklistItem[], checked: CheckedItems): number {
  if (items.length === 0) return 0;
  const total = items.reduce((sum, item) => sum + item.weight, 0);
  const achieved = items
    .filter(item => checked[item.id])
    .reduce((sum, item) => sum + item.weight, 0);
  return Math.round((achieved / total) * 100);
}

function getScoreMessage(score: number): string {
  if (score === 100) return '완벽한 절세 준비! 2027 신고를 자신 있게 진행하세요.';
  if (score >= 80) return '준비가 아주 잘 되어 있습니다. 남은 핵심 항목만 마무리하세요.';
  if (score >= 50) return '절반 이상 완료! 미체크 항목의 절세 포인트를 확인해 보세요.';
  if (score > 0) return '좋은 시작입니다. 2027 핵심 항목부터 우선 체크해 보세요.';
  return '위에서부터 체크하며 내 사업장 절세 준비도를 점수화해 보세요.';
}

function getScoreTone(score: number): 'green' | 'yellow' | 'red' {
  if (score >= 80) return 'green';
  if (score >= 50) return 'yellow';
  return 'red';
}

function groupByCategory(items: ChecklistItem[]): Map<ChecklistCategory, ChecklistItem[]> {
  const map = new Map<ChecklistCategory, ChecklistItem[]>();
  for (const item of items) {
    const group = map.get(item.category) ?? [];
    group.push(item);
    map.set(item.category, group);
  }
  return map;
}

export default function ChecklistSection({
  selectedBusinessType,
  selectedIndustry,
  activeProfileLabel,
  checkedItems,
  onCheckItem,
  onResetItems,
}: ChecklistSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<'all' | ChecklistCategory>('all');

  const [showAll, setShowAll] = useState(false);

  const profileItems = useMemo(
    () => getVisibleItems(selectedBusinessType, selectedIndustry),
    [selectedBusinessType, selectedIndustry]
  );

  const categories = useMemo(() => {
    const set = new Set<ChecklistCategory>();
    profileItems.forEach(item => set.add(item.category));
    return Array.from(set);
  }, [profileItems]);

  const activeCategory =
    selectedCategory !== 'all' && !categories.includes(selectedCategory)
      ? 'all'
      : selectedCategory;

  const displayedItems = useMemo(() => {
    if (activeCategory === 'all') return profileItems;
    return profileItems.filter(item => item.category === activeCategory);
  }, [profileItems, activeCategory]);

  const topItemIds = useMemo(() => {
    // 업종을 고르지 않았다면 특정 업종 전용 항목보다 모두에게 해당하는 항목을 먼저 보여 줌
    const isIndustryOnly = (item: ChecklistItem) =>
      !selectedIndustry && !item.industries.includes('all');
    return new Set(
      [...displayedItems]
        .sort(
          (a, b) =>
            Number(isIndustryOnly(a)) - Number(isIndustryOnly(b)) || b.weight - a.weight
        )
        .slice(0, INITIAL_COUNT)
        .map(item => item.id)
    );
  }, [displayedItems, selectedIndustry]);
  const hiddenCount = displayedItems.length - topItemIds.size;
  const isCollapsed = (item: ChecklistItem) => !showAll && !topItemIds.has(item.id);

  const grouped = useMemo(() => groupByCategory(displayedItems), [displayedItems]);
  const score = useMemo(() => calcScore(profileItems, checkedItems), [profileItems, checkedItems]);
  const scoreTone = getScoreTone(score);
  const checkedCount = profileItems.filter(i => checkedItems[i.id]).length;

  const handleReset = () => {
    onResetItems(profileItems.map(i => i.id));
  };

  return (
    <section
      id="checklist"
      className={styles.section}
      aria-labelledby="checklist-title"
    >
      <div className={styles.inner}>
        {/* Header */}
        <div className={styles.headerRow}>
          <div className={styles.headerText}>
            <span className="section-eyebrow">STEP 5 · 맞춤 체크리스트</span>
            <h2 id="checklist-title" className="section-title">
              절세 · 장부 · 적격증빙 최종 점검
            </h2>
            <p className="section-subtitle">
              <strong>{activeProfileLabel}</strong> 맞춤 {profileItems.length}개 중 중요한 것부터 보여 드립니다. {checklistData.notice}
            </p>
          </div>

          <div className={`${styles.headerActions} no-print`}>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => window.print()}
            >
              <Icon id="printer" size={15} />
              <span>PDF / 인쇄</span>
            </button>
            {checkedCount > 0 && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={handleReset}
                aria-label="현재 체크 항목 초기화"
              >
                <Icon id="rotate-ccw" size={15} />
                <span>초기화</span>
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Pills */}
        <div
          className={`${styles.catStrip} scroll-strip no-print`}
          role="tablist"
          aria-label="체크리스트 카테고리 필터"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === 'all'}
            className={`${styles.catPill} ${activeCategory === 'all' ? styles.catPillActive : ''}`}
            onClick={() => setSelectedCategory('all')}
          >
            전체 ({profileItems.length})
          </button>
          {categories.map(cat => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={activeCategory === cat}
              className={`${styles.catPill} ${activeCategory === cat ? styles.catPillActive : ''}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Main Layout: Score card appears FIRST on mobile, sticky RIGHT rail on desktop */}
        <div className={styles.layout}>
          {/* Score Panel */}
          <aside className={styles.scorePanel} aria-label="세금 준비도 점수">
            <div className={styles.scoreMobileRow}>
              <div className={styles.scoreCircleWrap}>
                <svg
                  viewBox="0 0 36 36"
                  className={styles.scoreCircle}
                  aria-hidden="true"
                >
                  <path
                    className={styles.circleBg}
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className={`${styles.circleFill} ${styles[`stroke_${scoreTone}`]}`}
                    strokeDasharray={`${score}, 100`}
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <div className={styles.scoreNumber} aria-live="polite">
                  <span className={`${styles.scoreValue} num`}>{score}</span>
                  <span className={styles.scoreUnit}>점</span>
                </div>
              </div>

              <div className={styles.scoreMetaCol}>
                <h3 className={styles.scorePanelTitle}>절세 준비도</h3>
                <p className={styles.scoreStats}>
                  <strong className="num">{checkedCount}</strong> /{' '}
                  <span className="num">{profileItems.length}</span> 항목 완료
                </p>
                <div
                  className={styles.progressBar}
                  role="progressbar"
                  aria-valuenow={score}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`준비도 ${score}점`}
                >
                  <div
                    className={`${styles.progressFill} ${styles[`fill_${scoreTone}`]}`}
                    style={{ width: `${score}%` }}
                  />
                </div>
                <p className={styles.scoreMessage}>{getScoreMessage(score)}</p>
              </div>
            </div>
          </aside>

          {/* Checklist Items */}
          <div className={styles.checklistArea}>
            {Array.from(grouped.entries()).map(([category, items]) => (
              <div
                key={category}
                className={`${styles.categoryGroup} ${items.every(isCollapsed) ? styles.collapsed : ''}`}
              >
                <h3 className={styles.categoryTitle}>{category}</h3>
                <ul className={styles.itemList}>
                  {items.map(item => {
                    const checked = !!checkedItems[item.id];
                    return (
                      <li
                        key={item.id}
                        className={`${styles.item} ${checked ? styles.itemChecked : ''} ${isCollapsed(item) ? styles.collapsed : ''}`}
                      >
                        <label className={styles.itemLabel} htmlFor={`check-${item.id}`}>
                          <input
                            type="checkbox"
                            id={`check-${item.id}`}
                            className={styles.checkbox}
                            checked={checked}
                            onChange={e => onCheckItem(item.id, e.target.checked)}
                          />
                          <span className={styles.checkmark} aria-hidden="true">
                            {checked && <Icon id="check" size={14} />}
                          </span>
                          <div className={styles.itemText}>
                            <div className={styles.itemTitleRow}>
                              <span className={styles.itemTitle}>{item.title}</span>
                              {item.is2027Highlight && (
                                <span className={styles.highlightBadge}>2027 핵심</span>
                              )}
                            </div>
                          </div>
                        </label>
                        <div className={styles.itemMore}>
                          <Disclosure label="자세히 보기" context={item.title}>
                            <p className={styles.itemDesc}>{item.description}</p>
                            <p className={styles.itemTip}>
                              <Icon id="sparkles" size={13} className={styles.tipIcon} />
                              <span>{item.savingTip}</span>
                            </p>
                          </Disclosure>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
            {hiddenCount > 0 && (
              <button
                type="button"
                className="btn btn-outline btn-md no-print"
                aria-expanded={showAll}
                onClick={() => setShowAll(prev => !prev)}
              >
                {showAll ? '중요한 것만 보기' : `나머지 ${hiddenCount}개 더 보기`}
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
