import { useEffect, useState } from 'react';
import Icon from '../Icon/Icon';
import styles from './MobileBottomNav.module.css';

interface NavTab {
  id: string;
  href: string;
  label: string;
  iconId: string;
}

const TABS: NavTab[] = [
  { id: 'profile-setup', href: '#profile-setup', label: '맞춤설정', iconId: 'sliders' },
  { id: 'tax-solutions', href: '#tax-solutions', label: '절세전략', iconId: 'sparkles' },
  { id: 'tax-diagnostic', href: '#tax-diagnostic', label: '진단기', iconId: 'calculator' },
  { id: 'tax-schedule', href: '#tax-schedule', label: '일정', iconId: 'calendar' },
  { id: 'checklist', href: '#checklist', label: '체크', iconId: 'list-checks' },
];

export default function MobileBottomNav() {
  const [activeId, setActiveId] = useState<string>('profile-setup');

  useEffect(() => {
    const sections = TABS.map(t => document.getElementById(t.id)).filter(
      (el): el is HTMLElement => el !== null
    );
    if (sections.length === 0 || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const observer = new IntersectionObserver(
      entries => {
        const visible = entries
          .filter(entry => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-20% 0px -55% 0px', threshold: [0.1, 0.35, 0.6] }
    );

    sections.forEach(sec => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>, tab: NavTab) => {
    e.preventDefault();
    setActiveId(tab.id);
    const el = document.getElementById(tab.id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <nav
      className={`${styles.bottomNav} no-print`}
      aria-label="모바일 빠른 메뉴"
    >
      <ul className={styles.list}>
        {TABS.map(tab => {
          const isActive = activeId === tab.id;
          return (
            <li key={tab.id} className={styles.item}>
              <a
                href={tab.href}
                className={`${styles.link} ${isActive ? styles.linkActive : ''}`}
                onClick={e => handleClick(e, tab)}
                aria-current={isActive ? 'location' : undefined}
              >
                <Icon id={tab.iconId} size={20} />
                <span className={styles.label}>{tab.label}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
