const channel = (v: number) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; // How bright one colour channel looks
export const parseColour = (css: string): number[] => (css.startsWith("#") ? [1, 3, 5].map((i) => parseInt(css.slice(i, i + 2), 16)) : (css.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number)); // Reads #rrggbb or rgb()
export const brightness = (css: string) => { const [r = 0, g = 0, b = 0] = parseColour(css).map(channel); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }; // Overall brightness
export const contrast = (a: string, b: string) => { const [low, high] = [brightness(a), brightness(b)].sort((x, y) => x - y); return (high! + 0.05) / (low! + 0.05); }; // WCAG contrast formula, from 1 to 21
