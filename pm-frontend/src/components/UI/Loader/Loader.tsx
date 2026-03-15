import styles from './Loader.module.css';

interface LoaderProps {
  size?: 'sm' | 'md' | 'lg';
  color?: 'primary' | 'white';
}

const Loader = ({ size = 'md', color = 'primary' }: LoaderProps) => {
  return (
    <div className={`${styles.loader} ${styles[size]} ${styles[color]}`}>
      <div className={styles.dot}></div>
      <div className={styles.dot}></div>
      <div className={styles.dot}></div>
    </div>
  );
};

export default Loader;
