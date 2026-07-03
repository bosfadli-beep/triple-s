import { ReactNode } from "react";
import { Input } from "@/components/ui/input";

interface FormFieldProps {
  label: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
}

export function FormField({ label, required, children, className }: FormFieldProps) {
  return (
    <div className={`space-y-2 ${className ?? ""}`}>
      <label className="text-sm font-medium text-slate-700">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
    </div>
  );
}

interface FormInputProps {
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  type?: string;
  required?: boolean;
  className?: string;
}

export function FormInput({
  name,
  value,
  onChange,
  placeholder,
  type = "text",
  required,
  className,
}: FormInputProps) {
  return (
    <Input
      required={required}
      name={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      type={type}
      className={`bg-slate-50 focus-visible:ring-sd-primary ${className ?? ""}`}
    />
  );
}

interface FormSelectProps {
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
  required?: boolean;
  children: ReactNode;
}

export function FormSelect({
  name,
  value,
  onChange,
  required,
  children,
}: FormSelectProps) {
  return (
    <select
      required={required}
      name={name}
      value={value}
      onChange={onChange}
      className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-sd-primary text-slate-700"
    >
      {children}
    </select>
  );
}

interface FormTextareaProps {
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => void;
  placeholder?: string;
  rows?: number;
}

export function FormTextarea({
  name,
  value,
  onChange,
  placeholder,
  rows = 6,
}: FormTextareaProps) {
  return (
    <textarea
      name={name}
      value={value}
      onChange={onChange}
      rows={rows}
      placeholder={placeholder}
      className="w-full p-3 text-sm bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-sd-primary resize-y"
    />
  );
}
