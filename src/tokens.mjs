// One drawing, two palettes: every card is rendered once per theme with identical geometry.
export const THEMES = {
  dark: {
    name: 'dark',
    card: '#0A0A12',
    glass: '#FFFFFF',
    glassOpacity: 0.04,
    edge: '#FFFFFF',
    edgeOpacity: 0.1,
    t1: '#F4F4F8',
    t2: '#A9A9BE',
    t3: '#74748A',
    orbOpacity: 0.6,
    cyan: '#22D3EE',
    violet: '#A78BFA',
    pink: '#F472B6',
    green: '#4ADE80',
    amber: '#FBBF24',
    blue: '#60A5FA',
    red: '#F87171',
    orbs: ['#3B5BFF', '#8B5CF6', '#E0409A', '#14B8C8'],
  },
  light: {
    name: 'light',
    card: '#F7F7FB',
    glass: '#FFFFFF',
    glassOpacity: 0.78,
    edge: '#14142D',
    edgeOpacity: 0.11,
    t1: '#12121A',
    t2: '#4B4B62',
    t3: '#7C7C93',
    orbOpacity: 0.34,
    cyan: '#0E7490',
    violet: '#6D28D9',
    pink: '#BE185D',
    green: '#15803D',
    amber: '#B45309',
    blue: '#1D4ED8',
    red: '#B91C1C',
    orbs: ['#7C9BFF', '#B79CFF', '#FF9FCF', '#7FE3F0'],
  },
};

export const WIDTH = 800;
// The header and footer fill GitHub's README column, which runs from about 840px to 1010px wide
// depending on the page, so they are drawn at the top of that range and shown at 100% width.
export const WIDE = 1000;
export const MARGIN = 48;
export const RADIUS = 18;
