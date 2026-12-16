import officialLinksData from '../../data/officialLinks.json';
import type { OfficialLink } from '../../types';
import Icon from '../Icon/Icon';
import styles from './OfficialLinksSection.module.css';

const links = (officialLinksData as { links: OfficialLink[] }).links;

export default function OfficialLinksSection() {
  return (
    <section
      id="official-links"
      className={styles.section}
      aria-labelledby="links-title"
    >
      <div className={styles.inner}>
        <div className={styles.header}>
          <span className="section-eyebrow">공식 신고 · 조회</span>
          <h2 id="links-title" className="section-title">
            정부 공식 세무 기관 바로가기
          </h2>
          <p className="section-subtitle">
            국세(홈택스)와 지방세(위택스) 신고, 노란우산공제, 법령 원문을 공식 사이트에서 바로 확인하세요.
          </p>
        </div>

        <ul className={styles.grid} aria-label="공식 세무 사이트 목록">
          {links.map(link => (
            <li key={link.id}>
              <a
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.card}
                aria-label={`${link.name} - 새 탭에서 열기`}
              >
                <div className={styles.cardLeft}>
                  <div className={styles.iconWrap} aria-hidden="true">
                    <Icon id={link.iconId} size={20} />
                  </div>
                  <div className={styles.cardText}>
                    <div className={styles.cardNameRow}>
                      <span className={styles.cardName}>{link.name}</span>
                      <span className={styles.cardCategory}>{link.category}</span>
                    </div>
                    <span className={styles.cardDesc}>{link.description}</span>
                  </div>
                </div>
                <div className={styles.externalIcon} aria-hidden="true">
                  <Icon id="external-link" size={16} />
                </div>
              </a>
            </li>
          ))}
        </ul>

        {/* Single Consolidated Legal Disclaimer */}
        <div className={styles.disclaimer} role="note" aria-label="이용 안내 및 법적 면책 고지">
          <Icon id="alert-circle" size={18} className={styles.disclaimerIcon} />
          <div className={styles.disclaimerText}>
            <p className={styles.disclaimerTitle}>이용 전 확인 및 면책 고지</p>
            <p>
              본 서비스는 2026년 12월 기준 개정세법을 토대로 작성된{' '}
              <strong>일반 절세·세무 정보 제공용 가이드</strong>이며, 개별 세무 신고나 공인세무사의 자문을 대체하지 않습니다.
              세법 및 공제 요건은 매년 개정되거나 개인별 소득·업종 조건에 따라 달라질 수 있으므로, 실제 신고 전{' '}
              <strong>국세청 홈택스·위택스</strong> 또는 세무 전문가의 최종 확인을 거치시기 바랍니다.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
