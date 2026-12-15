export interface CardProps {
  children: React.ReactNode;
  title?: string;
  description?: string;
  image?: string;
  footer?: React.ReactNode;
  onClick?: () => void;
  className?: string;
}