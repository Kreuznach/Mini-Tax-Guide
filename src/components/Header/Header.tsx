import { useState, useCallback, useEffect } from 'react';
import type { Theme } from '../../types';
import Icon from '../Icon/Icon';
import styles from './Header.module.css';

interface HeaderProps {
  theme: Theme;
  onToggleTheme: () => void;
  activeProfileLabel: string;
}

const navLinks = [
  { href: '#profile-setup', label: '맞춤 설정' },
  { href: '#tax-solutions', label: '절세 솔루션' },
  { href: '#tax-diagnostic', label: '진단·계산기' },
  { href: '#tax-schedule', label: '2027 일정' },
  { href: '#checklist', label: '체크리스트' },
  { href: '#faq', label: 'FAQ' },
];

export default function Header({
  theme,
  onToggleTheme,
  activeProfileLabel,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const toggleMenu = useCallback(() => setMenuOpen(prev => !prev), []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  const handleNavClick = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
      e.preventDefault();
      closeMenu();
      const target = document.querySelector(href);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    },
    [closeMenu]
  );

  return (
    <>
      <header className={styles.header} role="banner">
        <div className={styles.inner}>
        {/* Brand */}
        <a
          href="#"
          className={styles.logo}
          onClick={e => {
            e.preventDefault();
            closeMenu();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          aria-label="Mini Tax Guide 홈으로"
        >
          <span className={styles.logoMark} aria-hidden="true">
            <Icon id="receipt" size={18} />
          </span>
          <span className={styles.logoText}>
            Mini Tax Guide
            <span className={styles.yearBadge}>2027</span>
          </span>
        </a>

        {/* Desktop Nav */}
        <nav className={styles.desktopNav} aria-label="주요 메뉴">
          <ul className={styles.navList}>
            {navLinks.map(link => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className={styles.navLink}
                  onClick={e => handleNavClick(e, link.href)}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* Actions */}
        <div className={styles.actions}>
          <a
            href="#profile-setup"
            className={styles.profilePill}
            onClick={e => handleNavClick(e, '#profile-setup')}
            title="사업자 유형·업종 변경"
          >
            <span className={styles.profileDot} aria-hidden="true" />
            <span className={styles.profileText}>{activeProfileLabel}</span>
          </a>

          <button
            type="button"
            className={styles.iconBtn}
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? '라이트 모드로 전환' : '다크 모드로 전환'}
          >
            <Icon id={theme === 'dark' ? 'sun' : 'moon'} size={18} />
          </button>

          <button
            type="button"
            className={`${styles.iconBtn} ${styles.menuBtn}`}
            onClick={toggleMenu}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? '모바일 메뉴 닫기' : '모바일 메뉴 열기'}
          >
            <Icon id={menuOpen ? 'x' : 'menu'} size={20} />
          </button>
        </div>
      </div>
      </header>

      {/* Mobile Drawer Overlay (sibling outside header backdrop-filter containing block) */}
      {menuOpen && (
        <div
          className={styles.mobileOverlay}
          role="dialog"
          aria-modal="true"
          aria-label="모바일 내비게이션"
        >
          <div className={styles.mobileProfileBox}>
            <span className={styles.mobileProfileLabel}>현재 맞춤 설정</span>
            <strong className={styles.mobileProfileValue}>{activeProfileLabel}</strong>
          </div>
          <nav>
            <ul className={styles.mobileNavList}>
              {navLinks.map(link => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className={styles.mobileNavLink}
                    onClick={e => handleNavClick(e, link.href)}
                  >
                    <span>{link.label}</span>
                    <Icon id="arrow-right" size={16} className={styles.mobileArrow} />
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="#official-links"
                  className={styles.mobileNavLink}
                  onClick={e => handleNavClick(e, '#official-links')}
                >
                  <span>공식 기관 링크</span>
                  <Icon id="arrow-right" size={16} className={styles.mobileArrow} />
                </a>
              </li>
            </ul>
          </nav>
          <div className={styles.mobileFooter}>
            <a
              href="#tax-diagnostic"
              className="btn btn-accent btn-lg"
              style={{ width: '100%' }}
              onClick={e => handleNavClick(e, '#tax-diagnostic')}
            >
              <Icon id="calculator" size={18} />
              30초 절세·세무 의무 진단하기
            </a>
          </div>
        </div>
      )}
    </>
  );
}
