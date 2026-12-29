/** Corner sizes. Strings, because MUI multiplies plain numbers. */
export const RADIUS = {
    field: "14px",
    card: "20px",
    panel: "28px",
    full: "999px",
} as const;

export const FONT = {
    heading: "var(--font-heading), sans-serif",
    text: "var(--font-text), system-ui, sans-serif",
} as const;

export const WEIGHT = { regular: 400, semibold: 600, bold: 700 } as const;
