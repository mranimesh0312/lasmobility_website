import type { ReactNode } from "react";
import { AlertCircle } from "lucide-react";
import s from "./Form.module.scss";

export interface ControlProps {
  id: string;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
}

interface FieldProps {
  /** Id of the control; label, hint and error ids are derived from it. */
  id: string;
  label: string;
  optional?: boolean;
  hint?: ReactNode;
  error?: string;
  /** Extra content on the message row, e.g. a character counter. */
  aside?: ReactNode;
  /**
   * "label" renders a <label for>; "group" renders a plain caption for
   * controls that name themselves with aria-labelledby (pickers).
   */
  as?: "label" | "group";
  className?: string;
  children: (control: ControlProps) => ReactNode;
}

export const labelIdFor = (id: string) => `${id}-label`;

/** A label above its control, with hint and inline error wired by id. */
export default function Field({ id, label, optional, hint, error, aside, as = "label", className, children }: FieldProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = errorId ?? hintId;

  return (
    <div className={className ? `${s.field} ${className}` : s.field}>
      <div className={s.labelRow}>
        {as === "label" ? (
          <label id={labelIdFor(id)} htmlFor={id} className={s.label}>
            {label}
          </label>
        ) : (
          <span id={labelIdFor(id)} className={s.label}>
            {label}
          </span>
        )}
        {optional && <span className={s.optional}>Optional</span>}
      </div>

      {children({ id, "aria-describedby": describedBy, "aria-invalid": error ? true : undefined })}

      {(error || hint || aside) && (
        <div className={s.metaRow}>
          {error ? (
            <p id={errorId} className={s.error}>
              <AlertCircle aria-hidden />
              {error}
            </p>
          ) : hint ? (
            <p id={hintId} className={s.hint}>
              {hint}
            </p>
          ) : null}
          {aside}
        </div>
      )}
    </div>
  );
}
