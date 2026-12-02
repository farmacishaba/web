"use client";

import { useId, type ComponentProps, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import type { FormState } from "@/lib/validation";

type InputProps = ComponentProps<"input"> & { label: string; error?: string; hint?: string };

export function Input({ label, error, hint, className = "", ...props }: InputProps) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">
        {label}
        {props.required && <span className="text-red-700" aria-hidden> *</span>}
      </label>
      <input
        id={id}
        className="field"
        aria-invalid={!!error}
        aria-describedby={error || hint ? `${id}-note` : undefined}
        {...props}
      />
      <Note id={`${id}-note`} error={error} hint={hint} />
    </div>
  );
}

type TextareaProps = ComponentProps<"textarea"> & { label: string; error?: string; hint?: string };

export function Textarea({ label, error, hint, className = "", ...props }: TextareaProps) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">
        {label}
        {props.required && <span className="text-red-700" aria-hidden> *</span>}
      </label>
      <textarea
        id={id}
        rows={4}
        className="field"
        aria-invalid={!!error}
        aria-describedby={error || hint ? `${id}-note` : undefined}
        {...props}
      />
      <Note id={`${id}-note`} error={error} hint={hint} />
    </div>
  );
}

function Note({ id, error, hint }: { id: string; error?: string; hint?: string }) {
  if (!error && !hint) return null;
  return (
    <p id={id} className={`mt-1 text-xs ${error ? "text-red-700" : "text-muted"}`}>
      {error ?? hint}
    </p>
  );
}

export function Submit({
  children,
  className = "",
  pending,
}: {
  children: ReactNode;
  className?: string;
  pending?: boolean;
}) {
  const status = useFormStatus();
  const busy = pending ?? status.pending;
  return (
    <button type="submit" disabled={busy} className={`btn btn-primary ${className}`}>
      {busy ? "Prisni…" : children}
    </button>
  );
}

export function Message({ state }: { state: FormState }) {
  if (!state.message) return null;
  return (
    <p
      role={state.ok ? "status" : "alert"}
      className={`rounded-xl px-4 py-3 text-sm ${
        state.ok ? "bg-secondary-light text-accent" : "bg-red-50 text-red-800"
      }`}
    >
      {state.message}
    </p>
  );
}
