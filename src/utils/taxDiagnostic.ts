import type { BusinessTypeId, Industry } from '../types';

export interface MarginalBracket {
  baseRate: number;
  effectiveRate: number;
  label: string;
}

export interface DiagnosticInput {
  businessType: BusinessTypeId;
  industry: Industry;
  annualRevenueMan: number;
  annualProfitMan: number;
  yellowUmbrellaMan: number;
  pensionIrpMan: number;
}

export interface DiagnosticResult {
  vatStatusTitle: string;
  vatStatusTone: 'green' | 'amber' | 'blue';
  vatStatusDetail: string;
  bookTitle: string;
  bookTone: 'green' | 'amber' | 'blue';
  bookDetail: string;
  bracket: MarginalBracket;
  personalBracket: MarginalBracket;
  yuLimit: number;
  yuRecognized: number;
  yuSavingMan: number;
  pensionRecognized: number;
  pensionRate: number;
  pensionSavingMan: number;
  doubleEntryBonusMan: number;
  totalSavingMan: number;
  isCorp: boolean;
}

/** 종합소득세 한계세율(지방소득세 10% 포함 실효 %) 및 구간 라벨 */
export function getIncomeMarginalBracket(taxableMan: number): MarginalBracket {
  if (taxableMan <= 1400) return { baseRate: 6, effectiveRate: 6.6, label: '1,400만 원 이하 (6.6%)' };
  if (taxableMan <= 5000) return { baseRate: 15, effectiveRate: 16.5, label: '1,400~5,000만 원 (16.5%)' };
  if (taxableMan <= 8800) return { baseRate: 24, effectiveRate: 26.4, label: '5,000~8,800만 원 (26.4%)' };
  if (taxableMan <= 15000) return { baseRate: 35, effectiveRate: 38.5, label: '8,800만~1.5억 (38.5%)' };
  if (taxableMan <= 30000) return { baseRate: 38, effectiveRate: 41.8, label: '1.5억~3억 (41.8%)' };
  if (taxableMan <= 50000) return { baseRate: 40, effectiveRate: 44.0, label: '3억~5억 (44.0%)' };
  if (taxableMan <= 100000) return { baseRate: 42, effectiveRate: 46.2, label: '5억~10억 (46.2%)' };
  return { baseRate: 45, effectiveRate: 49.5, label: '10억 원 초과 (49.5%)' };
}

/** 2026~2027 법인세 한계세율(지방세 포함) */
export function getCorpMarginalBracket(taxableMan: number): MarginalBracket {
  if (taxableMan <= 20000) {
    return { baseRate: 10, effectiveRate: 11.0, label: '2억 원 이하 (10% · 지방세 포함 11%)' };
  }
  return { baseRate: 20, effectiveRate: 22.0, label: '2억 초과~200억 (20% · 지방세 포함 22%)' };
}

/** 노란우산공제 소득공제 한도(만원) - 2025~2027 개정 기준 */
export function getYellowUmbrellaLimit(incomeMan: number, isCorpCeo: boolean): number {
  if (isCorpCeo && incomeMan > 8000) return 0;
  if (incomeMan <= 4000) return 600;
  if (incomeMan <= 6000) return 500;
  if (incomeMan <= 10000) return 400;
  return 200;
}

export function formatManWon(man: number): string {
  const rounded = Math.round(man);
  if (rounded >= 10000) {
    const eok = Math.floor(rounded / 10000);
    const rest = rounded % 10000;
    return rest === 0 ? `${eok}억 원` : `${eok}억 ${rest.toLocaleString()}만 원`;
  }
  return `${rounded.toLocaleString()}만 원`;
}

