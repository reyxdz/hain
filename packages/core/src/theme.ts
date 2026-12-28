/** The two colors a restaurant's screens are built from. */
export type Theme = { main: string; second: string };

type Oklch = { l: number; c: number; h: number };

const channels = (hex: string) =>
  [1, 3, 5].map((start) => Number.parseInt(hex.slice(start, start + 2), 16)) as Rgb;
type Rgb = [number, number, number];
const toHex = (rgb: Rgb) =>
  `#${rgb.map((channel) => channel.toString(16).padStart(2, "0")).join("")}`.toUpperCase();

const toLinear = (channel: number) => {
  const value = channel / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
};
const fromLinear = (value: number) =>
  Math.round(255 * (value <= 0.0031308 ? value * 12.92 : 1.055 * value ** (1 / 2.4) - 0.055));

/** OKLab, where equal distances look equally different to people. */
function toOklab(hex: string): Rgb {
  const [r, g, b] = channels(hex).map(toLinear) as Rgb;
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

function toOklch(hex: string): Oklch {
  const [l, a, b] = toOklab(hex);
  return { l, c: Math.hypot(a, b), h: Math.atan2(b, a) };
}

/** Too vivid for a screen to show? Then it fades until it fits, and keeps its lightness. */
function fromOklch({ l, c, h }: Oklch): string {
  const a = c * Math.cos(h);
  const b = c * Math.sin(h);
  const [x, y, z] = [
    (l + 0.3963377774 * a + 0.2158037573 * b) ** 3,
    (l - 0.1055613458 * a - 0.0638541728 * b) ** 3,
    (l - 0.0894841775 * a - 1.291485548 * b) ** 3,
  ] as Rgb;
  const rgb = [
    4.0767416621 * x - 3.3077115913 * y + 0.2309699292 * z,
    -1.2684380046 * x + 2.6097574011 * y - 0.3413193965 * z,
    -0.0041960863 * x - 0.7034186147 * y + 1.707614701 * z,
  ];
  if (c > 0.001 && rgb.some((value) => value < -0.0005 || value > 1.0005)) {
    return fromOklch({ l, c: c * 0.95, h });
  }
  return toHex(rgb.map((value) => fromLinear(Math.min(1, Math.max(0, value)))) as Rgb);
}

const luminance = (hex: string) => {
  const [r, g, b] = channels(hex).map(toLinear) as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** From 1, no difference, to 21, black on white. */
export function contrast(one: string, other: string) {
  const [dark, light] = [luminance(one), luminance(other)].sort((a, b) => a - b) as [
    number,
    number,
  ];
  return (light + 0.05) / (dark + 0.05);
}

/** White or near-black, whichever is easier to read on a restaurant's color. */
export const textColorOn = (hex: string) => (luminance(hex) > 0.21 ? "#0c231b" : "#ffffff");

const difference = (one: string, other: string) => {
  const [a, b] = [toOklab(one), toOklab(other)];
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
};

/** The grays of a screen, with a hint of the main color so everything belongs together. */
function tint(main: string, l: number, c: number) {
  const { c: chroma, h } = toOklch(main);
  return fromOklch({ l, c: Math.min(c, chroma), h });
}

/** Style settings for the light screens: guest, cashier and owner. */
export function lightTheme({ main: chosen, second }: Theme) {
  // A button that is almost white would disappear on a white page.
  const main = contrast(chosen, "#ffffff") > 1.25 ? chosen : tint(chosen, 0.88, 0.1);
  const isVisible = contrast(second, "#ffffff") > 1.25;
  const highlight = isVisible ? second : main;
  const mark = contrast(second, main) >= 3 ? second : textColorOn(main);
  return {
    "--accent": main,
    "--on-accent": textColorOn(main),
    "--second": highlight,
    "--on-second": textColorOn(highlight),
    // For small things on top of the main color.
    "--mark": mark,
    "--on-mark": textColorOn(mark),
    "--ink": tint(main, 0.235, 0.035),
    "--soft": tint(main, 0.485, 0.02),
    "--line": tint(main, 0.93, 0.01),
    "--ground": tint(main, 0.971, 0.006),
  };
}

/** Style settings for the dark kitchen screen. Buttons use whichever color stands out. */
export function darkTheme({ main, second }: Theme) {
  const surface = tint(main, 0.3, 0.04);
  const { c, h } = toOklch(main);
  const accent =
    [second, main].find((color) => contrast(color, surface) >= 4) ?? fromOklch({ l: 0.8, c, h });
  return {
    "--accent": accent,
    "--on-accent": textColorOn(accent),
    "--surface": surface,
    "--ink": "#ffffff",
    "--soft": tint(main, 0.81, 0.025),
    "--line": tint(main, 0.4, 0.04),
    "--ground": tint(main, 0.235, 0.035),
  };
}

const MAX_COLORS = 6;

/**
 * The colors of a logo, most used first. They are exact: each one is really in the picture.
 * Takes the red, green, blue and alpha of every pixel. Leaves out white and see-through parts.
 */
export function colorsIn(pixels: ArrayLike<number>) {
  const counts = new Map<string, number>();
  let total = 0;
  for (let i = 0; i < pixels.length; i += 4) {
    // Half see-through pixels are only the soft edge of a shape.
    if ((pixels[i + 3] ?? 0) < 250) continue;
    const hex = toHex([pixels[i] ?? 0, pixels[i + 1] ?? 0, pixels[i + 2] ?? 0]);
    counts.set(hex, (counts.get(hex) ?? 0) + 1);
    total++;
  }

  // Shades people can't tell apart count as one color, shown by the shade used most.
  const groups: { hex: string; count: number }[] = [];
  for (const [hex, count] of [...counts].sort((a, b) => b[1] - a[1])) {
    const group = groups.find((other) => difference(other.hex, hex) < 0.06);
    if (group) group.count += count;
    else groups.push({ hex, count });
  }
  groups.sort((a, b) => b.count - a.count);

  return groups
    .filter(({ count }, index) => {
      const share = count / total;
      return share > 0.01 && (share > 0.05 || !isBlend(index));
    })
    .map(({ hex }) => hex)
    .filter((hex) => contrast(hex, "#ffffff") > 1.1)
    .slice(0, MAX_COLORS);

  /** Where two shapes touch, the edge is a mix of both. That isn't a color of the logo. */
  function isBlend(index: number) {
    const point = channels(groups[index]?.hex ?? "");
    const bigger = groups.slice(0, index).map(({ hex }) => channels(hex));
    return bigger.some((from) =>
      bigger.some((to) => {
        const line = to.map((value, i) => value - (from[i] ?? 0));
        const length = line.reduce((sum, value) => sum + value * value, 0);
        if (length === 0) return false;
        const offset = point.map((value, i) => value - (from[i] ?? 0));
        const along = offset.reduce((sum, value, i) => sum + value * (line[i] ?? 0), 0) / length;
        const away = Math.hypot(...offset.map((value, i) => value - along * (line[i] ?? 0)));
        return along > 0.05 && along < 0.95 && away < 24;
      }),
    );
  }
}

/** Three different themes from a logo's colors. The first is closest to the logo. */
export function suggestThemes(colors: string[]): Theme[] {
  const vividness = (hex: string) => toOklch(hex).c;
  // Cream or pale yellow is a fine highlight, but too light for big buttons.
  const mains = colors.filter((hex) => contrast(hex, "#ffffff") > 1.4);
  // The most used color leads, but black or gray only when there is nothing livelier.
  const lead = mains.find((hex) => vividness(hex) > 0.05) ?? mains[0] ?? colors[0];
  if (!lead) return [];

  // A logo with few colors gets darker and lighter versions of its main one.
  for (const l of [0.32, 0.62, 0.46, 0.76]) {
    if (mains.length >= 3) break;
    const shade = fromOklch({ ...toOklch(lead), l });
    if (mains.every((hex) => difference(hex, shade) > 0.1)) mains.push(shade);
  }

  const others = mains.filter((hex) => hex !== lead).sort((a, b) => toOklch(a).l - toOklch(b).l);
  const all = [...new Set([...colors, ...mains])];
  return [lead, others[0], others.at(-1)].flatMap((main) => {
    const [second] = all.filter((hex) => hex !== main).sort((a, b) => fit(b) - fit(a));
    return main && second ? [{ main, second }] : [];

    function fit(hex: string) {
      return Math.min(contrast(hex, main ?? hex), 3) + vividness(hex) * 8;
    }
  });
}
