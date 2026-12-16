import { useMemo, useState } from 'react';
import faqData from '../../data/faq.json';
import type { BusinessTypeId, FaqItem } from '../../types';
import Icon from '../Icon/Icon';
import styles from './FaqSection.module.css';

interface FaqSectionProps {
  selectedBusinessType: BusinessTypeId;
  activeProfileLabel: string;
}

const allFaqs = (faqData as { items: FaqItem[] }).items;

export default function FaqSection({
  selectedBusinessType,
  activeProfileLabel,
}: FaqSectionProps) {
  const [openId, setOpenId] = useState<string | null>(allFaqs[0]?.id ?? null);
  const [onlyMyType, setOnlyMyType] = useState(false);

  const visibleFaqs = useMemo(() => {
    if (!onlyMyType) return allFaqs;
    return allFaqs.filter(
      f => f.businessTypes.includes('all') || f.businessTypes.includes(selectedBusinessType)
    );
  }, [onlyMyType, selectedBusinessType]);

  const toggle = (id: string) => {
    setOpenId(prev => (prev === id ? null : id));
  };

  return (
    <section id="faq" className={styles.section} aria-labelledby="faq-title">
      <div className={styles.inner}>
        <div className={styles.headerRow}>
          <div className={styles.headerText}>
            <span className="section-eyebrow">2027 핵심 Q&amp;A</span>
            <h2 id="faq-title" className="section-title">
              자주 묻는 세무·절세 질문
            </h2>
            <p className="section-subtitle">
              2026~2027 개정세법과 실무에서 가장 자주 헷갈리는 기준을 정확하게 정리했습니다.
            </p>
          </div>

          <button
            type="button"
            className={`${styles.filterBtn} ${onlyMyType ? styles.filterBtnActive : ''}`}
            onClick={() => setOnlyMyType(prev => !prev)}
            aria-pressed={onlyMyType}
          >
            <Icon id="sliders" size={14} />
            <span>{onlyMyType ? `${activeProfileLabel} 관련만` : '전체 질문 보기'}</span>
          </button>
        </div>

        <dl className={styles.list}>
          {visibleFaqs.map(faq => {
            const isOpen = openId === faq.id;
            return (
              <div
                key={faq.id}
                className={`${styles.item} ${isOpen ? styles.itemOpen : ''}`}
              >
                <dt>
                  <button
                    type="button"
                    className={styles.question}
                    aria-expanded={isOpen}
                    aria-controls={`faq-answer-${faq.id}`}
                    onClick={() => toggle(faq.id)}
                  >
                    <span className={styles.qContent}>
                      <span className={styles.qTag}>{faq.tag}</span>
                      <span>{faq.question}</span>
                    </span>
                    <span
                      className={`${styles.chevron} ${isOpen ? styles.chevronOpen : ''}`}
                      aria-hidden="true"
                    >
                      <Icon id="chevron-down" size={18} />
                    </span>
                  </button>
                </dt>
                <dd
                  id={`faq-answer-${faq.id}`}
                  className={styles.answer}
                  hidden={!isOpen}
                >
                  <p>{faq.answer}</p>
                </dd>
              </div>
            );
          })}
        </dl>
      </div>
    </section>
  );
}
