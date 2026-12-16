import { useState, useCallback, useMemo } from 'react';
import { useTheme } from './hooks/useTheme';
import { useLocalStorage } from './hooks/useLocalStorage';
import businessTypesData from './data/businessTypes.json';
import industriesData from './data/industries.json';
import Header from './components/Header/Header';
import HeroSection from './components/HeroSection/HeroSection';
import ProfileSetupSection from './components/ProfileSetupSection/ProfileSetupSection';
import TaxSolutionsSection from './components/TaxSolutionsSection/TaxSolutionsSection';
import TaxDiagnosticSection from './components/TaxDiagnosticSection/TaxDiagnosticSection';
import TaxCalendarSection from './components/TaxCalendarSection/TaxCalendarSection';
import ChecklistSection from './components/ChecklistSection/ChecklistSection';
import FaqSection from './components/FaqSection/FaqSection';
import OfficialLinksSection from './components/OfficialLinksSection/OfficialLinksSection';
import Footer from './components/Footer/Footer';
import MobileBottomNav from './components/MobileBottomNav/MobileBottomNav';
import type {
  BusinessTypeId,
  BusinessTypeProfile,
  CheckedItems,
  Industry,
  IndustryId,
} from './types';
import styles from './App.module.css';

const businessTypes = (businessTypesData as { types: BusinessTypeProfile[] }).types;
const industries = (industriesData as { industries: Industry[] }).industries;

export default function App() {
  // ── Persistent 2-Axis Profile & Checklist State ──────────────
  const [selectedBusinessType, setSelectedBusinessType] =
    useLocalStorage<BusinessTypeId>('mtg-business-type', 'sole-general');

  const [selectedIndustry, setSelectedIndustry] =
    useLocalStorage<IndustryId | null>('mtg-industry', null);

  const [checkedItems, setCheckedItems] = useLocalStorage<CheckedItems>(
    'mtg-checklist-v2',
    {}
  );

  // Default to upcoming major month: if December, default to January (2027 VAT) or current month
  const [selectedMonth, setSelectedMonth] = useState<number>(() => {
    const m = new Date().getMonth() + 1;
    return m === 12 ? 1 : m;
  });

  const { theme, toggleTheme } = useTheme();

  // Validate persisted businessType in case of legacy/corrupted storage
  const safeBusinessType: BusinessTypeId = useMemo(() => {
    return businessTypes.some(t => t.id === selectedBusinessType)
      ? selectedBusinessType
      : 'sole-general';
  }, [selectedBusinessType]);

  const safeIndustry: IndustryId | null = useMemo(() => {
    if (!selectedIndustry) return null;
    return industries.some(i => i.id === selectedIndustry)
      ? selectedIndustry
      : null;
  }, [selectedIndustry]);

  const activeProfileLabel = useMemo(() => {
    const typeName =
      businessTypes.find(t => t.id === safeBusinessType)?.shortName ?? '개인 일반';
    const indName = safeIndustry
      ? industries.find(i => i.id === safeIndustry)?.shortName
      : null;
    return indName ? `${typeName} · ${indName}` : typeName;
  }, [safeBusinessType, safeIndustry]);

  // ── Handlers ─────────────────────────────────────────────────
  const handleBusinessTypeSelect = useCallback(
    (id: BusinessTypeId) => {
      setSelectedBusinessType(id);
    },
    [setSelectedBusinessType]
  );

  const handleIndustrySelect = useCallback(
    (id: IndustryId) => {
      setSelectedIndustry(prev => (prev === id ? null : id));
    },
    [setSelectedIndustry]
  );

  const handleCheckItem = useCallback(
    (itemId: string, checked: boolean) => {
      setCheckedItems(prev => ({ ...prev, [itemId]: checked }));
    },
    [setCheckedItems]
  );

  const handleResetItems = useCallback(
    (itemIds: string[]) => {
      setCheckedItems(prev => {
        const next = { ...prev };
        for (const id of itemIds) {
          next[id] = false;
        }
        return next;
      });
    },
    [setCheckedItems]
  );

  const handleMonthChange = useCallback((month: number) => {
    setSelectedMonth(month);
  }, []);

  return (
    <div className={styles.app}>
      <Header
        theme={theme}
        onToggleTheme={toggleTheme}
        activeProfileLabel={activeProfileLabel}
      />
      <main id="main-content">
        <HeroSection
          selectedBusinessType={safeBusinessType}
          selectedIndustry={safeIndustry}
          onSelectBusinessType={handleBusinessTypeSelect}
        />
        <ProfileSetupSection
          selectedBusinessType={safeBusinessType}
          selectedIndustry={safeIndustry}
          onSelectBusinessType={handleBusinessTypeSelect}
          onSelectIndustry={handleIndustrySelect}
        />
        <TaxSolutionsSection
          selectedBusinessType={safeBusinessType}
          selectedIndustry={safeIndustry}
          activeProfileLabel={activeProfileLabel}
        />
        <TaxDiagnosticSection
          selectedBusinessType={safeBusinessType}
          selectedIndustry={safeIndustry}
        />
        <TaxCalendarSection
          selectedBusinessType={safeBusinessType}
          selectedIndustry={safeIndustry}
          activeProfileLabel={activeProfileLabel}
          selectedMonth={selectedMonth}
          onMonthChange={handleMonthChange}
        />
        <ChecklistSection
          selectedBusinessType={safeBusinessType}
          selectedIndustry={safeIndustry}
          activeProfileLabel={activeProfileLabel}
          checkedItems={checkedItems}
          onCheckItem={handleCheckItem}
          onResetItems={handleResetItems}
        />
        <FaqSection
          selectedBusinessType={safeBusinessType}
          activeProfileLabel={activeProfileLabel}
        />
        <OfficialLinksSection />
      </main>
      <Footer />
      <MobileBottomNav />
    </div>
  );
}
