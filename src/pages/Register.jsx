import { useState } from 'react';
import { useNavigate, Navigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import FormField, { Input, Select } from '../components/FormField';
import Button from '../components/Button';
import { validators, validateForm } from '../utils';
import { ROLE_OPTIONS } from '../constants';
import styles from './Register.module.css';

function buildSchema(password) {
  return {
    fullName: validators.fullName,
    email: validators.email,
    role: validators.required,
    password: validators.password,
    confirmPassword: validators.confirmPassword(password),
  };
}

const STEPS = ['Account', 'Profile', 'Confirm'];

export default function Register() {
  const { user, register, loading } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { success: toastSuccess } = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState(0); // 0, 1, 2
  const [values, setValues] = useState({
    fullName: '',
    email: '',
    phone: '',
    role: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [authError, setAuthError] = useState('');

  if (user) return <Navigate to="/projects" replace />;

  const schema = buildSchema(values.password);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues(v => ({ ...v, [name]: value }));
    setAuthError('');
    if (touched[name]) {
      const freshSchema = buildSchema(name === 'password' ? value : values.password);
      const err = freshSchema[name]?.(value);
      setErrors(prev => ({ ...prev, [name]: err || undefined }));
      // Re-validate confirmPassword if password changes
      if (name === 'password' && touched.confirmPassword) {
        const confirmErr = validators.confirmPassword(value)(values.confirmPassword);
        setErrors(prev => ({ ...prev, confirmPassword: confirmErr || undefined }));
      }
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched(t => ({ ...t, [name]: true }));
    const freshSchema = buildSchema(values.password);
    const err = freshSchema[name]?.(value);
    setErrors(prev => ({ ...prev, [name]: err || undefined }));
  };

  // Fields per step
  const STEP_FIELDS = [
    ['email', 'password', 'confirmPassword'],
    ['fullName', 'role', 'phone'],
    [], // review step — no new fields
  ];

  const validateStep = (stepIndex) => {
    const fields = STEP_FIELDS[stepIndex];
    const stepSchema = Object.fromEntries(
      fields.filter(f => schema[f]).map(f => [f, schema[f]])
    );
    const errs = validateForm(values, stepSchema);
    const newTouched = fields.reduce((a, f) => ({ ...a, [f]: true }), {});
    setTouched(t => ({ ...t, ...newTouched }));
    setErrors(prev => ({ ...prev, ...errs }));
    return Object.keys(errs).length === 0;
  };

  const handleNext = () => {
    if (validateStep(step)) setStep(s => s + 1);
  };

  const handleBack = () => {
    setStep(s => s - 1);
    setAuthError('');
  };

  const handleSubmit = async () => {
    const result = await register(values);
    if (result.success) {
      toastSuccess('Welcome to FieldForce!', `Account created for ${values.fullName}.`);
      navigate('/projects', { replace: true });
    } else {
      setAuthError(result.error);
      setStep(0); // send back to email step on duplicate
    }
  };

  const selectedRole = ROLE_OPTIONS.find(r => r.value === values.role);

  return (
    <div className={styles.page}>
      <div className={styles.bg} aria-hidden="true">
        <div className={styles.bgGrid} />
        <div className={styles.bgGlow} />
      </div>

      <button className={styles.themeToggle} onClick={toggleTheme} aria-label="Toggle theme">
        {theme === 'dark' ? '☀️' : '🌙'}
      </button>

      <div className={styles.container}>
        {/* Brand */}
        <div className={styles.brand}>
          <span className={styles.brandIcon}>⬡</span>
          <div>
            <h1 className={styles.brandName}>Field<span>Force</span></h1>
            <p className={styles.brandTagline}>Construction Field Management</p>
          </div>
        </div>

        {/* Card */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h2 className={styles.cardTitle}>Create Account</h2>
            <p className={styles.cardSubtitle}>Join your team on FieldForce</p>
          </div>

          {/* Stepper */}
          <div className={styles.stepper} role="list" aria-label="Registration steps">
            {STEPS.map((label, i) => (
              <div
                key={label}
                className={`${styles.step} ${i < step ? styles.stepDone : ''} ${i === step ? styles.stepActive : ''}`}
                role="listitem"
                aria-current={i === step ? 'step' : undefined}
              >
                <div className={styles.stepBubble}>
                  {i < step ? '✓' : i + 1}
                </div>
                <span className={styles.stepLabel}>{label}</span>
                {i < STEPS.length - 1 && <div className={styles.stepLine} />}
              </div>
            ))}
          </div>

          {/* Auth-level error */}
          {authError && (
            <div className={styles.authError} role="alert">
              <span>⚠</span>
              <span>{authError}</span>
            </div>
          )}

          {/* Step 0 — Account credentials */}
          {step === 0 && (
            <div className={styles.form} key="step0">
              <FormField label="Email Address" htmlFor="email" error={errors.email} required>
                <Input
                  id="email" name="email" type="email"
                  placeholder="you@example.com"
                  value={values.email}
                  onChange={handleChange} onBlur={handleBlur}
                  error={errors.email} autoComplete="email" autoFocus
                />
              </FormField>

              <FormField label="Password" htmlFor="password" error={errors.password} required
                hint="Minimum 6 characters">
                <div className={styles.passWrapper}>
                  <Input
                    id="password" name="password"
                    type={showPass ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={values.password}
                    onChange={handleChange} onBlur={handleBlur}
                    error={errors.password} autoComplete="new-password"
                  />
                  <button type="button" className={styles.passToggle}
                    onClick={() => setShowPass(s => !s)}
                    aria-label={showPass ? 'Hide' : 'Show'} tabIndex={-1}>
                    {showPass ? '🙈' : '👁'}
                  </button>
                </div>
              </FormField>

              <FormField label="Confirm Password" htmlFor="confirmPassword"
                error={errors.confirmPassword} required>
                <div className={styles.passWrapper}>
                  <Input
                    id="confirmPassword" name="confirmPassword"
                    type={showConfirm ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={values.confirmPassword}
                    onChange={handleChange} onBlur={handleBlur}
                    error={errors.confirmPassword} autoComplete="new-password"
                  />
                  <button type="button" className={styles.passToggle}
                    onClick={() => setShowConfirm(s => !s)}
                    aria-label={showConfirm ? 'Hide' : 'Show'} tabIndex={-1}>
                    {showConfirm ? '🙈' : '👁'}
                  </button>
                </div>
              </FormField>

              <Button variant="primary" size="lg" fullWidth onClick={handleNext}>
                Continue →
              </Button>
            </div>
          )}

          {/* Step 1 — Profile */}
          {step === 1 && (
            <div className={styles.form} key="step1">
              <FormField label="Full Name" htmlFor="fullName" error={errors.fullName} required>
                <Input
                  id="fullName" name="fullName" type="text"
                  placeholder="e.g. Rajesh Kumar"
                  value={values.fullName}
                  onChange={handleChange} onBlur={handleBlur}
                  error={errors.fullName} autoFocus
                />
              </FormField>

              <FormField label="Role / Designation" htmlFor="role" error={errors.role} required>
                <Select
                  id="role" name="role"
                  value={values.role}
                  onChange={handleChange} onBlur={handleBlur}
                  error={errors.role}
                >
                  <option value="">— Select your role —</option>
                  {ROLE_OPTIONS.map(r => (
                    <option key={r.value} value={r.value}>{r.label}</option>
                  ))}
                </Select>
              </FormField>

              <FormField label="Phone Number" htmlFor="phone" error={errors.phone}
                hint="Optional — for site emergency contact">
                <Input
                  id="phone" name="phone" type="tel"
                  placeholder="+91 98765 43210"
                  value={values.phone}
                  onChange={handleChange} onBlur={handleBlur}
                  error={errors.phone}
                />
              </FormField>

              <div className={styles.stepActions}>
                <Button variant="ghost" size="lg" onClick={handleBack}>← Back</Button>
                <Button variant="primary" size="lg" onClick={handleNext}>Review →</Button>
              </div>
            </div>
          )}

          {/* Step 2 — Review & confirm */}
          {step === 2 && (
            <div className={styles.form} key="step2">
              <div className={styles.reviewCard}>
                <div className={styles.reviewAvatar}>
                  {values.fullName.charAt(0).toUpperCase() || '?'}
                </div>
                <div className={styles.reviewRows}>
                  <ReviewRow label="Name" value={values.fullName} />
                  <ReviewRow label="Email" value={values.email} />
                  <ReviewRow label="Role" value={selectedRole?.label || values.role} />
                  {values.phone && <ReviewRow label="Phone" value={values.phone} />}
                  <ReviewRow label="Password" value={'•'.repeat(Math.min(values.password.length, 10))} />
                </div>
              </div>

              <p className={styles.reviewNote}>
                These details will be used to log in. You can update them later from your profile.
              </p>

              <div className={styles.stepActions}>
                <Button variant="ghost" size="lg" onClick={handleBack}>← Back</Button>
                <Button variant="primary" size="lg" loading={loading} onClick={handleSubmit}
                  icon={<span>✓</span>}>
                  Create Account
                </Button>
              </div>
            </div>
          )}

          {/* Sign in link */}
          <p className={styles.switchLink}>
            Already have an account?{' '}
            <Link to="/login" className={styles.switchAnchor}>Sign in</Link>
          </p>
        </div>

        <p className={styles.footer}>FieldForce v1.0 · Construction Field Management System</p>
      </div>
    </div>
  );
}

function ReviewRow({ label, value }) {
  return (
    <div className={styles.reviewRow}>
      <span className={styles.reviewLabel}>{label}</span>
      <span className={styles.reviewValue}>{value}</span>
    </div>
  );
}
