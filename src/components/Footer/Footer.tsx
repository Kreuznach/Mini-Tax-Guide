import Icon from '../Icon/Icon';
import styles from './Footer.module.css';

const navLinks = [
  { href: '#profile-setup', label: '사업자·업종 설정' },
  { href: '#tax-solutions', label: '2027 절세 솔루션' },
  { href: '#tax-diagnostic', label: '30초 진단·계산기' },
  { href: '#tax-schedule', label: '2027 세무 일정' },
  { href: '#checklist', label: '절세 체크리스트' },
  { href: '#faq', label: '자주 묻는 질문' },
];

const officialLinks = [
  { href: 'https://www.hometax.go.kr', label: '국세청 홈택스' },
  { href: 'https://www.wetax.go.kr', label: '위택스 (지방세)' },
  { href: 'https://www.nts.go.kr', label: '국세청' },
  { href: 'https://www.8899.or.kr', label: '노란우산공제' },
  { href: 'https://taxlaw.nts.go.kr', label: '국세법령정보시스템' },
];

function handleSmoothScroll(e: React.MouseEvent<HTMLAnchorElement>, href: string) {
  if (!href.startsWith('#')) return;
  e.preventDefault();
  const el = document.querySelector(href);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className={styles.footer} role="contentinfo">
      <div className={styles.inner}>
        <div className={styles.brandCol}>
          <div className={styles.logoGroup}>
            <Icon id="receipt" size={20} className={styles.logoIcon} />
            <span className={styles.brandName}>Mini Tax Guide 2027</span>
          </div>
          <p className={styles.brandDesc}>
            개인 일반·간이과세·법인사업자·프리랜서를 위한 2027년 종합소득세,
            법인세 및 상시 부가가치세 절세 솔루션·일정·체크리스트 가이드입니다.
          </p>
        </div>

        <nav className={styles.linkCol} aria-label="사이트 내 메뉴">
          <h3 className={styles.colTitle}>바로가기</h3>
          <ul className={styles.linkList}>
            {navLinks.map(link => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className={styles.footerLink}
                  onClick={e => handleSmoothScroll(e, link.href)}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <nav className={styles.linkCol} aria-label="공식 외부 사이트">
          <h3 className={styles.colTitle}>공식 기관</h3>
          <ul className={styles.linkList}>
            {officialLinks.map(link => (
              <li key={link.href}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className={styles.footerLink}
                >
                  <span>{link.label}</span>
                  <Icon id="external-link" size={12} className={styles.extIcon} />
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className={styles.bottomBar}>
        <p className={styles.copyright}>
          © {year} Mini Tax Guide · 2026~2027 세법 반영 (최종 갱신 2026.12)
        </p>
        <p className={styles.disclaimer}>
          모든 데이터는 브라우저 로컬에만 저장되며, 본 가이드는 세무 자문을 대체하지 않습니다.
        </p>
      </div>
    </footer>
  );
}
