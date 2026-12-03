// Shared design tokens. CSS vars in theme.css are hand-kept in sync with these
// so React (Tailwind/CSS) and Phaser (needs numeric hex) can both use one palette.

export const palette = {
  rainbowRed: '#FF6B81',
  rainbowOrange: '#FFA36B',
  rainbowYellow: '#FFD966',
  rainbowGreen: '#8CE99A',
  rainbowBlue: '#74C0FC',
  rainbowPurple: '#C084FC',
  pink: '#FF9ACB',
  gold: '#FFD166',
  cream: '#FFF8F0',
  ink: '#4A3B5C',
} as const

// Phaser wants 0xRRGGBB numbers, not CSS hex strings.
export const paletteHex = Object.fromEntries(
  Object.entries(palette).map(([key, value]) => [key, Number(value.replace('#', '0x'))]),
) as Record<keyof typeof palette, number>

export const rainbowOrder: Array<keyof typeof palette> = [
  'rainbowRed',
  'rainbowOrange',
  'rainbowYellow',
  'rainbowGreen',
  'rainbowBlue',
  'rainbowPurple',
]

export const fonts = {
  display: `'Baloo 2', 'Comic Sans MS', system-ui, sans-serif`,
  body: `system-ui, sans-serif`,
}

export const minTapTargetPx = 64
