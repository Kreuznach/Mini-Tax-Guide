import { useId, useState, type ReactNode } from 'react';
import Icon from '../Icon/Icon';
import styles from './Disclosure.module.css';

interface DisclosureProps {
  label: string;
  /** 같은 이름의 버튼이 여러 개일 때 화면낭독기에 어떤 항목인지 알려 주는 이름 */
  context?: string;
  children: ReactNode;
}

/** 누르면 자세한 내용이 펼쳐지는 버튼. 인쇄할 때는 접힌 내용도 모두 출력됩니다. */
export default function Disclosure({ label, context, children }: DisclosureProps) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <div className={styles.wrap}>
      <button
        type="button"
        className={styles.trigger}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={context ? `${context} ${label}` : undefined}
        onClick={() => setOpen(prev => !prev)}
      >
        <span>{label}</span>
        <Icon
          id="chevron-down"
          size={16}
          className={`${styles.chevron} ${open ? styles.chevronOpen : ''}`}
        />
      </button>
      <div id={panelId} className={styles.panel} hidden={!open}>
        {children}
      </div>
    </div>
  );
}
