import { useEffect, useReducer } from "react";
import { ThemeContext, type ThemeContextValue } from "./ThemeContext";
import { themeReducer, type Theme, type ThemeState } from "./ThemeReducer";

const THEME_STORAGE_KEY = "orbit-theme";

type ThemeProviderProps = {
  children: React.ReactNode;
  initialTheme?: Theme;
};

type ThemeInitializerArg = {
  initialTheme: Theme;
};

function getInitialThemeState({ initialTheme }: ThemeInitializerArg): ThemeState {
  try {
    const storedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (storedTheme === "light" || storedTheme === "dark") {
      return { theme: storedTheme };
    }
  } catch {
    return { theme: initialTheme };
  }

  return { theme: initialTheme };
}

export function ThemeProvider({
  children,
  initialTheme = "light",
}: ThemeProviderProps) {
  const [state, dispatch] = useReducer(
    themeReducer,
    { initialTheme },
    getInitialThemeState,
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, state.theme);
    } catch {
      return;
    }
  }, [state.theme]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", state.theme);
  }, [state.theme]);

  const value: ThemeContextValue = {
    theme: state.theme,
    toggleTheme: () => dispatch({ type: "TOGGLE_THEME" }),
    setTheme: (theme) => dispatch({ type: "SET_THEME", payload: theme }),
  };

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}