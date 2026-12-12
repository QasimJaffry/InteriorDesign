/**
 * Interio is a tool for your home, so it borrows from a hardware store: concrete grey, workshop
 * navy and safety orange, with one colour per kind of furniture. Funnel for type, mono for sizes.
 */

export const palette = {
  // Concrete and white, like a hardware store floor.
  bg: "#e9e8e4",
  bgMuted: "#e1e0db",
  elevated: "#ffffff",
  surface: "#f3f2ef",
  surface2: "#deddd8",
  border: "#cfcec8",
  borderSubtle: "#deddd8",

  // Workshop navy
  text: "#10202e",
  textSecondary: "#4a5865",
  textMuted: "#5c6873",

  // Primary actions are navy with white text. The old key names are kept so every screen follows.
  sage: "#10202e",
  sageDeep: "#081420",
  sageMuted: "rgba(16, 32, 46, 0.07)",
  sageBorder: "rgba(16, 32, 46, 0.24)",

  link: "#10202e",
  linkHover: "#081420",

  // Safety orange: Scan, AR and the active tab. A fill only: navy text sits on it, never orange text on grey.
  redline: "#ff5a1f",
  ice: "#ff5a1f",

  danger: "#b3261e",
  dangerBg: "rgba(179, 38, 30, 0.08)",

  infoBg: "#f3f2ef",
  infoBorder: "#cfcec8",

  overlay: "rgba(8, 20, 32, 0.72)",
  black: "#000000",
  white: "#ffffff",
} as const;

/**
 * Each kind of furniture keeps one colour everywhere it appears (detection boxes, tags, chips),
 * so the map is learned at a glance. Text on these is navy.
 */
export const furnitureColor: Record<string, string> = {
  sofa: "#ff5a1f",
  chair: "#2e6bff",
  table: "#0fa36b",
  lamp: "#f2b705",
  bed: "#8e5bff",
  rug: "#d9468a",
  shelf: "#00a3b4",
  cabinet: "#00a3b4",
};
export const colorForFurniture = (type: string): string =>
  furnitureColor[type.toLowerCase()] ?? "#6b7785";

/** Loaded via expo-google-fonts — keys must match useFonts map. */
export const fontFamily = {
  displayMedium: "FunnelDisplay_600SemiBold",
  displaySemibold: "FunnelDisplay_700Bold",
  displayBold: "FunnelDisplay_800ExtraBold",
  sans: "FunnelSans_400Regular",
  sansMedium: "FunnelSans_500Medium",
  sansSemiBold: "FunnelSans_600SemiBold",
  sansBold: "FunnelSans_700Bold",
  // Sizes, counts and dates.
  mono: "IBMPlexMono_400Regular",
  monoMedium: "IBMPlexMono_500Medium",
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  full: 999,
} as const;

export const space = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const theme = {
  color: palette,
  font: fontFamily,
  radius,
  space,
} as const;

export type Theme = typeof theme;
