import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

type FieldSpan = "default" | "wide" | "full";

interface FormGridProps {
  children: React.ReactNode;
}

interface BaseFieldProps {
  label: string;
  span?: FieldSpan;
}

interface FieldProps extends BaseFieldProps, InputHTMLAttributes<HTMLInputElement> {
  name: string;
}

interface NumberFieldProps extends BaseFieldProps, InputHTMLAttributes<HTMLInputElement> {
  name: string;
}

interface TextAreaFieldProps extends BaseFieldProps, TextareaHTMLAttributes<HTMLTextAreaElement> {
  name: string;
}

interface SelectFieldProps extends BaseFieldProps, SelectHTMLAttributes<HTMLSelectElement> {
  name: string;
  children: React.ReactNode;
}

export function FormGrid({ children }: FormGridProps) {
  return <div className="formGrid">{children}</div>;
}

export function Field({ label, span = "default", className, ...inputProps }: FieldProps) {
  return (
    <label className={fieldClass(span, className)}>
      <span>{label}</span>
      <input {...inputProps} />
    </label>
  );
}

export function NumberField({ label, span = "default", className, ...inputProps }: NumberFieldProps) {
  return (
    <label className={fieldClass(span, className)}>
      <span>{label}</span>
      <input min={0} type="number" {...inputProps} />
    </label>
  );
}

export function TextAreaField({ label, span = "full", className, ...textAreaProps }: TextAreaFieldProps) {
  return (
    <label className={fieldClass(span, className)}>
      <span>{label}</span>
      <textarea {...textAreaProps} />
    </label>
  );
}

export function SelectField({ label, span = "default", className, children, ...selectProps }: SelectFieldProps) {
  return (
    <label className={fieldClass(span, className)}>
      <span>{label}</span>
      <select {...selectProps}>{children}</select>
    </label>
  );
}

function fieldClass(span: FieldSpan, className?: string): string {
  const spanClass = span === "full" ? "fieldFull" : span === "wide" ? "fieldWide" : "";
  return [spanClass, className].filter(Boolean).join(" ");
}
