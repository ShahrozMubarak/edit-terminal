import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangleIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  CloseIcon,
} from '../Icons';

/** Clamp and snap a scrubber numeric value cleanly without floating-point noise. */
export function clampScrubberValue(
  value: number,
  min: number,
  max: number,
  step = 1
): number {
  const safeStep = step > 0 && Number.isFinite(step) ? step : 1;
  const fallback = Number.isFinite(value) ? value : min;
  const clamped = Math.min(max, Math.max(min, fallback));
  const decimals = (safeStep.toString().split('.')[1] ?? '').length;
  const snapped = Math.round((clamped - min) / safeStep) * safeStep + min;
  return Number(Math.min(max, Math.max(min, snapped)).toFixed(decimals));
}

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'ink' | 'accent' | 'ghost' | 'danger';
  size?: 'sm' | 'md';
  pill?: boolean;
  iconOnly?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'default',
  size = 'md',
  pill = false,
  iconOnly = false,
  className = '',
  type = 'button',
  ...rest
}) => {
  const classes = [
    'gs-btn',
    variant !== 'default' ? `gs-btn-${variant}` : '',
    size === 'sm' ? 'gs-btn-sm' : '',
    pill ? 'gs-btn-pill' : '',
    iconOnly ? 'gs-btn-icon' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');
  return <button type={type} className={classes} {...rest} />;
};

export interface NumericScrubberProps {
  label: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  suffix?: string;
  disabled?: boolean;
  onChange: (next: number) => void;
}

export const NumericScrubber: React.FC<NumericScrubberProps> = ({
  label,
  value,
  min = 0,
  max = 1000,
  step = 1,
  suffix = '',
  disabled = false,
  onChange,
}) => {
  const [draft, setDraft] = useState(String(value));
  const dragRef = useRef<{ startX: number; startVal: number } | null>(null);

  useEffect(() => {
    setDraft(String(value));
  }, [value]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || e.target instanceof HTMLInputElement) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { startX: e.clientX, startVal: value };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current || disabled) return;
    const dx = e.clientX - dragRef.current.startX;
    const next = clampScrubberValue(dragRef.current.startVal + dx * (step * 0.25), min, max, step);
    onChange(next);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragRef.current) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // ignore if pointer was not captured
      }
      dragRef.current = null;
    }
  };

  return (
    <div
      className="gs-scrubber"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      title={`${label} — drag horizontally or type a value`}
    >
      <span className="gs-label" style={{ margin: 0, cursor: 'ew-resize' }}>
        {label}
      </span>
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
        <input
          type="number"
          aria-label={label}
          className="gs-scrubber-input"
          min={min}
          max={max}
          step={step}
          disabled={disabled}
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            const parsed = Number(e.target.value);
            if (Number.isFinite(parsed)) {
              onChange(clampScrubberValue(parsed, min, max, step));
            }
          }}
        />
        {suffix ? (
          <span className="gs-mono" style={{ color: 'var(--muted)' }}>
            {suffix}
          </span>
        ) : null}
      </div>
    </div>
  );
};

export interface SliderControlProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  valueLabel?: string;
  onChange: (next: number) => void;
}

export const SliderControl: React.FC<SliderControlProps> = ({
  label,
  value,
  min,
  max,
  step = 1,
  valueLabel,
  onChange,
}) => (
  <div>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
      <label className="gs-label" style={{ margin: 0 }}>
        {label}
      </label>
      <span className="gs-mono" style={{ color: 'var(--muted)' }}>
        {valueLabel ?? value}
      </span>
    </div>
    <input
      type="range"
      aria-label={label}
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      style={{ width: '100%', accentColor: 'var(--accent)' }}
    />
  </div>
);

export const ColorPickerControl: React.FC<{
  label: string;
  value: string;
  onChange: (nextHex: string) => void;
}> = ({ label, value, onChange }) => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
    <span className="gs-label" style={{ margin: 0 }}>
      {label}
    </span>
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
      <input
        type="color"
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{
          width: 26,
          height: 24,
          padding: 0,
          border: '1px solid var(--border)',
          borderRadius: 6,
          background: 'transparent',
          cursor: 'pointer',
        }}
      />
      <span className="gs-mono" style={{ color: 'var(--muted)' }}>
        {value.toUpperCase()}
      </span>
    </div>
  </div>
);

export const PropertyGroup: React.FC<{
  title: string;
  badge?: React.ReactNode;
  defaultOpen?: boolean;
  children: React.ReactNode;
}> = ({ title, badge, defaultOpen = true, children }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className="gs-prop-group">
      <button
        type="button"
        className="gs-prop-head"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          {open ? <ChevronDownIcon size={13} /> : <ChevronRightIcon size={13} />}
          <span>{title}</span>
        </span>
        {badge ?? null}
      </button>
      {open ? <div className="gs-prop-body">{children}</div> : null}
    </section>
  );
};

export function SegmentedTabs<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: Array<{ value: T; label: string }>;
  onChange: (next: T) => void;
}) {
  return (
    <div className="gs-segmented" role="tablist">
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          role="tab"
          aria-selected={value === opt.value}
          className={`gs-segmented-btn ${value === opt.value ? 'active' : ''}`}
          onClick={() => onChange(opt.value)}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

export const ProgressBar: React.FC<{ value: number; max?: number; label?: string }> = ({
  value,
  max = 100,
  label,
}) => {
  const pct = Math.max(0, Math.min(100, (value / Math.max(1, max)) * 100));
  return (
    <div
      className="gs-progress-track"
      role="progressbar"
      aria-label={label ?? 'Progress'}
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div className="gs-progress-fill" style={{ width: `${pct}%` }} />
    </div>
  );
};

export const ToastBanner: React.FC<{
  tone: 'ok' | 'warn' | 'error';
  message: React.ReactNode;
  action?: React.ReactNode;
  onClose?: () => void;
}> = ({ tone, message, action, onClose }) => {
  const cls =
    tone === 'ok' ? 'gs-banner-ok' : tone === 'warn' ? 'gs-banner-warn' : 'gs-banner-error';
  return (
    <div className={cls} role={tone === 'error' ? 'alert' : 'status'}>
      <span>{message}</span>
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
        {action}
        {onClose ? (
          <Button variant="ghost" iconOnly onClick={onClose} title="Dismiss">
            <CloseIcon size={14} />
          </Button>
        ) : null}
      </div>
    </div>
  );
};

export const EmptyState: React.FC<{ title: string; hint?: string; action?: React.ReactNode }> = ({
  title,
  hint,
  action,
}) => (
  <div className="gs-empty">
    <div style={{ fontWeight: 650, color: 'var(--ink)' }}>{title}</div>
    {hint ? <div>{hint}</div> : null}
    {action}
  </div>
);

export const LoadingState: React.FC<{ message?: string }> = ({ message = 'Loading workspace…' }) => (
  <div className="gs-card" style={{ color: 'var(--muted)', padding: '16px 20px' }}>
    {message}
  </div>
);

export const ErrorState: React.FC<{
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
  onDismiss?: () => void;
}> = ({ message, onRetry, retryLabel = 'Retry', onDismiss }) => (
  <div className="gs-banner-error" role="alert">
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
      <AlertTriangleIcon size={15} />
      <span>{message}</span>
    </span>
    <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
      {onRetry ? <Button onClick={onRetry}>{retryLabel}</Button> : null}
      {onDismiss ? (
        <Button variant="ghost" iconOnly onClick={onDismiss} title="Dismiss">
          <CloseIcon size={14} />
        </Button>
      ) : null}
    </div>
  </div>
);
