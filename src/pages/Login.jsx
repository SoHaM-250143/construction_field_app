import { useState, useEffect } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import FormField, { Input } from '../components/FormField';
import Button from '../components/Button';
import { validators, validateForm } from '../utils';
import styles from './Login.module.css';

const schema = {
  email: validators.email,
  password: validators.password,
};

export default function Login() {
  const { user, login, loading } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [touched, setTouched] = useState({});

  useEffect(() => {
    if (Object.keys(touched).length > 0) {
      const errs = validateForm(values, schema);
      setErrors(errs);
    }
  }, [values, touched]);

  if (user) return <Navigate to="/projects" replace />;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues(v => ({ ...v, [name]: value }));
    setAuthError('');
  };

  const handleBlur = (e) => {
    setTouched(t => ({ ...t, [e.target.name]: true }));
  };

  const handleSubmit = async () => {
    setTouched({ email: true, password: true });
    const errs = validateForm(values, schema);
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const result = await login(values.email, values.password);
    if (result.success) {
      navigate('/projects', { replace: true });
    } else {
      setAuthError(result.error);
    }
  };

  return (
    <div className={styles.page}>
      {/* Background pattern */}
      <div className={styles.bg} aria-hidden="true">
        <div className={styles.bgGrid} />
        <div className={styles.bgGlow} />
      </div>

      {/* Theme toggle */}
      <button
        className={styles.themeToggle}
        onClick={toggleTheme}
        aria-label="Toggle theme"
      >
        {theme === 'dark' ? '☀️' : '🌙'}
      </button>

      <div className={styles.container}>
        {/* Brand */}
        <div className={styles.brand}>
          <span className={styles.brandIcon}>⬡</span>
          <div>
            <h1 className={styles.brandName}>
              Field<span>Force</span>
            </h1>
            <p className={styles.brandTagline}>Construction Field Management</p>
          </div>
        </div>

        {/* Card */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h2 className={styles.cardTitle}>Sign In</h2>
            <p className={styles.cardSubtitle}>Access your field dashboard</p>
          </div>

          {/* Auth error */}
          {authError && (
            <div className={styles.authError} role="alert">
              <span className={styles.authErrorIcon}>⚠</span>
              <span>{authError}</span>
            </div>
          )}

          {/* Form */}
          <div className={styles.form}>
            <FormField label="Email Address" htmlFor="email" error={errors.email} required>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="test@test.com"
                value={values.email}
                onChange={handleChange}
                onBlur={handleBlur}
                error={errors.email}
                autoComplete="email"
                autoFocus
              />
            </FormField>

            <FormField label="Password" htmlFor="password" error={errors.password} required>
              <div className={styles.passWrapper}>
                <Input
                  id="password"
                  name="password"
                  type={showPass ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={values.password}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={errors.password}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className={styles.passToggle}
                  onClick={() => setShowPass(s => !s)}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                  tabIndex={-1}
                >
                  {showPass ? '🙈' : '👁'}
                </button>
              </div>
            </FormField>

            <Button
              type="button"
              variant="primary"
              size="lg"
              fullWidth
              loading={loading}
              onClick={handleSubmit}
            >
              Sign In to Dashboard
            </Button>
          </div>

          {/* Hint */}
          <div className={styles.hint}>
            <p>Demo credentials:</p>
            <code>test@test.com / 123456</code>
          </div>

          {/* Register link */}
          <p className={styles.switchLink}>
            Don't have an account?{' '}
            <span
              className={styles.switchAnchor}
              role="link"
              tabIndex={0}
              onClick={() => navigate('/register')}
              onKeyDown={e => e.key === 'Enter' && navigate('/register')}
            >
              Create one free
            </span>
          </p>
        </div>

        {/* Footer */}
        <p className={styles.footer}>
          FieldForce v1.0 · Construction Field Management System
        </p>
      </div>
    </div>
  );
}
