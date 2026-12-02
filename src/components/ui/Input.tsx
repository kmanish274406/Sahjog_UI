import clsx from 'clsx'
import { Eye, EyeOff } from 'lucide-react'
import { useId, useState } from 'react'
import type { ChangeEventHandler, InputHTMLAttributes, Ref } from 'react'
import styles from './Field.module.css'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
  /** Helper text shown under the field while it has no error. */
  hint?: string
  ref?: Ref<HTMLInputElement>
}

/**
 * `required` only marks the label (and sets aria-required): the form's own schema validates, so the
 * browser's native validation bubbles never appear on top of the inline messages.
 */
export function Input({
  label,
  error,
  hint,
  id,
  className,
  required,
  type,
  onChange,
  ref,
  ...rest
}: InputProps) {
  const generatedId = useId()
  const [visible, setVisible] = useState(false)
  const isPassword = type === 'password'
  const inputId = id ?? generatedId
  const errorId = `${inputId}-error`
  const hintId = `${inputId}-hint`
  const handleChange: ChangeEventHandler<HTMLInputElement> = (event) => {
    if (type === 'email') {
      const input = event.currentTarget
      const start = input.selectionStart
      const end = input.selectionEnd
      const normalized = input.value.toLowerCase()
      if (normalized !== input.value) {
        input.value = normalized
        if (start !== null && end !== null) input.setSelectionRange(start, end)
      }
    }
    onChange?.(event)
  }

  return (
    <div className={clsx(styles.field, className)}>
      <label htmlFor={inputId} className={clsx(styles.label, required && styles.required)}>
        {label}
      </label>
      <div className={isPassword ? styles.passwordWrap : undefined}>
        <input
          id={inputId}
          ref={ref}
          className={clsx(styles.control, error && styles.invalid)}
          aria-invalid={error ? true : undefined}
          aria-required={required || undefined}
          aria-describedby={error ? errorId : hint ? hintId : undefined}
          {...rest}
          onChange={handleChange}
          autoCapitalize={type === 'email' ? 'none' : undefined}
          autoCorrect={type === 'email' ? 'off' : undefined}
          spellCheck={type === 'email' ? false : undefined}
          type={isPassword && visible ? 'text' : type}
        />
        {isPassword && (
          <button
            type="button"
            className={styles.reveal}
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? 'Hide password' : 'Show password'}
            aria-pressed={visible}
          >
            {visible ? (
              <EyeOff size={18} aria-hidden="true" />
            ) : (
              <Eye size={18} aria-hidden="true" />
            )}
          </button>
        )}
      </div>
      {hint && !error && (
        <span id={hintId} className={styles.hint}>
          {hint}
        </span>
      )}
      {error && (
        <span id={errorId} role="alert" className={styles.error}>
          {error}
        </span>
      )}
    </div>
  )
}
