export interface ButtonProps {
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "outline" | "danger" | "ghost";
  size?: "small" | "medium" | "large";
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  onClick?: () => void;
  className?: string;
}


export default function Button({
  children,
  variant = "primary",
  size = "medium",
  type = "button",
  disabled = false,
  loading = false,
  fullWidth = false,
  onClick,
  className = "",
}: ButtonProps) {
  const variants = {
    primary: "bg-[#16A6A1] text-white hover:bg-[#138C88]",
    secondary: "bg-[#172B4D] text-white hover:bg-[#223D68]",
    outline: "border border-[#172B4D] text-[#172B4D] hover:bg-[#F5F7FA]",
    danger: "bg-red-600 text-white hover:bg-red-700",
    ghost: "text-[#172B4D] hover:bg-[#F5F7FA]",
  };

  const sizes = {
    small: "px-3 py-1.5 text-sm",
    medium: "px-4 py-2 text-sm",
    large: "px-6 py-3 text-base",
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={`inline-flex items-center justify-center rounded-lg font-medium transition-colors ${
        variants[variant]
      } ${sizes[size]} ${fullWidth ? "w-full" : ""} ${
        disabled || loading ? "cursor-not-allowed opacity-50" : ""
      } ${className}`}
    >
      {loading ? "Učitavanje..." : children}
    </button>
  );
}