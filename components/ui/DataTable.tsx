import type { ReactNode } from "react";
import Icon from "./Icon";
import s from "./DataTable.module.css";

export interface Column<Row> {
  key: string;
  label: string;
  /** Numbers align right and use tabular figures. */
  numeric?: boolean;
  render: (row: Row) => ReactNode;
}

interface DataTableProps<Row> {
  /** Names the table; shown above it. */
  caption: string;
  note?: string;
  columns: Column<Row>[];
  rows: Row[];
  rowKey: (row: Row) => string;
  state?: "ready" | "loading" | "error";
  emptyText?: string;
  errorText?: string;
  /** Shown beside the error, for example a retry button. */
  errorAction?: ReactNode;
  className?: string;
}

/**
 * A real table on wide screens. On phones each row becomes a labelled block,
 * so nothing scrolls sideways. Roles are set by hand because the phone layout
 * changes the display type, which would otherwise drop table semantics.
 */
export default function DataTable<Row>({
  caption,
  note,
  columns,
  rows,
  rowKey,
  state = "ready",
  emptyText = "Nothing to show yet.",
  errorText = "This list could not be loaded.",
  errorAction,
  className,
}: DataTableProps<Row>) {
  const empty = state === "ready" && rows.length === 0;
  return (
    <div className={[s.box, className ?? ""].join(" ")}>
      <table className={s.table} role="table" aria-busy={state === "loading" || undefined}>
        <caption>
          <span className={s.captionText}>{caption}</span>
          {note ? <span className="tag">{note}</span> : null}
        </caption>
        <thead role="rowgroup">
          <tr role="row">
            {columns.map((c) => (
              <th key={c.key} role="columnheader" scope="col" data-numeric={c.numeric ? "" : undefined}>
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup">
          {state === "loading"
            ? [0, 1, 2, 3].map((i) => (
                <tr key={i} role="row" className={s.skeleton}>
                  {columns.map((c) => (
                    <td key={c.key} role="cell" data-label={c.label}>
                      <span style={{ width: `${48 + ((i * 17 + c.key.length * 9) % 40)}%` }} />
                    </td>
                  ))}
                </tr>
              ))
            : null}
          {state === "ready"
            ? rows.map((row) => (
                <tr key={rowKey(row)} role="row">
                  {columns.map((c) => (
                    <td key={c.key} role="cell" data-label={c.label} data-numeric={c.numeric ? "" : undefined}>
                      {c.render(row)}
                    </td>
                  ))}
                </tr>
              ))
            : null}
        </tbody>
      </table>

      {state === "loading" ? <p className="visually-hidden" role="status">Loading</p> : null}
      {empty ? (
        <p className={s.message}>
          <Icon name="info" size={22} />
          {emptyText}
        </p>
      ) : null}
      {state === "error" ? (
        <div className={s.message} data-kind="error" role="alert">
          <Icon name="alert" size={22} />
          <span>{errorText}</span>
          {errorAction}
        </div>
      ) : null}
    </div>
  );
}
