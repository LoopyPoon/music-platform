import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './Section.module.css';

interface SectionProps {
  title: string;
  children: ReactNode;
  showAll?: boolean;
  href?: string;
}

const Section = ({ title, children, showAll = false, href }: SectionProps) => {
  const navigate = useNavigate();

  return (
    <section className={styles.section}>
      <div className={styles.header}>
        <h2 className={styles.title}>{title}</h2>
        {showAll && href && (
          <button 
            className={styles.showAll}
            onClick={() => navigate(href)}
          >
            Показать все
          </button>
        )}
      </div>
      <div className={styles.content}>
        {children}
      </div>
    </section>
  );
};

export default Section;
