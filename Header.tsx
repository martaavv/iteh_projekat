export interface HeaderProps {
  logo?: string;
  title?: string;
  userName?: string;
  isLoggedIn?: boolean;
  onLogin?: () => void;
  onLogout?: () => void;
  onProfileClick?: () => void;
  className?: string;
}