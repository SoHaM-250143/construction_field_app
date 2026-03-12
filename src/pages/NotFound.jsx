import { Link } from 'react-router-dom';
import styles from './NotFound.module.css';

export default function NotFound() {
  return (
    <div className={styles.page + ' page-enter'}>
      <div className={styles.code}>404</div>
      <h1 className={styles.title}>Page Not Found</h1>
      <p className={styles.msg}>The page you're looking for doesn't exist or has been moved.</p>
      <Link to="/projects" className={styles.btn}>← Back to Projects</Link>
    </div>
  );
}
