// ── Business Types ────────────────────────────────────────────

export type BusinessTypeId =
  | 'sole-general'
  | 'sole-simplified'
  | 'corporation'
  | 'freelancer';

export interface BusinessTypeProfile {
  id: BusinessTypeId;
  name: string;
  shortName: string;
  badge: string;
  tagline: string;
  description: string;
  iconId: string;
  vatCycle: string;
  incomeTaxCycle: string;
  keyThresholds: string[];
  coreFocus: string[];
}

export interface BusinessTypesData {
  lastUpdated: string;
  sourceName: string;
  sourceUrl: string;
  types: BusinessTypeProfile[];
}

// ── Industries ────────────────────────────────────────────────

export type IndustryId =
  | 'it-freelancer'
  | 'online-seller'
  | 'creator'
  | 'food-beverage'
  | 'beauty-service'
  | 'rental'
  | 'professional'
  | 'other';

export interface Industry {
  id: IndustryId;
  name: string;
  shortName: string;
  description: string;
  iconId: string;
  /** 간편장부 기준 수입금액(만원), 0이면 금액 무관 복식부기(전문직) */
  simpleBookkeepingLimitMan: number;
  /** 성실신고확인 기준 수입금액(만원) */
  sincereFilingLimitMan: number;
  /** 간이과세 적용 가능 여부 및 한도(만원, 0이면 배제 업종) */
  simplifiedVatLimitMan: number;
  /** 기준 안내 메모 */
  thresholdNote: string;
  highlights: string[];
  vatTip: string;
  incomeTaxTip: string;
}

export interface IndustriesData {
  lastUpdated: string;
  sourceName: string;
  sourceUrl: string;
  industries: Industry[];
}

// ── Tax Calendar ──────────────────────────────────────────────

export type TaxEventType = 'vat' | 'income' | 'corporate' | 'withholding' | 'other';

export interface TaxEvent {
  id: string;
  month: number;
  startDay: number;
  endDay?: number;
  /** 2027년 주말·공휴일 순연이 적용되는 경우 안내 문구 */
  adjustedNote2027?: string;
  /** 2027년 실제 마감일 (YYYY-MM-DD, D-Day 및 ICS용) */
  deadline2027: string;
  /** 2027년 시작일 (YYYY-MM-DD, ICS용) */
  startDate2027: string;
  title: string;
  description: string;
  targetAudience: string[];
  /** 적용 사업자 유형 배열 */
  businessTypes: BusinessTypeId[];
  /** "all" 또는 업종 ID 배열 */
  industries: ('all' | IndustryId)[];
  preparations: string[];
  savingTip: string;
  type: TaxEventType;
  urgent: boolean;
}

export interface TaxCalendarData {
  lastUpdated: string;
  targetYear: number;
  sourceName: string;
  sourceUrl: string;
  notice: string;
  events: TaxEvent[];
}

// ── Tax Saving Solutions ──────────────────────────────────────

export type SolutionCategory =
  | 'income-2027'
  | 'vat-always'
  | 'corporate'
  | 'reform-2027';

export type SolutionImpact = 'high' | 'medium' | 'essential';

export interface TaxSolution {
  id: string;
  title: string;
  category: SolutionCategory;
  impact: SolutionImpact;
  is2027Reform?: boolean;
  maxBenefit: string;
  summary: string;
  actionSteps: string[];
  caution: string;
  businessTypes: BusinessTypeId[];
  industries: ('all' | IndustryId)[];
}

export interface VatDeductionRule {
  id: string;
  item: string;
  deductible: 'yes' | 'conditional' | 'no';
  verdict: string;
  detail: string;
}

export interface TaxSolutionsData {
  lastUpdated: string;
  sourceName: string;
  sourceUrl: string;
  solutions: TaxSolution[];
  vatRules: VatDeductionRule[];
}

// ── Checklist ─────────────────────────────────────────────────

export type ChecklistCategory =
  | '2027 개정·신고 대비'
  | '부가가치세 절세'
  | '종합소득세·법인세 절세'
  | '장부·적격증빙 관리'
  | '인건비·4대보험·원천세';

export interface ChecklistItem {
  id: string;
  title: string;
  description: string;
  savingTip: string;
  category: ChecklistCategory;
  businessTypes: BusinessTypeId[];
  industries: ('all' | IndustryId)[];
  weight: number;
  is2027Highlight?: boolean;
}

export interface ChecklistData {
  lastUpdated: string;
  sourceName: string;
  sourceUrl: string;
  notice: string;
  items: ChecklistItem[];
}

/** localStorage에 저장되는 체크 상태 맵 */
export type CheckedItems = Record<string, boolean>;

// ── FAQ ───────────────────────────────────────────────────────

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  businessTypes: ('all' | BusinessTypeId)[];
  tag: string;
}

export interface FaqData {
  lastUpdated: string;
  items: FaqItem[];
}

// ── Official Links ────────────────────────────────────────────

export interface OfficialLink {
  id: string;
  name: string;
  description: string;
  url: string;
  iconId: string;
  category: string;
}

export interface OfficialLinksData {
  lastUpdated: string;
  links: OfficialLink[];
}

// ── Theme ─────────────────────────────────────────────────────

export type Theme = 'light' | 'dark';
