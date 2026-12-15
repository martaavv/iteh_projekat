export interface SidebarProps {
  items: {
    label: string;
    href?: string;
    icon?: React.ReactNode;
    onClick?: () => void;
  }[];
  activeItem?: string;
  isOpen?: boolean;
  onClose?: () => void;
  className?: string;
}