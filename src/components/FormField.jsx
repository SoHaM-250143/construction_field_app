import styles from './FormField.module.css';

export default function FormField({
  label,
  error,
  required,
  hint,
  children,
  htmlFor,
}) {
  return (
    <div className={`${styles.field} ${error ? styles.hasError : ''}`}>
      {label && (
        <label className={styles.label} htmlFor={htmlFor}>
          {label}
          {required && <span className={styles.required} aria-hidden="true">*</span>}
        </label>
      )}
      {children}
      {hint && !error && <p className={styles.hint}>{hint}</p>}
      {error && (
        <p className={styles.error} role="alert">
          <span aria-hidden="true">⚠ </span>{error}
        </p>
      )}
    </div>
  );
}

export function Input({
  id,
  type = 'text',
  error,
  className = '',
  ...props
}) {
  return (
    <input
      id={id}
      type={type}
      className={`${styles.input} ${error ? styles.inputError : ''} ${className}`}
      aria-invalid={!!error}
      aria-describedby={error ? `${id}-error` : undefined}
      {...props}
    />
  );
}

export function Select({ id, error, children, className = '', ...props }) {
  return (
    <select
      id={id}
      className={`${styles.select} ${error ? styles.inputError : ''} ${className}`}
      aria-invalid={!!error}
      {...props}
    >
      {children}
    </select>
  );
}

export function Textarea({ id, error, className = '', ...props }) {
  return (
    <textarea
      id={id}
      className={`${styles.textarea} ${error ? styles.inputError : ''} ${className}`}
      aria-invalid={!!error}
      {...props}
    />
  );
}
