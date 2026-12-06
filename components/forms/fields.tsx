"use client";

import { useState } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";

export const fieldClass = "min-w-0 w-full field-shell min-h-12 px-3 py-2.5 text-base md:text-sm";

type FieldProps = {
  label: React.ReactNode;
  registration: UseFormRegisterReturn;
  id: string;
  error?: string | null;
  hint?: string;
  className?: string;
};

function Note({ id, error, hint }: { id: string; error?: string | null; hint?: string }) {
  if (error) return <span id={id} className="text-xs leading-5 text-red-700">{error}</span>;
  return hint ? <span id={id} className="text-xs leading-5 text-graphite">{hint}</span> : null;
}

/** A labelled input. Its hint or error sits outside the label, so screen readers say it once. */
export function Field({
  label,
  registration,
  id,
  error,
  hint,
  className = "",
  ...input
}: FieldProps & Pick<React.InputHTMLAttributes<HTMLInputElement>, "type" | "min" | "max" | "maxLength" | "autoComplete" | "inputMode">) {
  return (
    <div className={`grid min-w-0 content-start gap-1.5 text-sm font-medium ${className}`}>
      <label className="grid min-w-0 gap-1.5">
        <span>{label}</span>
        <input {...input} className={fieldClass} aria-invalid={error ? true : undefined} aria-describedby={error || hint ? `${id}-note` : undefined} {...registration} />
      </label>
      <Note id={`${id}-note`} error={error} hint={hint} />
    </div>
  );
}

export function SelectField({ label, registration, id, error, hint, className = "", children }: FieldProps & { children: React.ReactNode }) {
  return (
    <div className={`grid min-w-0 content-start gap-1.5 text-sm font-medium ${className}`}>
      <label className="grid min-w-0 gap-1.5">
        <span>{label}</span>
        <select className={fieldClass} aria-invalid={error ? true : undefined} aria-describedby={error || hint ? `${id}-note` : undefined} {...registration}>
          {children}
        </select>
      </label>
      <Note id={`${id}-note`} error={error} hint={hint} />
    </div>
  );
}

/** A text box that stops at `maxLength` and shows how much room is left once half of it is used. */
export function TextAreaField({ label, registration, id, error, hint, className = "", maxLength, leftLabel }: FieldProps & { maxLength: number; leftLabel: (left: number) => string }) {
  const [length, setLength] = useState(0);
  return (
    <div className={`grid min-w-0 content-start gap-1.5 text-sm font-medium ${className}`}>
      <label className="grid min-w-0 gap-1.5">
        <span>{label}</span>
        <textarea
          className={`${fieldClass} min-h-28`}
          maxLength={maxLength}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? `${id}-note` : undefined}
          {...registration}
          onChange={(event) => {
            setLength(event.target.value.length);
            return registration.onChange(event);
          }}
        />
      </label>
      <Note id={`${id}-note`} error={error} hint={hint} />
      {length > maxLength / 2 ? <span className="text-xs tabular-nums text-graphite">{leftLabel(maxLength - length)}</span> : null}
    </div>
  );
}

export function CheckboxField({ label, registration, id, error, className = "" }: FieldProps) {
  return (
    <div className={className}>
      <label className="flex min-h-11 cursor-pointer items-start gap-3 py-2.5 text-sm leading-6">
        <input type="checkbox" className="check-box mt-0.5" aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-note` : undefined} {...registration} />
        <span>{label}</span>
      </label>
      {error ? <p id={`${id}-note`} className="-mt-1.5 pl-8 text-xs leading-5 text-red-700">{error}</p> : null}
    </div>
  );
}

/** Optional questions folded away: one line until the customer wants them. */
export function FoldedFields({ summary, children }: { summary: string; children: React.ReactNode }) {
  return (
    <details className="product-detail border-t border-[var(--border)]">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium">
        {summary}
        <span aria-hidden="true" className="detail-icon text-toile" />
      </summary>
      <div className="grid gap-4 pb-5 pt-2 md:grid-cols-2">{children}</div>
    </details>
  );
}
