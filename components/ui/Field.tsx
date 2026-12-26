import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import Icon from "./Icon";
import s from "./Field.module.css";

interface Shared {
  label: string;
  /** Help shown under the label, before the control. */
  hint?: string;
  /** Says what is wrong and how to fix it. */
  error?: string;
  /** Marks the label "(optional)". Fields are required unless this is set. */
  optional?: boolean;
  className?: string;
}

function Shell({
  id,
  label,
  hint,
  error,
  optional,
  className,
  children,
}: Shared & { id: string; children: ReactNode }) {
  return (
    <div className={[s.field, className ?? ""].join(" ")} data-invalid={error ? "" : undefined}>
      <label className={s.label} htmlFor={id}>
        {label}
        {optional ? <span className={s.optional}> (optional)</span> : null}
      </label>
      {hint ? (
        <p className={s.hint} id={`${id}-hint`}>
          {hint}
        </p>
      ) : null}
      {children}
      {error ? (
        <p className={s.error} id={`${id}-error`}>
          <Icon name="alert" size={18} />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
}

const described = (id: string, hint?: string, error?: string) =>
  [hint ? `${id}-hint` : "", error ? `${id}-error` : ""].filter(Boolean).join(" ") || undefined;

export function TextField({
  label,
  hint,
  error,
  optional,
  className,
  ...input
}: Shared & Omit<InputHTMLAttributes<HTMLInputElement>, "className">) {
  const auto = useId();
  const id = input.id ?? auto;
  return (
    <Shell id={id} label={label} hint={hint} error={error} optional={optional} className={className}>
      <input
        {...input}
        id={id}
        className={s.control}
        required={!optional}
        aria-invalid={error ? true : undefined}
        aria-describedby={described(id, hint, error)}
      />
    </Shell>
  );
}

export function SelectField({
  label,
  hint,
  error,
  optional,
  className,
  placeholder,
  children,
  ...select
}: Shared & Omit<SelectHTMLAttributes<HTMLSelectElement>, "className"> & { placeholder?: string }) {
  const auto = useId();
  const id = select.id ?? auto;
  return (
    <Shell id={id} label={label} hint={hint} error={error} optional={optional} className={className}>
      <div className={s.selectWrap}>
        <select
          {...select}
          id={id}
          className={`${s.control} ${s.select}`}
          data-pick=""
          required={!optional}
          aria-invalid={error ? true : undefined}
          aria-describedby={described(id, hint, error)}
        >
          {placeholder ? <option value="">{placeholder}</option> : null}
          {children}
        </select>
        <Icon name="chevron-down" size={20} className={s.chevron} />
      </div>
    </Shell>
  );
}

export function TextAreaField({
  label,
  hint,
  error,
  optional,
  className,
  ...area
}: Shared & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "className">) {
  const auto = useId();
  const id = area.id ?? auto;
  return (
    <Shell id={id} label={label} hint={hint} error={error} optional={optional} className={className}>
      <textarea
        rows={4}
        {...area}
        id={id}
        className={`${s.control} ${s.area}`}
        required={!optional}
        aria-invalid={error ? true : undefined}
        aria-describedby={described(id, hint, error)}
      />
    </Shell>
  );
}