export function computeTaxDiagnostic({
  businessType,
  industry,
  annualRevenueMan,
  annualProfitMan,
  yellowUmbrellaMan,
  pensionIrpMan,
}: DiagnosticInput): DiagnosticResult {
  const isCorp = businessType === 'corporation';
  const isFreelancer = businessType === 'freelancer';
  const supplyValueMan = Math.round(annualRevenueMan / 1.1);

  // 1. VAT & E-Invoice status
  let vatStatusTitle = '';
  let vatStatusTone: 'green' | 'amber' | 'blue' = 'blue';
  let vatStatusDetail = '';

  if (isCorp) {
    vatStatusTitle = '법인 일반과세 · 전자세금계산서 필수';
    vatStatusTone = 'blue';
    vatStatusDetail =
      supplyValueMan < 15000
        ? '직전 과세기간 공급가액 1.5억 미만 소규모 법인은 4·10월 예정고지로 갈음될 수 있습니다.'
        : '연 4회(1·4·7·10월) 부가세 예정·확정 신고 및 모든 거래 전자세금계산서 발급 의무가 있습니다.';
  } else if (isFreelancer) {
    vatStatusTitle = '부가가치세 면세 (인적용역)';
    vatStatusTone = 'green';
    vatStatusDetail =
      '부가세 신고 의무는 없으며, 2027.1.1 지급분부터 일반 인적용역 원천징수율이 3.3% → 2.2%로 내려갑니다(의료보건 용역·보험모집인·방문판매원·음료품 배달원은 3.3% 유지). 해외 외화수입이 크면 영세율 과세전환을 검토하세요.';
  } else if (businessType === 'sole-general') {
    // 과세유형은 사용자가 고른 값이 사실이며, 매출만 보고 간이과세자로 바꿔 부르지 않는다.
    const eInvoiceNote =
      supplyValueMan >= 8000
        ? `공급가액이 약 ${formatManWon(supplyValueMan)}으로 8,000만 원 이상이라 다음 해 7월 1일부터 전자세금계산서 의무발급 대상입니다.`
        : '공급가액이 8,000만 원 미만이라 새로 전자세금계산서 의무가 생기지는 않습니다. 이미 의무 대상이 됐다면 계속 발급해야 합니다.';
    if (industry.simplifiedVatLimitMan === 0) {
      vatStatusTitle = '일반과세자 (간이과세 배제 업종)';
      vatStatusDetail = `${industry.name}은 매출이 적어도 간이과세를 적용받을 수 없습니다. ${eInvoiceNote}`;
    } else if (annualRevenueMan < industry.simplifiedVatLimitMan) {
      vatStatusTitle = '일반과세자';
      vatStatusDetail = `매출이 ${formatManWon(industry.simplifiedVatLimitMan)}보다 적어도 지금 일반과세자라면 일반과세자로 신고합니다. 요건에 맞으면 다음 해 7월 1일부터 간이과세로 바뀔 수 있으니 홈택스에서 과세유형을 확인하세요. ${eInvoiceNote}`;
    } else {
      vatStatusTitle =
        supplyValueMan >= 8000 ? '일반과세자 · 전자세금계산서 의무 대상' : '일반과세자';
      vatStatusDetail = `부가세를 1월과 7월에 확정신고합니다. ${eInvoiceNote}`;
    }
  } else if (industry.simplifiedVatLimitMan === 0) {
    vatStatusTitle = '과세유형 확인 필요 (간이과세 배제 업종)';
    vatStatusTone = 'amber';
    vatStatusDetail = `${industry.name}은 매출과 상관없이 간이과세를 적용받을 수 없습니다. 홈택스에서 사업자등록의 과세유형을 확인하세요.`;
  } else if (annualRevenueMan < 4800) {
    vatStatusTitle = '간이과세자 · 부가세 납부면제 구간';
    vatStatusTone = 'green';
    vatStatusDetail =
      '연 공급대가 4,800만 원 미만으로 부가세 납부가 면제됩니다. 단, 1월 확정신고는 해야 합니다. 직전 연도 매출도 4,800만 원 미만이면 세금계산서 대신 영수증을 발급합니다.';
  } else if (annualRevenueMan < industry.simplifiedVatLimitMan) {
    vatStatusTitle = '간이과세자 (세금계산서 발급 의무)';
    vatStatusTone = 'blue';
    vatStatusDetail = `연 공급대가 4,800만~${formatManWon(industry.simplifiedVatLimitMan)} 미만 구간입니다. ${supplyValueMan >= 8000 ? '공급가액 8,000만 원 이상이므로 다음 해 7월 1일부터 전자세금계산서 의무발급 대상입니다.' : '매입액 0.5% 세액공제를 반드시 챙기세요.'}`;
  } else {
    vatStatusTitle = '간이과세자 → 다음 해 일반과세자 전환 대상';
    vatStatusTone = 'amber';
    vatStatusDetail = `공급대가 ${formatManWon(industry.simplifiedVatLimitMan)} 이상이므로 다음 해 7월 1일부터 일반과세자로 바뀝니다. 그 전까지는 간이과세자입니다. ${supplyValueMan >= 8000 ? '같은 날부터 전자세금계산서도 의무입니다. ' : ''}바뀔 때 재고매입세액 공제를 신고하세요.`;
  }

  // 2. Bookkeeping & Sincere Filing status
  let bookTitle = '';
  let bookTone: 'green' | 'amber' | 'blue' = 'blue';
  let bookDetail = '';
  let canUseDoubleEntryCredit = false;

  if (isCorp) {
    bookTitle = '복식부기 의무 (법인세 3월 신고)';
    bookTone = 'blue';
    bookDetail =
      '법인은 규모와 무관하게 복식부기·외부조정 대상 여부를 점검해야 하며, 지배주주 50% 초과·임대/비사업수입 50% 이상·상시근로자 5인 미만 특정법인은 4월 성실신고 대상입니다.';
  } else if (industry.simpleBookkeepingLimitMan === 0) {
    bookTitle =
      annualRevenueMan >= industry.sincereFilingLimitMan
        ? '복식부기 + 성실신고확인 대상 (6월 신고)'
        : '복식부기 필수 의무 (전문직)';
    bookTone = 'amber';
    bookDetail =
      annualRevenueMan >= industry.sincereFilingLimitMan
        ? `연 매출 ${formatManWon(industry.sincereFilingLimitMan)} 이상으로 세무대리인 성실신고확인서 제출(6월 30일) 및 확인비용 60% 세액공제 대상입니다.`
        : '전문직은 매출 규모와 무관하게 개업 첫해부터 복식부기·사업용계좌 신고 의무가 적용됩니다.';
  } else {
    const effectiveSimpleLimit =
      isFreelancer ? 7500 : industry.simpleBookkeepingLimitMan;
    const effectiveSincereLimit =
      isFreelancer ? 50000 : industry.sincereFilingLimitMan;
    // '제조·도소매·기타'는 세부 업종별 기준이 3억/1.5억/7,500만 원으로 달라 한 가지로 단정할 수 없다.
    const isMixedIndustry = !isFreelancer && industry.id === 'other';

    if (annualRevenueMan >= effectiveSincereLimit) {
      bookTitle = '성실신고확인 대상 (6월 30일 신고)';
      bookTone = 'amber';
      bookDetail = `업종 기준(${formatManWon(effectiveSincereLimit)}) 이상으로 성실신고확인서 첨부가 필수이며, 확인비용 60%(최대 120만 원) + 의료·교육비 세액공제를 받을 수 있습니다.`;
    } else if (isMixedIndustry && annualRevenueMan >= 50000) {
      bookTitle = '복식부기 의무자 · 성실신고 여부 확인 필요';
      bookTone = 'amber';
      bookDetail =
        '성실신고확인 기준은 도소매 15억, 제조·건설·운수 7.5억, 서비스 5억 원입니다. 내 세부 업종의 기준을 확인하세요.';
    } else if (annualRevenueMan >= effectiveSimpleLimit) {
      bookTitle = '복식부기 의무자';
      bookTone = 'blue';
      bookDetail = `직전 연도 업종 기준(${formatManWon(effectiveSimpleLimit)}) 이상으로 재무제표 작성과 사업용계좌 신고가 필수입니다. 미기장 시 20% 무기장가산세가 부과됩니다.`;
    } else if (isMixedIndustry && annualRevenueMan >= 7500) {
      bookTitle = '세부 업종에 따라 복식부기 의무 확인 필요';
      bookTone = 'amber';
      bookDetail =
        '간편장부 기준은 도소매 3억, 제조·건설·운수 1.5억, 서비스 7,500만 원 미만입니다. 기준 이상이면 복식부기 의무자입니다.';
    } else {
      bookTitle = '간편장부 대상 (복식부기 20% 공제 가능)';
      bookTone = 'green';
      canUseDoubleEntryCredit = true;
      bookDetail = `업종 기준(${formatManWon(effectiveSimpleLimit)}) 미만입니다. 자발적으로 복식부기 신고 시 산출세액의 20%(연 최대 100만 원) 기장세액공제를 받을 수 있습니다.`;
    }
  }

  // 3. Marginal Rate & Savings Estimator
  const bracket = isCorp
    ? getCorpMarginalBracket(annualProfitMan)
    : getIncomeMarginalBracket(annualProfitMan);

  const personalBracket = getIncomeMarginalBracket(annualProfitMan);
  const yuLimit = getYellowUmbrellaLimit(annualProfitMan, isCorp);
  const yuRecognized = Math.min(Math.max(0, yellowUmbrellaMan), yuLimit);
  const yuSavingMan = Math.round((yuRecognized * personalBracket.effectiveRate) / 100);

  const pensionRecognized = Math.min(Math.max(0, pensionIrpMan), 900);
  // 법인 대표는 총급여 5,500만 원, 개인사업자는 종합소득금액 4,500만 원이 기준
  const pensionRate = annualProfitMan <= (isCorp ? 5500 : 4500) ? 16.5 : 13.2;
  const pensionSavingMan = Math.round((pensionRecognized * pensionRate) / 100);

  const doubleEntryBonusMan = canUseDoubleEntryCredit
    ? Math.min(100, Math.round(annualProfitMan * 0.03))
    : 0;

  const totalSavingMan = yuSavingMan + pensionSavingMan + doubleEntryBonusMan;

  return {
    vatStatusTitle,
    vatStatusTone,
    vatStatusDetail,
    bookTitle,
    bookTone,
    bookDetail,
    bracket,
    personalBracket,
    yuLimit,
    yuRecognized,
    yuSavingMan,
    pensionRecognized,
    pensionRate,
    pensionSavingMan,
    doubleEntryBonusMan,
    totalSavingMan,
    isCorp,
  };
}
