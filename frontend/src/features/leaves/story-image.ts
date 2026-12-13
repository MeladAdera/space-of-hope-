import type { LeafKind } from "@/lib/api/types";

/**
 * Draws one leaf as an Instagram Story image (1080 × 1920 PNG), in the browser.
 * We draw on a canvas because browsers join Arabic letters and order the words correctly.
 * The layout follows the page's language; the leaf's own words follow the language they are written in.
 * Server image tools (next/og) do not: they break the word order and the spacing.
 *
 * The colours are copies of the site's tokens in globals.css. The fonts are the site's own,
 * read from the CSS variables that next/font sets on <html>.
 */

const W = 1080;
const H = 1920;

const COLOR = {
  page: "#fbf5eb",
  ink: "#124b31",
  muted: "#4a6a58",
  card: "#fffdf8",
  border: "#e2d9cb",
  leaf: "#9dc27a",
  needBud: "#e6d9a8",
};

/** The kind's colour, and its paper tint (the same mix as LEAF_SURFACE in leaf-look.ts). */
const KIND: Record<LeafKind, { ink: string; paper: string }> = {
  wish: { ink: "#124b31", paper: "#eff3e2" },
  need: { ink: "#8a5a12", paper: "#f6efda" },
  better: { ink: "#2f6b3f", paper: "#fafaf1" },
};

export interface StoryLeaf {
  /** The drawing: a solved need is drawn as a flower (see drawnKind). */
  drawn: LeafKind;
  /** The kind's colour and label follow the real kind. */
  kind: LeafKind;
  body: string;
  /** Already filled in: the name, or «مجهول». */
  author: string;
  cityName: string;
}

/** The texts around the leaf, already translated. */
export interface StoryTexts {
  /** The page's direction: it decides which side the card starts on. */
  dir: "rtl" | "ltr";
  appName: string;
  kindLabel: string;
  question: string;
  cta: string;
}

export async function makeStoryImage(leaf: StoryLeaf, texts: StoryTexts): Promise<Blob> {
  const fonts = { naskh: cssFont("--font-naskh", "serif"), sans: cssFont("--font-sans", "sans-serif") };
  await Promise.all([
    document.fonts.load(`500 64px ${fonts.naskh}`, leaf.body + texts.appName + texts.question),
    document.fonts.load(`600 44px ${fonts.sans}`, texts.kindLabel + texts.cta + leaf.author + leaf.cityName),
  ]);

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("No canvas");
  ctx.direction = texts.dir;
  ctx.textBaseline = "alphabetic";

  ctx.fillStyle = COLOR.page;
  ctx.fillRect(0, 0, W, H);

  // Top: the logo and the site's name.
  const logo = await loadImage("/icon.svg").catch(() => null);
  if (logo) ctx.drawImage(logo, W / 2 - 60, 130, 120, 120);
  text(ctx, texts.appName, W / 2, 340, `500 60px ${fonts.naskh}`, COLOR.ink, "center");

  // The leaf card, sized to its text and centred between the top and the bottom.
  const card = { x: 90, w: W - 180, pad: 80 };
  const textWidth = card.w - card.pad * 2;
  const body = fitBody(ctx, leaf.body, textWidth, fonts.naskh);
  const headerH = 120;
  const footerH = 60;
  const cardH = card.pad + headerH + 50 + body.height + 50 + footerH + card.pad;
  const top = 420 + Math.max(0, (1110 - cardH) / 2);
  // The card's start side: right in Arabic, left in English. `inward` moves from it into the card.
  const rtl = texts.dir === "rtl";
  const start = rtl ? card.x + card.w - card.pad : card.x + card.pad;
  const inward = rtl ? -1 : 1;
  const startAlign: CanvasTextAlign = rtl ? "right" : "left";
  const kind = KIND[leaf.kind];

  const shape = new Path2D();
  shape.roundRect(card.x, top, card.w, cardH, [140, 40, 140, 40]);
  ctx.save();
  ctx.shadowColor = "rgba(18, 75, 49, 0.12)";
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 12;
  ctx.fillStyle = kind.paper;
  ctx.fill(shape);
  ctx.restore();
  ctx.lineWidth = 3;
  ctx.strokeStyle = COLOR.border;
  ctx.stroke(shape);
  drawVeins(ctx, shape, card.x, top, card.w, cardH, kind.ink);

  // Card header: the drawing and the kind, on the start side.
  let y = top + card.pad;
  drawKindIcon(ctx, leaf.drawn, start + inward * 55, y + 60, 110);
  text(ctx, texts.kindLabel, start + inward * 140, y + 76, `600 46px ${fonts.sans}`, kind.ink, startAlign);

  // The leaf's text.
  y += headerH + 50;
  ctx.font = body.font;
  ctx.fillStyle = COLOR.ink;
  const bodyRtl = isRtlText(leaf.body);
  ctx.direction = bodyRtl ? "rtl" : "ltr";
  ctx.textAlign = bodyRtl ? "right" : "left";
  const bodyX = bodyRtl ? card.x + card.w - card.pad : card.x + card.pad;
  for (const line of body.lines) {
    y += body.lineHeight;
    ctx.fillText(line, bodyX, y - body.lineHeight * 0.3);
  }
  ctx.direction = texts.dir;

  // Card footer: who wrote it, and where.
  y += 50;
  text(ctx, `${leaf.author} · ${leaf.cityName}`, start, y + 44, `400 38px ${fonts.sans}`, COLOR.muted, startAlign);

  // Bottom: the question, and the site's address on a green pill.
  text(ctx, texts.question, W / 2, 1650, `500 56px ${fonts.naskh}`, COLOR.ink, "center");
  ctx.font = `600 40px ${fonts.sans}`;
  const pillW = Math.min(W - 160, ctx.measureText(texts.cta).width + 120);
  const pill = new Path2D();
  pill.roundRect(W / 2 - pillW / 2, 1710, pillW, 100, 50);
  ctx.fillStyle = COLOR.ink;
  ctx.fill(pill);
  text(ctx, texts.cta, W / 2, 1774, ctx.font, COLOR.page, "center");

  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("No image"))), "image/png"),
  );
}

