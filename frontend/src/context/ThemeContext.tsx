// Source: frontend.yaml → context.ThemeContext (Karanlık & Aydınlık Tema Desteği - Default: Light)

import React, { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ColorMode, ColorScheme, colors } from "../tokens/colors";

export type ResolvedThemeColors = {
  risk: {
    critical: { base: string; subtle: string; border: string; icon: string };
    warning: { base: string; subtle: string; border: string; icon: string };
    safe: { base: string; subtle: string; border: string; icon: string };
  };
  surface: {
    l0_base: string;
    l1_card: string;
    l2_elevated: string;
    l3_overlay: string;
    l4_modal: string;
    inset: string;
    disabled: string;
  };
  brand: {
    primary: string;
    secondary: string;
    accent_warm: string;
  };
  text: {
    primary: string;
    secondary: string;
    tertiary: string;
    inverse: string;
  };
};

export const getThemeColors = (mode: ColorMode): ResolvedThemeColors => ({
  risk: {
    critical: {
      base: colors.risk.critical.base[mode],
      subtle: colors.risk.critical.subtle[mode],
      border: colors.risk.critical.border[mode],
      icon: colors.risk.critical.icon[mode],
    },
    warning: {
      base: colors.risk.warning.base[mode],
      subtle: colors.risk.warning.subtle[mode],
      border: colors.risk.warning.border[mode],
      icon: colors.risk.warning.icon[mode],
    },
    safe: {
      base: colors.risk.safe.base[mode],
      subtle: colors.risk.safe.subtle[mode],
      border: colors.risk.safe.border[mode],
      icon: colors.risk.safe.icon[mode],
    },
  },
  surface: {
    l0_base: colors.surface.l0_base[mode],
    l1_card: colors.surface.l1_card[mode],
    l2_elevated: colors.surface.l2_elevated[mode],
    l3_overlay: colors.surface.l3_overlay[mode],
    l4_modal: colors.surface.l4_modal[mode],
    inset: colors.surface.inset[mode],
    disabled: colors.surface.disabled[mode],
  },
  brand: {
    primary: colors.brand.primary[mode],
    secondary: colors.brand.secondary[mode],
    accent_warm: colors.brand.accent_warm[mode],
  },
  text: {
    primary: colors.text.primary[mode],
    secondary: colors.text.secondary[mode],
    tertiary: colors.text.tertiary[mode],
    inverse: colors.text.inverse[mode],
  },
});

interface ThemeContextType {
  themeMode: ColorMode;
  isDark: boolean;
  toggleTheme: () => void;
  setThemeMode: (mode: ColorMode) => void;
  themeColors: ResolvedThemeColors;
}

const defaultThemeColors = getThemeColors("light");

const ThemeContext = createContext<ThemeContextType>({
  themeMode: "light",
  isDark: false,
  toggleTheme: () => {},
  setThemeMode: () => {},
  themeColors: defaultThemeColors,
});

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Always default to "light" mode unless user explicitly selected "dark"
  const [themeMode, setThemeModeState] = useState<ColorMode>("light");

  useEffect(() => {
    async function loadStoredTheme() {
      try {
        const stored = await AsyncStorage.getItem("appThemeMode");
        if (stored === "dark") {
          setThemeModeState("dark");
        } else {
          setThemeModeState("light");
        }
      } catch {
        setThemeModeState("light");
      }
    }
    loadStoredTheme();
  }, []);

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
  const themeColors = getThemeColors(themeMode);

  return (
    <ThemeContext.Provider
      value={{
        themeMode,
        isDark,
        toggleTheme,
        setThemeMode,
        themeColors,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
