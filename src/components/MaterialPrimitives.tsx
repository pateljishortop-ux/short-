import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { HapticPattern, triggerHaptic } from '../hooks/useHapticFeedback';

interface RippleItem {
  id: number;
  x: number;
  y: number;
  size: number;
}

export interface RippleButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  haptic?: HapticPattern | false;
}

export function RippleButton({
  children,
  className = '',
  onPointerDown,
  disabled,
  haptic = 'tap',
  ...rest
}: RippleButtonProps) {
  const [ripples, setRipples] = useState<RippleItem[]>([]);

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!disabled) {
      if (haptic !== false) {
        triggerHaptic(haptic);
      }
      const rect = e.currentTarget.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 2.2;
      const x = e.clientX ? e.clientX - rect.left : rect.width / 2;
      const y = e.clientY ? e.clientY - rect.top : rect.height / 2;
      const id = Date.now() + Math.random();
      setRipples((prev) => [...prev.slice(-3), { id, x, y, size }]);
      window.setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 550);
    }
    onPointerDown?.(e);
  };

  return (
    <button
      {...rest}
      disabled={disabled}
      onPointerDown={handlePointerDown}
      className={`relative overflow-hidden transition-transform duration-100 active:scale-[0.97] disabled:active:scale-100 ${className}`}
    >
      {ripples.map((r) => (
        <span
          key={r.id}
          className="m3-ripple-circle"
          style={{
            left: r.x,
            top: r.y,
            width: r.size,
            height: r.size,
          }}
        />
      ))}
      {children}
    </button>
  );
}

export interface MaterialSwitchProps {
  checked: boolean;
  disabled?: boolean;
  onChange: () => void;
  label: string;
  description?: string;
  accent?: string;
}

export function MaterialSwitch({
  checked,
  disabled,
  onChange,
  label,
  description,
  accent = '#ffd166',
}: MaterialSwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => {
        triggerHaptic('tap');
        onChange();
      }}
      className="flex min-h-[54px] w-full cursor-pointer items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#22283a] px-4 py-2.5 text-left transition-colors hover:bg-[#283045] active:scale-[0.99] focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#ffd166] disabled:cursor-not-allowed disabled:opacity-45"
    >
      <div className="min-w-0 flex-1">
        <div className="text-[14px] font-medium text-[#eef1ff]">{label}</div>
        {description && (
          <div className="mt-0.5 text-[12px] text-[#aeb6d6]">{description}</div>
        )}
      </div>

      <span
        aria-hidden="true"
        className="relative inline-flex h-8 w-[52px] shrink-0 items-center rounded-full border-2 transition-colors duration-200"
        style={{
          backgroundColor: checked ? accent : '#2c3348',
          borderColor: checked ? accent : '#8e95b2',
        }}
      >
        <span
          className="grid h-6 w-6 place-items-center rounded-full shadow-sm transition-transform duration-200"
          style={{
            transform: checked ? 'translateX(22px) scale(1)' : 'translateX(2px) scale(0.75)',
            backgroundColor: checked ? '#1a1630' : '#aeb6d6',
          }}
        >
          {checked && <Check className="h-3.5 w-3.5" style={{ color: accent }} strokeWidth={3} />}
        </span>
      </span>
    </button>
  );
}

export interface MaterialCheckboxProps {
  checked: boolean;
  disabled?: boolean;
  onChange: () => void;
  label: string;
  description?: string;
  accent?: string;
}

export function MaterialCheckbox({
  checked,
  disabled,
  onChange,
  label,
  description,
  accent = '#ffd166',
}: MaterialCheckboxProps) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => {
        triggerHaptic('tap');
        onChange();
      }}
      className="flex min-h-[48px] w-full cursor-pointer items-center gap-3.5 rounded-2xl border border-white/10 bg-[#22283a] px-3.5 py-2.5 text-left transition-colors hover:bg-[#283045] active:scale-[0.99] focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#ffd166] disabled:cursor-not-allowed disabled:opacity-45"
    >
      <span
        aria-hidden="true"
        className="grid h-5 w-5 shrink-0 place-items-center rounded-[5px] border-2 transition-colors"
        style={{
          backgroundColor: checked ? accent : 'transparent',
          borderColor: checked ? accent : '#8e95b2',
        }}
      >
        {checked && <Check className="h-3.5 w-3.5 text-[#1a1630]" strokeWidth={3.2} />}
      </span>
      <div className="min-w-0 flex-1">
        <div className="text-[14px] font-medium text-[#eef1ff]">{label}</div>
        {description && (
          <div className="mt-0.5 text-[11px] text-[#aeb6d6]">{description}</div>
        )}
      </div>
    </button>
  );
}

