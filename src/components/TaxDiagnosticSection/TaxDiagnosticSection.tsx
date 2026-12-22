import { useMemo, useState } from 'react';
import industriesData from '../../data/industries.json';
import type { BusinessTypeId, Industry, IndustryId } from '../../types';
import { computeTaxDiagnostic, formatManWon } from '../../utils/taxDiagnostic';
import Disclosure from '../Disclosure/Disclosure';
import Icon from '../Icon/Icon';
import styles from './TaxDiagnosticSection.module.css';

interface TaxDiagnosticSectionProps {
  selectedBusinessType: BusinessTypeId;
  selectedIndustry: IndustryId | null;
}

const industries = (industriesData as { industries: Industry[] }).industries;

const REVENUE_PRESETS = [3000, 6000, 9000, 15000, 30000, 60000, 100000];
const PROFIT_PRESETS = [2500, 4500, 7500, 12000, 22000];

export default function TaxDiagnosticSection({
  selectedBusinessType,
  selectedIndustry,
}: TaxDiagnosticSectionProps) {
  const [annualRevenueMan, setAnnualRevenueMan] = useState<number>(9000);
  const [annualProfitMan, setAnnualProfitMan] = useState<number>(4500);
  const [yellowUmbrellaMan, setYellowUmbrellaMan] = useState<number>(500);
  const [pensionIrpMan, setPensionIrpMan] = useState<number>(600);

  const industry = useMemo(
    () => industries.find(i => i.id === selectedIndustry) ?? industries[0],
    [selectedIndustry]
  );

  const diagnostic = useMemo(
    () =>
      computeTaxDiagnostic({
        businessType: selectedBusinessType,
        industry,
        annualRevenueMan,
        annualProfitMan,
        yellowUmbrellaMan,
        pensionIrpMan,
      }),
    [
      annualRevenueMan,
      annualProfitMan,
      yellowUmbrellaMan,
      pensionIrpMan,
      selectedBusinessType,
      industry,
    ]
  );

  return (
    <section
      id="tax-diagnostic"
      className={styles.section}
      aria-labelledby="diagnostic-title"
    >
      <div className={styles.inner}>
        <div className={styles.header}>
          <span className="section-eyebrow">STEP 3 · 30초 세무·절세 진단기</span>
          <h2 id="diagnostic-title" className="section-title">
            매출·순이익으로 의무 유형과 예상 절세액 확인
          </h2>
          <p className="section-subtitle">
            {selectedIndustry ? (
              <>
                <strong>{industry.name}</strong> 기준입니다. 막대를 움직이면 결과가 바로 바뀝니다.
              </>
            ) : (
              <>
                업종을 고르지 않아 <strong>{industry.name}</strong> 기준 예시로 보여 드립니다. 위에서 내 업종을 고르면 더 정확해집니다.
              </>
            )}
          </p>
        </div>

        <div className={styles.grid}>
          {/* Left: Interactive Inputs */}
          <div className={styles.inputPanel}>
            {/* Annual Revenue */}
            <div className={styles.controlGroup}>
              <div className={styles.labelRow}>
                <label htmlFor="rev-slider" className={styles.controlLabel}>
                  연간 매출액 (공급대가)
                </label>
                <strong className={`${styles.valueReadout} num`}>
                  {formatManWon(annualRevenueMan)}
                </strong>
              </div>
              <input
                id="rev-slider"
                type="range"
                min={1000}
                max={200000}
                step={500}
                value={annualRevenueMan}
                onChange={e => setAnnualRevenueMan(Number(e.target.value))}
                className={styles.slider}
              />
              <div className={`${styles.presetStrip} scroll-strip`}>
                {REVENUE_PRESETS.map(v => (
                  <button
                    key={v}
                    type="button"
                    className={`${styles.presetChip} ${annualRevenueMan === v ? styles.presetChipActive : ''}`}
                    onClick={() => setAnnualRevenueMan(v)}
                  >
                    {v >= 10000 ? `${v / 10000}억` : `${v / 1000}천`}
                  </button>
                ))}
              </div>
            </div>

            {/* Annual Profit / CEO Salary */}
            <div className={styles.controlGroup}>
              <div className={styles.labelRow}>
                <label htmlFor="profit-slider" className={styles.controlLabel}>
                  {diagnostic.isCorp
                    ? '법인 과세표준 / 대표자 연봉 기준'
                    : '연간 순이익 (과세표준 추정)'}
                </label>
                <strong className={`${styles.valueReadout} num`}>
                  {formatManWon(annualProfitMan)}
                </strong>
              </div>
              <input
                id="profit-slider"
                type="range"
                min={1000}
                max={40000}
                step={500}
                value={annualProfitMan}
                onChange={e => setAnnualProfitMan(Number(e.target.value))}
                className={styles.slider}
              />
              <div className={`${styles.presetStrip} scroll-strip`}>
                {PROFIT_PRESETS.map(v => (
                  <button
                    key={v}
                    type="button"
                    className={`${styles.presetChip} ${annualProfitMan === v ? styles.presetChipActive : ''}`}
                    onClick={() => setAnnualProfitMan(v)}
                  >
                    {formatManWon(v).replace(' 원', '')}
                  </button>
                ))}
              </div>
            </div>

            {/* Yellow Umbrella & Pension Sliders */}
            <div className={styles.splitControls}>
              <div className={styles.controlGroup}>
                <div className={styles.labelRow}>
                  <label htmlFor="yu-slider" className={styles.controlLabel}>
                    노란우산공제 연 납입액
                  </label>
                  <strong className={`${styles.valueReadoutSm} num`}>
                    {yellowUmbrellaMan.toLocaleString()}만 원
                  </strong>
                </div>
                <input
                  id="yu-slider"
                  type="range"
                  min={0}
                  max={600}
                  step={50}
                  value={yellowUmbrellaMan}
                  onChange={e => setYellowUmbrellaMan(Number(e.target.value))}
                  className={styles.slider}
                />
                <span className={styles.helperNote}>
                  현재 소득 구간 인정 한도:{' '}
                  <strong>
                    {diagnostic.yuLimit === 0
                      ? '공제 불가 (법인대표 총급여 8,000만 초과)'
                      : `최대 ${diagnostic.yuLimit}만 원`}
                  </strong>
                </span>
              </div>

              <div className={styles.controlGroup}>
                <div className={styles.labelRow}>
                  <label htmlFor="pension-slider" className={styles.controlLabel}>
                    연금저축 · IRP 연 납입액
                  </label>
                  <strong className={`${styles.valueReadoutSm} num`}>
                    {pensionIrpMan.toLocaleString()}만 원
                  </strong>
                </div>
                <input
                  id="pension-slider"
                  type="range"
                  min={0}
                  max={900}
                  step={100}
                  value={pensionIrpMan}
                  onChange={e => setPensionIrpMan(Number(e.target.value))}
                  className={styles.slider}
                />
                <span className={styles.helperNote}>
                  적용 세액공제율: <strong>{diagnostic.pensionRate}%</strong> (연 900만 한도)
                </span>
              </div>
            </div>
          </div>

          {/* Right: Real-Time Diagnostic Output */}
          <div className={styles.resultPanel} aria-live="polite">
            {/* Highlight Savings Card */}
            <div className={styles.savingHero}>
              <div className={styles.savingHeroTop}>
                <span className={styles.savingHeroLabel}>연간 예상 절세 효과 (지방세 포함)</span>
                <span className={styles.rateTag}>{diagnostic.bracket.label}</span>
              </div>
              <p className={`${styles.savingTotal} num`}>
                약 <strong>{diagnostic.totalSavingMan.toLocaleString()}만 원</strong> 절감
              </p>
              <div className={styles.breakdownRow}>
                <div className={styles.breakdownItem}>
                  <span>노란우산공제 ({diagnostic.yuRecognized}만 반영)</span>
                  <strong className="num">-{diagnostic.yuSavingMan}만 원</strong>
                </div>
                <div className={styles.breakdownItem}>
                  <span>연금·IRP ({diagnostic.pensionRecognized}만 × {diagnostic.pensionRate}%)</span>
                  <strong className="num">-{diagnostic.pensionSavingMan}만 원</strong>
                </div>
                {diagnostic.doubleEntryBonusMan > 0 && (
                  <div className={styles.breakdownItem}>
                    <span>복식부기 기장세액공제 (추정)</span>
                    <strong className="num">-{diagnostic.doubleEntryBonusMan}만 원</strong>
                  </div>
                )}
              </div>
            </div>

            {/* Obligation Diagnostic Cards */}
            <div className={styles.diagCards}>
              <div className={`${styles.diagCard} ${styles[`tone_${diagnostic.vatStatusTone}`]}`}>
                <div className={styles.diagCardHead}>
                  <span className={styles.diagTag}>부가세 · 전자세금계산서 판정</span>
                  <Icon id="shield" size={16} />
                </div>
                <h3 className={styles.diagTitle}>{diagnostic.vatStatusTitle}</h3>
                <Disclosure label="왜 이런 결과인가요?" context="부가세">
                  <p className={styles.diagDesc}>{diagnostic.vatStatusDetail}</p>
                </Disclosure>
              </div>

              <div className={`${styles.diagCard} ${styles[`tone_${diagnostic.bookTone}`]}`}>
                <div className={styles.diagCardHead}>
                  <span className={styles.diagTag}>장부 기장 · 성실신고 판정</span>
                  <Icon id="file-check" size={16} />
                </div>
                <h3 className={styles.diagTitle}>{diagnostic.bookTitle}</h3>
                <Disclosure label="왜 이런 결과인가요?" context="장부">
                  <p className={styles.diagDesc}>{diagnostic.bookDetail}</p>
                </Disclosure>
              </div>
            </div>

            <p className={styles.disclaimerMini}>
              ※ 단순 추정 시뮬레이션이며 실제 세액은 인적공제·감면·타 소득 합산·전년도 매출 기준에 따라 달라질 수 있습니다.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
