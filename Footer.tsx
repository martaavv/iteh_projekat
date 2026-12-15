export interface FooterProps {
  title?: string;
  description?: string;
  copyright?: string;
  links?: {
    label: string;
    href: string;
  }[];
  className?: string;
}