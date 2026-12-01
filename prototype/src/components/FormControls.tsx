import type { ReactNode } from 'react';
export type FormErrors = Record<string, string>;
interface FieldProps { id: string; label: string; required?: boolean; automatic?: boolean; error?: string; children: ReactNode }
export function Field({ id, label, required = true, automatic = false, error, children }: FieldProps) {
  return <div className="form-field"><label htmlFor={id}>{label} ({automatic ? 'automatic' : required ? 'required' : 'optional'})</label>{children}{error && <p id={`${id}-error`} className="field-error">{error}</p>}</div>;
}
interface CheckboxGroupProps {
  id: string; label: string; options: readonly string[]; values: string[];
  onChange: (values: string[]) => void; error?: string;
}
export function CheckboxGroup({ id, label, options, values, onChange, error }: CheckboxGroupProps) {
  return <fieldset id={id} tabIndex={-1} aria-describedby={error ? `${id}-error` : undefined}>
    <legend>{label} (required; choose at least one)</legend>
    {options.map((option, index) => <label className="check-label" key={option} htmlFor={`${id}-${index}`}>
      <input id={`${id}-${index}`} type="checkbox" checked={values.includes(option)} aria-invalid={Boolean(error)} onChange={event => onChange(event.target.checked ? [...values, option] : values.filter(value => value !== option))} />{option}
    </label>)}
    {error && <p id={`${id}-error`} className="field-error">{error}</p>}
  </fieldset>;
}
