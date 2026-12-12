/**
 * Interio reads like an architect's drawing: paper and ink, one redline colour for what the
 * camera found, condensed headings and mono numbers for sizes. Photos lead; chrome stays out of the way.
 */

export const palette = {
  // Surfaces: drawing paper and white. No cream.
  bg: "#f4f4f1",
  bgMuted: "#ececE8".toLowerCase(),
  elevated: "#ffffff",
  surface: "#ededE9".toLowerCase(),
  surface2: "#e2e2dd",
  border: "#d6d6d0",
  borderSubtle: "#e6e6e1",

  // Ink
  text: "#121212",
  textSecondary: "#5b5b57",
  textMuted: "#6b6b66",

  // Primary actions are ink, like a drawing. The old key names are kept so every screen follows.
  sage: "#121212",
  sageDeep: "#000000",
  sageMuted: "rgba(18, 18, 18, 0.06)",
  sageBorder: "rgba(18, 18, 18, 0.24)",

  link: "#121212",
  linkHover: "#000000",

  // The redline: marks detected furniture, measurements and the active tab. Nothing else.
  redline: "#e0451f",
  ice: "#e0451f",

  danger: "#b3261e",
  dangerBg: "rgba(179, 38, 30, 0.08)",

  infoBg: "#ececE8".toLowerCase(),
  infoBorder: "#d6d6d0",

  overlay: "rgba(18, 18, 18, 0.72)",
  black: "#000000",
  white: "#ffffff",
} as const;

/** Loaded via expo-google-fonts — keys must match useFonts map. */
export const fontFamily = {
  // Headings: Archivo Narrow, close to the lettering on architectural drawings.
  displayMedium: "ArchivoNarrow_600SemiBold",
  displaySemibold: "ArchivoNarrow_600SemiBold",
  displayBold: "ArchivoNarrow_700Bold",
  sans: "Archivo_400Regular",
  sansMedium: "Archivo_500Medium",
  sansSemiBold: "Archivo_600SemiBold",
  sansBold: "Archivo_700Bold",
  // Sizes, counts and dates.
  mono: "IBMPlexMono_400Regular",
  monoMedium: "IBMPlexMono_500Medium",
} as const;

export const radius = {
  sm: 2,
  md: 4,
  lg: 6,
  xl: 8,
  xxl: 10,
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
