import { MD3LightTheme, MD3DarkTheme } from "react-native-paper";

export const theme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: "#8b5cf6",
    secondary: "#6366f1",
    tertiary: "#10b981",
    error: "#ef4444",
    warning: "#f59e0b",
  },
};

export const darkTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: "#8b5cf6",
    secondary: "#6366f1",
    tertiary: "#10b981",
    error: "#ef4444",
    warning: "#f59e0b",
  },
};
