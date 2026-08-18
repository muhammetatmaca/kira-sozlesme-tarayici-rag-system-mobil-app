// Source: frontend.yaml → context.ThemeContext (Karanlık & Aydınlık Tema Desteği)

import React, { createContext, useContext, useEffect, useState } from "react";
import { useColorScheme } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ColorMode, colors } from "../tokens/colors";

interface ThemeContextType {
  themeMode: ColorMode;
  isDark: boolean;
  toggleTheme: () => void;
  setThemeMode: (mode: ColorMode) => void;
  activeColors: typeof colors;
}

const ThemeContext = createContext<ThemeContextType>({
  themeMode: "light",
  isDark: false,
  toggleTheme: () => {},
  setThemeMode: () => {},
  activeColors: colors,
});

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const systemScheme = useColorScheme();
  const [themeMode, setThemeModeState] = useState<ColorMode>("light");

  useEffect(() => {
    async function loadStoredTheme() {
      try {
        const stored = await AsyncStorage.getItem("appThemeMode");
        if (stored === "dark" || stored === "light") {
          setThemeModeState(stored);
        } else if (systemScheme === "dark") {
          setThemeModeState("dark");
        }
      } catch {
        // default to light
      }
    }
    loadStoredTheme();
  }, [systemScheme]);

  const setThemeMode = async (mode: ColorMode) => {
    setThemeModeState(mode);
    try {
      await AsyncStorage.setItem("appThemeMode", mode);
    } catch {
      // ignore
    }
  };

  const toggleTheme = () => {
    const nextMode = themeMode === "light" ? "dark" : "light";
    setThemeMode(nextMode);
  };

  const isDark = themeMode === "dark";

  return (
    <ThemeContext.Provider
      value={{
        themeMode,
        isDark,
        toggleTheme,
        setThemeMode,
        activeColors: colors,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