/** Like dir="auto": the first letter decides. Hebrew and Arabic letters read right to left. */
function isRtlText(value: string): boolean {
  const letter = value.match(/\p{L}/u)?.[0] ?? "";
  return /[\p{Script=Arabic}\p{Script=Hebrew}]/u.test(letter);
}

/** A next/font family list, such as "'Noto Naskh Arabic', 'Noto Naskh Arabic Fallback'". */
function cssFont(variable: string, fallback: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(variable).trim() || fallback;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  const image = new Image();
  image.src = src;
  return image.decode().then(() => image);
}

function text(
  ctx: CanvasRenderingContext2D,
  value: string,
  x: number,
  y: number,
  font: string,
  color: string,
  align: CanvasTextAlign,
) {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.fillText(value, x, y);
}

/** The biggest font size (76 down to 40) that fits the text in the card. */
function fitBody(ctx: CanvasRenderingContext2D, body: string, width: number, family: string) {
  const maxHeight = 820;
  let size = 76;
  for (; ; size -= 4) {
    const font = `500 ${size}px ${family}`;
    ctx.font = font;
    const lines = wrap(ctx, body, width);
    const lineHeight = Math.round(size * 1.7);
    if (lines.length * lineHeight <= maxHeight || size <= 40) {
      return { font, lines, lineHeight, height: lines.length * lineHeight };
    }
  }
}

/** Splits text into lines that fit the width. Keeps the writer's own line breaks. */
function wrap(ctx: CanvasRenderingContext2D, value: string, width: number): string[] {
  const lines: string[] = [];
  for (const paragraph of value.split(/\n+/)) {
    let line = "";
    for (const word of paragraph.split(/\s+/).filter(Boolean)) {
      const next = line ? `${line} ${word}` : word;
      if (ctx.measureText(next).width <= width) {
        line = next;
        continue;
      }
      if (line) lines.push(line);
      line = word;
      // A word wider than the card (a long link): cut it into pieces.
      while (ctx.measureText(line).width > width) {
        let cut = line.length - 1;
        while (cut > 1 && ctx.measureText(line.slice(0, cut)).width > width) cut--;
        lines.push(line.slice(0, cut));
        line = line.slice(cut);
      }
    }
    if (line) lines.push(line);
  }
  return lines;
}

/** The faint veins of LeafVeins (a 400 × 600 drawing), stretched over the card. */
function drawVeins(ctx: CanvasRenderingContext2D, clip: Path2D, x: number, y: number, w: number, h: number, color: string) {
  ctx.save();
  ctx.clip(clip);
  ctx.translate(x, y);
  ctx.scale(w / 400, h / 600);
  ctx.globalAlpha = 0.07;
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  ctx.stroke(new Path2D("M30 580C150 420 260 230 380 20"));
  for (const f of [0.18, 0.34, 0.5, 0.66, 0.82]) {
    const vx = 30 + 350 * f;
    const vy = 580 - 560 * f;
    ctx.stroke(new Path2D(`M${vx} ${vy}C${vx - 60} ${vy - 30} ${vx - 120} ${vy - 40} ${vx - 170} ${vy - 20}`));
    ctx.stroke(new Path2D(`M${vx} ${vy}C${vx + 30} ${vy + 50} ${vx + 50} ${vy + 100} ${vx + 50} ${vy + 150}`));
  }
  ctx.restore();
}

/** The same drawings as KindIcon (a 40 × 40 drawing centred on 0,0). */
function drawKindIcon(ctx: CanvasRenderingContext2D, kind: LeafKind, cx: number, cy: number, size: number) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(size / 40, size / 40);
  ctx.lineCap = "round";
  if (kind === "wish") {
    ctx.fillStyle = KIND.wish.ink;
    ctx.fill(new Path2D("M0 12C-10 2-8-12 0-16 8-12 10 2 0 12z"));
    ctx.globalAlpha = 0.6;
    ctx.strokeStyle = COLOR.page;
    ctx.lineWidth = 1;
    ctx.stroke(new Path2D("M0 10V-12"));
  } else if (kind === "need") {
    const bud = new Path2D("M0-13C7-6 8 4 0 9-8 4-7-6 0-13z");
    ctx.fillStyle = COLOR.needBud;
    ctx.fill(bud);
    ctx.strokeStyle = COLOR.ink;
    ctx.lineWidth = 1.6;
    ctx.stroke(bud);
    ctx.stroke(new Path2D("M-5 9C-2 13 2 13 5 9"));
  } else {
    ctx.fillStyle = COLOR.card;
    ctx.strokeStyle = COLOR.ink;
    ctx.lineWidth = 1.4;
    for (const angle of [0, 72, 144, 216, 288]) {
      ctx.save();
      ctx.rotate((angle * Math.PI) / 180);
      ctx.beginPath();
      ctx.ellipse(0, -8, 5, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = COLOR.leaf;
    ctx.beginPath();
    ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