export interface MaterialSliderProps {
  label: string;
  valueLabel: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (val: number) => void;
  accent?: string;
}

export function MaterialSlider({
  label,
  valueLabel,
  value,
  min,
  max,
  step,
  onChange,
  accent = '#ffd166',
}: MaterialSliderProps) {
  const pct = Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));

  return (
    <div className="rounded-2xl border border-white/10 bg-[#22283a] px-4 py-3">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="text-[14px] font-medium text-[#eef1ff]">{label}</span>
        <span
          className="rounded-lg px-2 py-0.5 text-[12px] font-bold tabular-nums"
          style={{ backgroundColor: `${accent}26`, color: accent }}
        >
          {valueLabel}
        </span>
      </div>
      <input
        type="range"
        aria-label={label}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => {
          triggerHaptic('tap');
          onChange(parseFloat(e.target.value));
        }}
        className="h-2 w-full cursor-pointer appearance-none rounded-full outline-none"
        style={{
          accentColor: accent,
          background: `linear-gradient(to right, ${accent} 0%, ${accent} ${pct}%, rgba(255,255,255,0.14) ${pct}%, rgba(255,255,255,0.14) 100%)`,
        }}
      />
    </div>
  );
}

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

export function MaterialSegmentedButtons<T extends string>({
  options,
  value,
  onChange,
  accent = '#ffd166',
  ariaLabel,
}: {
  options: Array<SegmentedOption<T>>;
  value: T;
  onChange: (val: T) => void;
  accent?: string;
  ariaLabel: string;
}) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="flex overflow-hidden rounded-full border border-white/15 bg-[#181d2c]"
    >
      {options.map((opt, idx) => {
        const selected = opt.value === value;
        return (
          <RippleButton
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={`flex min-h-[38px] flex-1 cursor-pointer items-center justify-center gap-1.5 px-3 text-[12px] font-bold transition-colors ${
              idx > 0 ? 'border-l border-white/15' : ''
            }`}
            style={{
              backgroundColor: selected ? accent : 'transparent',
              color: selected ? '#1a1630' : '#eef1ff',
            }}
          >
            {selected && <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={3} />}
            <span className="truncate">{opt.label}</span>
          </RippleButton>
        );
      })}
    </div>
  );
}

export function MaterialRadioGroup<T extends string>({
  options,
  value,
  onChange,
  accent = '#ffd166',
  ariaLabel,
}: {
  options: Array<SegmentedOption<T>>;
  value: T;
  onChange: (val: T) => void;
  accent?: string;
  ariaLabel: string;
}) {
  return (
    <div role="radiogroup" aria-label={ariaLabel} className="grid grid-cols-3 gap-2">
      {options.map((opt) => {
        const selected = opt.value === value;
        return (
          <RippleButton
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(opt.value)}
            className="flex min-h-[42px] cursor-pointer items-center justify-center gap-2 rounded-xl border px-2.5 text-[12px] font-bold transition-colors"
            style={{
              backgroundColor: selected ? `${accent}22` : '#181d2c',
              borderColor: selected ? accent : 'rgba(255,255,255,0.12)',
              color: selected ? accent : '#eef1ff',
            }}
          >
            <span
              className="grid h-4 w-4 shrink-0 place-items-center rounded-full border-2"
              style={{ borderColor: selected ? accent : '#8e95b2' }}
              aria-hidden="true"
            >
              {selected && (
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: accent }} />
              )}
            </span>
            <span className="truncate">{opt.label}</span>
          </RippleButton>
        );
      })}
    </div>
  );
}
