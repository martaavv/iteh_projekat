export interface InputProps {
  name: string;
  label?: string;
  type?: "text" | "email" | "password" | "number" | "date" | "time";
  placeholder?: string;
  value?: string;
  defaultValue?: string;
  error?: string;
  disabled?: boolean;
  required?: boolean;
  onChange?: (value: string) => void;
  className?: string;
}