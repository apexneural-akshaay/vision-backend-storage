import React from 'react';

interface FilterField {
  label: string;
  type?: 'select' | 'date' | 'time';
  options?: string[];
  placeholder?: string;
}

interface FilterRowProps {
  fields: FilterField[];
  onApply?: () => void;
}

const inputStyle: React.CSSProperties = {
  background: 'var(--sw-bg-2)',
  border: '0.5px solid var(--sw-border)',
  borderRadius: 8,
  padding: '5px 9px',
  fontSize: 11,
  color: 'var(--sw-text-1)',
  fontFamily: 'var(--sw-font-ui)',
  outline: 'none',
  cursor: 'pointer',
};

export function FilterRow({ fields, onApply }: FilterRowProps) {
  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', padding: '10px 0' }}>
      {fields.map((f) => (
        <div key={f.label} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {f.type === 'select' ? (
            <select style={inputStyle}>
              {f.options?.map((o) => <option key={o}>{o}</option>)}
            </select>
          ) : (
            <input
              type={f.type ?? 'text'}
              placeholder={f.placeholder ?? f.label}
              style={inputStyle}
            />
          )}
        </div>
      ))}
      <button
        onClick={onApply}
        style={{
          marginLeft: 'auto',
          background: 'var(--sw-red)',
          color: '#fff',
          border: 'none',
          borderRadius: 8,
          padding: '5px 14px',
          fontSize: 11,
          fontWeight: 600,
          fontFamily: 'var(--sw-font-ui)',
          cursor: 'pointer',
          letterSpacing: '0.04em',
        }}
      >
        Apply
      </button>
    </div>
  );
}
