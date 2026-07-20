import React, { createContext, useContext, useMemo, useState } from "react";

const ThemeContext = createContext(null);

const darkTheme = {
  mode: "dark",
  colors: {
    background: "#121212",
    card: "#1E1E1E",
    text: "#FFFFFF",
    border: "#27272A",
    primary: "#10B981",
    muted: "#888888",
    tabBar: "#121212",
    tabBarBorder: "#222222",
    surface: "#1E1E1E",
    error: "#EF4444",
    notification: "#10B981",
  },
  navigationTheme: {
    dark: true,
    colors: {
      primary: "#10B981",
      background: "#121212",
      card: "#1E1E1E",
      text: "#FFFFFF",
      border: "#27272A",
      notification: "#10B981",
    },
    fonts: {
      bold: { fontWeight: "700" },
      medium: { fontWeight: "500" },
    },
  },
};

const lightTheme = {
  mode: "light",
  colors: {
    background: "#FFFFFF",
    card: "#F8FAFC",
    text: "#111827",
    border: "#E5E7EB",
    primary: "#2563EB",
    muted: "#6B7280",
    tabBar: "#FFFFFF",
    tabBarBorder: "#E5E7EB",
    surface: "#F8FAFC",
    error: "#DC2626",
    notification: "#2563EB",
  },
  navigationTheme: {
    dark: false,
    colors: {
      primary: "#2563EB",
      background: "#FFFFFF",
      card: "#F8FAFC",
      text: "#111827",
      border: "#E5E7EB",
      notification: "#2563EB",
    },
    fonts: {
      bold: { fontWeight: "700" },
      medium: { fontWeight: "500" },
    },
  },
};

export function ThemeProvider({ children }) {
  const [themeMode, setThemeMode] = useState("dark");

  const theme = useMemo(() => (themeMode === "dark" ? darkTheme : lightTheme), [themeMode]);

  const toggleTheme = () => {
    setThemeMode(prevMode => (prevMode === "dark" ? "light" : "dark"));
  };
``
  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
