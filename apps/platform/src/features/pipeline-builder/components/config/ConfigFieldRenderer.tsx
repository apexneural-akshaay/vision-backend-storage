import type { ConfigField } from "../../types/block.types";

interface Props {
  field: ConfigField;
  value: string;
  onChange: (v: string) => void;
}

export function ConfigFieldRenderer({ field, value, onChange }: Props) {
  const common = "w-full rounded-input border border-border bg-surface-0 px-2 py-1.5 text-xs text-text-primary focus:border-accent focus:outline-none";

  if (field.type === "select") {
    return (
      <select value={value} onChange={(e) => onChange(e.target.value)} className={common}>
        <option value="">— choose —</option>
        {field.options?.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    );
  }

  if (field.type === "toggle") {
    const on = value === "true";
    return (
      <button
        onClick={() => onChange(on ? "false" : "true")}
        className={`flex h-5 w-9 items-center rounded-full transition-colors ${on ? "bg-accent" : "bg-surface-3"}`}
      >
        <span className={`h-4 w-4 rounded-full bg-white transition-transform ${on ? "translate-x-4" : "translate-x-0.5"}`} />
      </button>
    );
  }

  if (field.type === "slider") {
    const numVal = value !== "" ? Number(value) : field.min ?? 0;
    return (
      <div className="flex items-center gap-2">
        <input
          type="range"
          min={field.min}
          max={field.max}
          step={field.step}
          value={numVal}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 accent-[var(--accent)]"
        />
        <span className="w-10 text-right font-mono text-[10px] text-text-muted">{Number.isNaN(numVal) ? field.placeholder : numVal}</span>
      </div>
    );
  }

  if (field.type === "number") {
    return (
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={field.placeholder}
        min={field.min}
        max={field.max}
        step={field.step}
        className={common}
      />
    );
  }

  if (field.type === "password") {
    return (
      <input
        type="password"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={field.placeholder}
        className={common}
      />
    );
  }

  if (field.type === "textarea") {
    return (
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={field.placeholder}
        rows={3}
        className={`${common} resize-y font-mono text-[11px]`}
      />
    );
  }

  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={field.placeholder}
      className={common}
    />
  );
}
