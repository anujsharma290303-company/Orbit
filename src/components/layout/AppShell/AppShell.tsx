import { NavLink, Outlet } from "react-router-dom";
import { useTheme } from "../../../contexts/Theme/useTheme";
import styles from "./AppShell.module.css";

type AppShellProps = Record<string, never>;

type NavItem = {
  to: string;
  label: string;
  end?: boolean;
};

const NAV_ITEMS: NavItem[] = [
  { to: "/", label: "Home", end: true },
  { to: "/hn", label: "HN" },
  { to: "/favourites", label: "Favourites" },
  { to: "/settings", label: "Settings" },
];

function getNavLinkClassName({ isActive }: { isActive: boolean }): string {
  return isActive
    ? `${styles.navLink} ${styles.navLinkActive}`
    : styles.navLink;
}

function getThemeToggleLabel(theme: "light" | "dark"): string {
  return theme === "light" ? "Switch to dark theme" : "Switch to light theme";
}

export function AppShell(props: AppShellProps) {
  void props;
  const { theme, toggleTheme } = useTheme();

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <strong className={styles.logo}>Orbit</strong>
        <nav className={styles.nav} aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={getNavLinkClassName}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <button
          type="button"
          className={styles.themeToggle}
          onClick={toggleTheme}
          aria-label={getThemeToggleLabel(theme)}
        >
          {theme}
        </button>
      </header>

      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  );
}