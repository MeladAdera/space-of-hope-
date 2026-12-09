/**
 * The vine's shape. Pure functions: positions in, drawing out (no DOM, no React).
 * All numbers are pixels inside the story box. See docs/home.md, "The vine".
 */

/** An element's box, relative to the story. */
export interface Box {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

export interface VineInput {
  width: number;
  height: number;
  /** Tablet and desktop: the vine runs down the middle. Phone: down the side gutter. */
  wide: boolean;
  rtl: boolean;
  /** The intro title: where the vine starts. */
  intro: Box;
  /** The plant form card (or its placeholder). */
  form: Box | null;
  /** The featured leaf cards. Can be empty when the API is down. */
  cards: Box[];
  /** The dark ending, its text, the ground the tree stands on, and the roots strip. */
  ending: Box;
  endingText: Box;
  ground: Box;
  roots: Box;
}

export type Tone = "ink" | "light" | "root";

export interface Stem {
  d: string;
  tone: Tone;
  width: number;
}

/** A leaf or bud at (x, y). side: +1 grows to the right, -1 to the left. */
export interface Sprig {
  x: number;
  y: number;
  side: 1 | -1;
  angle: number;
  tone: "ink" | "light";
}

export interface Vine {
  stems: Stem[];
  leaves: Sprig[];
  buds: Sprig[];
}

/** Distance of the phone vine from the page edge. Matches the end padding of the chapters (pe-14 = 56px). */
export const GUTTER = 27;

const center = (box: Box) => (box.left + box.right) / 2;
const sideOf = (x: number, from: number): 1 | -1 => (x >= from ? 1 : -1);

export function buildVine(input: VineInput): Vine {
  return input.wide ? wideVine(input) : narrowVine(input);
}

/** Tablet and desktop: down the middle, with branches to each side, a fork to the cards, arches around the ending. */
function wideVine(input: VineInput): Vine {
  const { width, intro, form, cards } = input;
  const cx = width / 2;
  const stems: Stem[] = [];
  const leaves: Sprig[] = [];
  const buds: Sprig[] = [];

  const startY = intro.top - 40;
  const forkY = cards.length ? cards[0].top - 80 : input.ending.top - 40;

  // Main stem, from the sprout to the fork.
  stems.push({ d: `M${cx} ${startY}L${cx} ${forkY}`, tone: "ink", width: 2.5 });
  leaves.push(...sprout(cx, startY));

  // A branch to the intro title, with a leaf.
  const introSide = sideOf(center(intro), cx);
  const iy = intro.top + 30;
  const ix = cx + introSide * 60;
  stems.push({ d: `M${cx} ${iy + 50}C${cx} ${iy + 10} ${cx + introSide * 30} ${iy} ${ix} ${iy}`, tone: "ink", width: 2 });
  leaves.push({ x: ix, y: iy, side: introSide, angle: -40, tone: "ink" });

  // A branch to the form card, with a bud.
  if (form) {
    const formSide = sideOf(center(form), cx);
    const fy = form.top + 60;
    const fx = cx + formSide * 62;
    stems.push({ d: `M${cx} ${fy + 60}C${cx} ${fy + 15} ${cx + formSide * 25} ${fy} ${fx} ${fy}`, tone: "ink", width: 2 });
    buds.push({ x: fx + formSide * 8, y: fy, side: formSide, angle: -90, tone: "ink" });
  }

  // The fork: one branch to the top of each card.
  cards.forEach((card) => {
    const ex = center(card);
    const ey = card.top + 2;
    stems.push({ d: `M${cx} ${forkY}C${cx} ${forkY + 40} ${ex} ${ey - 50} ${ex} ${ey}`, tone: "ink", width: 2 });
    const middle = Math.abs(ex - cx) < 4;
    leaves.push({
      x: ex,
      y: ey - 4,
      side: middle ? 1 : sideOf(ex, cx),
      angle: middle ? -45 : -10,
      tone: middle ? "ink" : "light",
    });
  });

  // From under the cards down into the ending.
  const belowCards = cards.length ? Math.max(...cards.map((c) => c.bottom)) : forkY;
  stems.push(...intoEnding(input, cx, belowCards));

  // Around the ending text: two arches that meet again on the ground, under the tree.
  const enterY = input.ending.top + 18;
  const groundY = input.ground.bottom;
  const archW = (input.endingText.right - input.endingText.left) / 2 + 70;
  for (const side of [-1, 1]) {
    const x = cx + side * archW;
    stems.push({
      d:
        `M${cx} ${enterY}C${cx} ${enterY + 40} ${x} ${enterY + 8} ${x} ${enterY + 90}` +
        `L${x} ${groundY - 240}C${x} ${groundY - 60} ${cx + side * 40} ${groundY} ${cx} ${groundY}`,
      tone: "light",
      width: 2,
    });
  }

  stems.push(...roots(input, cx));
  return { stems, leaves, buds };
}

/** Phone: down the end-side gutter (like the old thread), small sprigs at each part, a curve to the tree. */
function narrowVine(input: VineInput): Vine {
  const { width, rtl, intro, form, cards } = input;
  const sx = rtl ? GUTTER : width - GUTTER;
  const cx = width / 2;
  // "Inside" = toward the text.
  const inside: 1 | -1 = rtl ? 1 : -1;
  const stems: Stem[] = [];
  const leaves: Sprig[] = [];
  const buds: Sprig[] = [];

  const startY = intro.top - 24;
  leaves.push(...sprout(sx, startY));

  leaves.push({ x: sx, y: intro.top + 30, side: inside, angle: -30, tone: "ink" });
  if (form) buds.push({ x: sx + inside * 8, y: form.top + 40, side: inside, angle: -90, tone: "ink" });
  cards.forEach((card, i) => {
    const side = i % 2 ? (-inside as 1 | -1) : inside;
    leaves.push({ x: sx, y: card.top + 24, side, angle: -30, tone: i % 2 ? "light" : "ink" });
  });

  stems.push(...intoEnding(input, sx, startY));

  // In the ending: on down the gutter, then a curve to the middle of the ground.
  const groundY = input.ground.bottom;
  const enterY = input.ending.top + 18;
  stems.push({
    d: `M${sx} ${enterY}L${sx} ${groundY - 220}C${sx} ${groundY - 100} ${sx + (cx - sx) * 0.55} ${groundY - 8} ${cx} ${groundY}`,
    tone: "light",
    width: 2,
  });

  stems.push(...roots(input, cx));
  return { stems, leaves, buds };
}

/** Two small leaves where the vine starts. */
function sprout(x: number, y: number): [Sprig, Sprig] {
  return [
    { x, y, side: 1, angle: -45, tone: "ink" },
    { x, y, side: -1, angle: -45, tone: "light" },
  ];
}

/** The stem goes down to the dark ending: dark green on the cream page, light green on the dark ending. */
function intoEnding(input: VineInput, x: number, fromY: number): Stem[] {
  const turnY = input.ending.top - 40;
  return [
    { d: `M${x} ${fromY}L${x} ${turnY}`, tone: "ink", width: 2.5 },
    { d: `M${x} ${turnY}L${x} ${input.ending.top + 18}`, tone: "light", width: 2.5 },
  ];
}

/** Roots fan out from under the tree across the whole width. */
function roots(input: VineInput, cx: number): Stem[] {
  const top = input.roots.top;
  return [0.03, 0.15, 0.3, 0.42, 0.58, 0.7, 0.85, 0.97].map((t, i) => {
    const x = input.width * t;
    const y = top + 40 + (i % 3) * 22;
    return { d: `M${cx} ${top}C${cx} ${top + 30} ${x} ${y - 30} ${x} ${y}`, tone: "root" as const, width: 1.6 };
  });
}
