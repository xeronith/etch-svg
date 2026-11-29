import type { Theme, ThemeName } from "./types.js";

/**
 * The palette, type scale and neutral colours the library was designed
 * around: warm paper, near-black ink and hairline borders.
 */
export const lightTheme: Theme = Object.freeze({
  background: "#FAFAF7",
  surface: "#FFFFFF",
  subtle: "#F4F4EE",
  fill: "#EDEDE8",
  ink: "#141414",
  muted: "#6E6E6A",
  line: "#D9D9D3",
  accent: "#141414",
  danger: "#B3261E",
  success: "#2F6B4F",
  fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
});

export const darkTheme: Theme = Object.freeze({
  background: "#0F0F0E",
  surface: "#171716",
  subtle: "#111110",
  fill: "#242422",
  ink: "#F5F5F0",
  muted: "#9C9C95",
  line: "#2E2E2B",
  accent: "#F5F5F0",
  danger: "#F2B8B5",
  success: "#8FD3B4",
  fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
});

export const themes = Object.freeze({ light: lightTheme, dark: darkTheme });

/**
 * Resolve a theme name, full theme or partial override into a complete
 * theme. Partials are merged onto the light theme.
 */
export function resolveTheme(theme?: ThemeName | Theme | Partial<Theme>): Theme {
  if (theme === undefined) return lightTheme;

  if (typeof theme === "string") {
    const resolved = themes[theme];
    if (!resolved) {
      throw new Error(`Unknown theme "${theme}". Expected "light" or "dark".`);
    }
    return resolved;
  }

  return { ...lightTheme, ...theme };
}
