import type { ReactNode } from "react";

/** Where a screenshot or photo goes; shows its label until there is one. */
export function Picture({
  src,
  label,
  ratio,
  className,
}: {
  src?: string;
  label: string;
  ratio: string;
  className?: string;
}) {
  const style = { aspectRatio: ratio };
  return src ? (
    <img className={`picture ${className ?? ""}`} src={src} alt={label} style={style} />
  ) : (
    <div className={`picture picture-empty ${className ?? ""}`} style={style}>
      {label}
    </div>
  );
}

export function Chips({ items }: { items: string[] }) {
  return (
    <div className="chips">
      {items.map((c, i) => (
        <span key={i} className="chip">
          {c}
        </span>
      ))}
    </div>
  );
}

export function Card({
  children,
  className,
  as: Tag = "div",
  label,
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "section" | "article" | "figure";
  label?: string;
}) {
  return (
    <Tag className={`card ${className ?? ""}`} aria-label={label}>
      {children}
    </Tag>
  );
}

export const fill = (tpl: string, vars: Record<string, string | number>) =>
  tpl.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ""));
