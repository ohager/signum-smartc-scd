import { useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";

export type Parsed = { ok: true; value: string } | { ok: false; error: string };

const CELL =
  "h-6 w-full min-w-0 border border-transparent bg-transparent px-1 font-mono text-[11px] outline-none " +
  "hover:border-[var(--border-1)] focus:border-ring disabled:opacity-60 " +
  "aria-invalid:border-[var(--mag)] aria-invalid:text-[var(--mag)]";

/**
 * A table cell input that writes only when the user is done: on Enter or blur, and only
 * when the value parses. Invalid input stays in the cell, marked, and is never written.
 * Escape goes back to the file's value.
 */
export function CommitInput({
  value,
  parse,
  onCommit,
  disabled,
  className,
  placeholder,
  title,
  list,
  label,
}: {
  value: string;
  parse: (input: string) => Parsed;
  onCommit: (value: string) => void;
  disabled?: boolean;
  className?: string;
  placeholder?: string;
  title?: string;
  list?: string;
  label: string;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const reset = () => {
    setDraft(null);
    setError(null);
  };
  const commit = () => {
    if (draft === null || draft === value) return reset();
    const r = parse(draft);
    if (!r.ok) return setError(r.error);
    reset();
    onCommit(r.value);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") commit();
    if (e.key === "Escape") reset();
  };

  return (
    <input
      aria-label={label}
      className={cn(CELL, className)}
      value={draft ?? value}
      placeholder={placeholder}
      disabled={disabled}
      list={list}
      title={error ?? title}
      aria-invalid={error !== null}
      onChange={(e) => {
        setDraft(e.target.value);
        setError(null);
      }}
      onBlur={commit}
      onKeyDown={onKeyDown}
    />
  );
}

/** Multi-line text committed on blur (Enter makes a new line); Escape reverts. */
export function CommitTextarea({
  value,
  onCommit,
  disabled,
  label,
  placeholder,
}: {
  value: string;
  onCommit: (value: string) => void;
  disabled?: boolean;
  label: string;
  placeholder?: string;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const shown = draft ?? value;
  return (
    <textarea
      aria-label={label}
      className={cn(CELL, "h-auto min-h-6 resize-y font-sans")}
      rows={Math.max(1, shown.split("\n").length)}
      value={shown}
      placeholder={placeholder}
      disabled={disabled}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={() => {
        if (draft !== null && draft !== value) onCommit(draft);
        setDraft(null);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") setDraft(null);
      }}
    />
  );
}
