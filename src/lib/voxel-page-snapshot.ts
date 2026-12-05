/**
 * Repaints the visible viewport from what the DOM reports (backgrounds, gradients, background
 * images, borders, images, canvases, inline SVG and text drawn word by word in the page's own
 * fonts) into a canvas, without a screenshot library. The voxel transition maps this image onto
 * the cube faces, so a resting wall of cubes looks like the page itself.
 *
 * Besides the image it returns per-cell data at voxel resolution: the average color (for cube
 * sides), how many painted layers stack there (depth) and how busy the cell is (detail), which
 * order the teardown and the rebuild.
 */

export type PageSnapshot = {
  cols: number;
  rows: number;
  /** Image of the grid area (cols × cell by rows × cell CSS px) at `scale` texels per CSS px. */
  image: HTMLCanvasElement;
  /** sRGB 0–1, three floats per cell, row-major from the top-left. */
  average: Float32Array;
  /** 0–1 per cell: painted layers stacked there (page, panel, card, ...). */
  depth: Float32Array;
  /** 0–1 per cell: color variation inside the cell (text, icons, edges). */
  detail: Float32Array;
};

type Rgba = { r: number; g: number; b: number; a: number };
type Op = { media: boolean; draw: (ctx: CanvasRenderingContext2D) => void };

const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE", "HEAD", "META", "LINK", "BR", "WBR"]);
const COLOR_RE = /rgba?\([^)]*\)/g;
const URL_RE = /url\(["']?([^"')]+)["']?\)/;
const WORD_RE = /\S+/g;
const TEXT_BUDGET_MS = 260;
const LOAD_TIMEOUT_MS = 350;
const MAX_SVGS = 140;
const MAX_SVG_NODES = 700;
const SUB = 4;

export function parseColor(value: string | null | undefined): Rgba | null {
  if (!value) return null;
  const match = /rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+%?))?\s*\)/.exec(value);
  if (!match) return null;
  let a = match[4] === undefined ? 1 : parseFloat(match[4]);
  if (match[4]?.endsWith("%")) a /= 100;
  const r = +match[1], g = +match[2], b = +match[3];
  if (![r, g, b, a].every(Number.isFinite)) return null;
  return { r, g, b, a };
}

function css({ r, g, b, a }: Rgba, alpha = 1) {
  return `rgba(${r},${g},${b},${a * alpha})`;
}

function cornerRadius(style: CSSStyleDeclaration, w: number, h: number) {
  const value = parseFloat(style.borderTopLeftRadius);
  return Number.isFinite(value) ? Math.max(0, Math.min(value, w / 2, h / 2)) : 0;
}

function sameOrigin(src: string) {
  if (!src) return false;
  if (src.startsWith("data:") || src.startsWith("blob:")) return true;
  try {
    return new URL(src, location.href).origin === location.origin;
  } catch {
    return false;
  }
}

function transformText(text: string, mode: string) {
  if (mode === "uppercase") return text.toUpperCase();
  if (mode === "lowercase") return text.toLowerCase();
  if (mode === "capitalize") return text.charAt(0).toUpperCase() + text.slice(1);
  return text;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const image = new Image();
    const timer = window.setTimeout(() => resolve(null), LOAD_TIMEOUT_MS);
    image.decoding = "async";
    image.onload = () => {
      window.clearTimeout(timer);
      resolve(image);
    };
    image.onerror = () => {
      window.clearTimeout(timer);
      resolve(null);
    };
    image.src = src;
  });
}

/** Inline SVG → standalone data URL with computed paint inlined (class-based styles survive). */
function serializeSvg(svg: SVGSVGElement, width: number, height: number): string | null {
  const source = svg.querySelectorAll("*");
  if (source.length > MAX_SVG_NODES) return null;
  const clone = svg.cloneNode(true) as SVGSVGElement;
  const copies = clone.querySelectorAll("*");
  const rootStyle = getComputedStyle(svg);
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  clone.setAttribute("width", String(width));
  clone.setAttribute("height", String(height));
  clone.setAttribute("style", `color:${rootStyle.color};fill:${rootStyle.fill};stroke:${rootStyle.stroke}`);
  source.forEach((node, i) => {
    const copy = copies[i];
    if (!copy) return;
    const s = getComputedStyle(node);
    if (s.display === "none" || s.visibility === "hidden") {
      copy.setAttribute("style", "display:none");
      return;
    }
    copy.setAttribute(
      "style",
      `fill:${s.fill};fill-opacity:${s.fillOpacity};stroke:${s.stroke};stroke-width:${s.strokeWidth};` +
        `stroke-opacity:${s.strokeOpacity};opacity:${s.opacity};color:${s.color};stop-color:${s.stopColor};stop-opacity:${s.stopOpacity}`,
    );
  });
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(clone))}`;
}

function drawFitted(
  ctx: CanvasRenderingContext2D,
  image: CanvasImageSource & { width: number; height: number },
  rect: DOMRect,
  fit: string,
) {
  const iw = (image as HTMLImageElement).naturalWidth || image.width;
  const ih = (image as HTMLImageElement).naturalHeight || image.height;
  if (!iw || !ih) return;
  if (fit !== "cover" && fit !== "contain") {
    ctx.drawImage(image, rect.left, rect.top, rect.width, rect.height);
    return;
  }
  const s = fit === "cover" ? Math.max(rect.width / iw, rect.height / ih) : Math.min(rect.width / iw, rect.height / ih);
  const w = iw * s, h = ih * s;
  ctx.save();
  ctx.beginPath();
  ctx.rect(rect.left, rect.top, rect.width, rect.height);
  ctx.clip();
  ctx.drawImage(image, rect.left + (rect.width - w) / 2, rect.top + (rect.height - h) / 2, w, h);
  ctx.restore();
}

function pageBackground(): Rgba {
  for (const element of [document.body, document.documentElement]) {
    const color = parseColor(getComputedStyle(element).backgroundColor);
    if (color && color.a > 0) return { ...color, a: 1 };
  }
  const token = getComputedStyle(document.documentElement).getPropertyValue("--background").trim();
  return parseColor(token) ?? { r: 11, g: 16, b: 34, a: 1 };
}

/**
 * @param cell CSS px per voxel.
 * @param scale texels per CSS px of the returned image.
 * @param exclude the transition overlay, never captured.
 */
export async function snapshotViewport(
  cols: number,
  rows: number,
  cell: number,
  scale: number,
  exclude?: Element | null,
): Promise<PageSnapshot> {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const image = document.createElement("canvas");
  image.width = Math.round(cols * cell * scale);
  image.height = Math.round(rows * cell * scale);
  const ctx = image.getContext("2d", { willReadFrequently: false });
  const depthCanvas = document.createElement("canvas");
  depthCanvas.width = cols;
  depthCanvas.height = rows;
  const dctx = depthCanvas.getContext("2d", { willReadFrequently: true });
  const average = new Float32Array(cols * rows * 3).fill(.05);
  const depth = new Float32Array(cols * rows);
  const detail = new Float32Array(cols * rows);
  if (!ctx || !dctx) return { cols, rows, image, average, depth, detail };

  dctx.fillStyle = "#000";
  dctx.fillRect(0, 0, cols, rows);
  dctx.setTransform(1 / cell, 0, 0, 1 / cell, 0, 0);

  // 1. Read the DOM once, in paint order, into drawing operations. Fixed and sticky layers
  //    (header, toasts) are collected separately and painted last, as the browser does.
  const ops: Op[] = [];
  const loads: Promise<unknown>[] = [];
  const deferred: { element: Element; level: number }[] = [];
  const range = document.createRange();
  const started = performance.now();
  let svgCount = 0;

  const visit = (element: Element, level: number, allowDefer: boolean) => {
    if (element === exclude || SKIP_TAGS.has(element.tagName)) return;
    const checkable = element as Element & { checkVisibility?: (options?: object) => boolean };
    if (checkable.checkVisibility && !checkable.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return;
    const style = getComputedStyle(element);
    if (style.display === "none") return;
    if (allowDefer && (style.position === "fixed" || style.position === "sticky")) {
      deferred.push({ element, level });
      return;
    }
    const rect = element.getBoundingClientRect();
    const onScreen = rect.width > 0 && rect.height > 0 && rect.right > 0 && rect.bottom > 0 && rect.left < vw && rect.top < vh;
    let painted = false;
    if (onScreen) {
      const opacity = Math.max(0, Math.min(1, parseFloat(style.opacity) || 0));
      const r = cornerRadius(style, rect.width, rect.height);
      const background = parseColor(style.backgroundColor);
      if (background && background.a > .02) {
        ops.push({
          media: false,
          draw: (c) => {
            c.fillStyle = css(background, opacity);
            c.beginPath();
            c.roundRect(rect.left, rect.top, rect.width, rect.height, r);
            c.fill();
          },
        });
        painted = background.a * opacity > .35;
      }
      const backgroundImage = style.backgroundImage;
      if (backgroundImage.includes("gradient")) {
        const stops = (backgroundImage.match(COLOR_RE) ?? []).map(parseColor).filter((c): c is Rgba => Boolean(c));
        if (stops.length) {
          const radial = backgroundImage.trimStart().startsWith("radial");
          ops.push({
            media: false,
            draw: (c) => {
              const gradient = radial
                ? c.createRadialGradient(
                    rect.left + rect.width / 2, rect.top + rect.height / 2, 0,
                    rect.left + rect.width / 2, rect.top + rect.height / 2, Math.max(rect.width, rect.height) / 2,
                  )
                : c.createLinearGradient(rect.left, rect.top, rect.left + rect.width * .3, rect.bottom);
              stops.forEach((stop, i) => gradient.addColorStop(stops.length === 1 ? 0 : i / (stops.length - 1), css(stop, opacity)));
              c.fillStyle = gradient;
              c.beginPath();
              c.roundRect(rect.left, rect.top, rect.width, rect.height, r);
              c.fill();
            },
          });
          painted = painted || stops.some((stop) => stop.a * opacity > .35);
        }
      }
      const url = URL_RE.exec(backgroundImage)?.[1];
      if (url && sameOrigin(url)) {
        let loaded: HTMLImageElement | null = null;
        loads.push(loadImage(new URL(url, location.href).href).then((img) => (loaded = img)));
        const fit = style.backgroundSize;
        ops.push({
          media: true,
          draw: (c) => {
            if (!loaded) return;
            c.globalAlpha = opacity;
            drawFitted(c, loaded, rect, fit);
            c.globalAlpha = 1;
          },
        });
        painted = true;
      }
      const borderWidth = parseFloat(style.borderTopWidth);
      const border = parseColor(style.borderTopColor);
      if (borderWidth > 0 && border && border.a > .05 && style.borderTopStyle !== "none") {
        ops.push({
          media: false,
          draw: (c) => {
            c.strokeStyle = css(border, opacity);
            c.lineWidth = borderWidth;
            c.beginPath();
            c.roundRect(
              rect.left + borderWidth / 2, rect.top + borderWidth / 2,
              Math.max(0, rect.width - borderWidth), Math.max(0, rect.height - borderWidth),
              Math.max(0, r - borderWidth / 2),
            );
            c.stroke();
          },
        });
      }
      if (element instanceof HTMLImageElement && element.complete && element.naturalWidth && sameOrigin(element.currentSrc || element.src)) {
        const fit = style.objectFit;
        ops.push({ media: true, draw: (c) => { c.globalAlpha = opacity; drawFitted(c, element, rect, fit); c.globalAlpha = 1; } });
        painted = true;
      } else if (element instanceof HTMLCanvasElement && element.width && element.height) {
        ops.push({ media: true, draw: (c) => { c.globalAlpha = opacity; c.drawImage(element, rect.left, rect.top, rect.width, rect.height); c.globalAlpha = 1; } });
        painted = true;
      } else if (element instanceof HTMLVideoElement && element.readyState >= 2 && sameOrigin(element.currentSrc)) {
        const fit = style.objectFit;
        ops.push({ media: true, draw: (c) => { c.globalAlpha = opacity; drawFitted(c, element, rect, fit); c.globalAlpha = 1; } });
        painted = true;
      } else if (element instanceof SVGSVGElement && svgCount < MAX_SVGS) {
        const source = serializeSvg(element, rect.width, rect.height);
        if (source) {
          svgCount++;
          let loaded: HTMLImageElement | null = null;
          loads.push(loadImage(source).then((img) => (loaded = img)));
          ops.push({ media: true, draw: (c) => { if (loaded) { c.globalAlpha = opacity; c.drawImage(loaded, rect.left, rect.top, rect.width, rect.height); c.globalAlpha = 1; } } });
        }
      }
      if (painted) {
        const shade = Math.min(255, 40 + level * 52);
        dctx.fillStyle = `rgb(${shade},${shade},${shade})`;
        dctx.fillRect(rect.left, rect.top, rect.width, rect.height);
      }
      const text = parseColor(style.color);
      if (text && text.a > .05) collectText(element, style, text, opacity);
    }
    if (element instanceof SVGSVGElement || element instanceof HTMLImageElement || element instanceof HTMLCanvasElement) return;
    const nextLevel = painted ? level + 1 : level;
    for (const child of element.children) visit(child, nextLevel, allowDefer);
  };

  // Text: one fillText per word in the element's computed font, so headings and labels stay
  // readable on the cubes. Past the time budget, words fall back to solid bars.
  function collectText(element: Element, style: CSSStyleDeclaration, color: Rgba, opacity: number) {
    const font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const spacing = style.letterSpacing;
    const mode = style.textTransform;
    const strokeWidth = parseFloat(style.getPropertyValue("-webkit-text-stroke-width")) || 0;
    const strokeColor = parseColor(style.getPropertyValue("-webkit-text-stroke-color"));
    const fill = css(color, opacity);
    for (const node of element.childNodes) {
      if (node.nodeType !== Node.TEXT_NODE) continue;
      const content = node.textContent ?? "";
      if (!content.trim()) continue;
      for (const match of content.matchAll(WORD_RE)) {
        const start = match.index ?? 0;
        range.setStart(node, start);
        range.setEnd(node, start + match[0].length);
        const rects = range.getClientRects();
        if (!rects.length) continue;
        const first = rects[0];
        if (first.bottom < 0 || first.top > vh) continue;
        const word = transformText(match[0], mode);
        if (rects.length > 1 || performance.now() - started > TEXT_BUDGET_MS) {
          const boxes = Array.from(rects);
          ops.push({
            media: false,
            draw: (c) => {
              c.fillStyle = fill;
              for (const box of boxes) c.fillRect(box.left, box.top + box.height * .26, box.width, box.height * .48);
            },
          });
          continue;
        }
        ops.push({
          media: false,
          draw: (c) => {
            c.font = font;
            if ("letterSpacing" in c) (c as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = spacing === "normal" ? "0px" : spacing;
            c.textBaseline = "middle";
            const y = first.top + first.height / 2;
            if (strokeWidth > 0 && strokeColor && strokeColor.a > .05) {
              c.lineJoin = "round";
              c.lineWidth = strokeWidth * 2;
              c.strokeStyle = css(strokeColor, opacity);
              c.strokeText(word, first.left, y, first.width + 2);
            }
            c.fillStyle = fill;
            c.fillText(word, first.left, y, first.width + 2);
          },
        });
      }
    }
  }

  for (const child of document.body.children) visit(child, 0, true);
  for (const { element, level } of deferred) visit(element, level + 1, false);

  // 2. Wait (briefly) for background images and SVG rasters, then paint.
  await Promise.all(loads);
  const paint = (withMedia: boolean) => {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = css(pageBackground());
    ctx.fillRect(0, 0, image.width, image.height);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    for (const op of ops) {
      if (op.media && !withMedia) continue;
      try {
        op.draw(ctx);
      } catch {
        // A single unreadable source must not cost the rest of the page.
      }
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  };

  // 3. Per-cell statistics from a SUB×SUB sample grid inside each cell.
  const sampler = document.createElement("canvas");
  sampler.width = cols * SUB;
  sampler.height = rows * SUB;
  const sctx = sampler.getContext("2d", { willReadFrequently: true });
  let pixels: Uint8ClampedArray | null = null;
  paint(true);
  if (sctx) {
    sctx.imageSmoothingQuality = "high";
    try {
      sctx.drawImage(image, 0, 0, sampler.width, sampler.height);
      pixels = sctx.getImageData(0, 0, sampler.width, sampler.height).data;
    } catch {
      // Tainted by a cross-origin source after all: repaint without media.
      paint(false);
      try {
        sctx.clearRect(0, 0, sampler.width, sampler.height);
        sctx.drawImage(image, 0, 0, sampler.width, sampler.height);
        pixels = sctx.getImageData(0, 0, sampler.width, sampler.height).data;
      } catch {
        pixels = null;
      }
    }
  }
  if (pixels) {
    const stride = cols * SUB;
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        let r = 0, g = 0, b = 0, l = 0, l2 = 0;
        for (let sy = 0; sy < SUB; sy++) {
          for (let sx = 0; sx < SUB; sx++) {
            const p = ((row * SUB + sy) * stride + col * SUB + sx) * 4;
            const pr = pixels[p] / 255, pg = pixels[p + 1] / 255, pb = pixels[p + 2] / 255;
            r += pr; g += pg; b += pb;
            const lum = .2126 * pr + .7152 * pg + .0722 * pb;
            l += lum; l2 += lum * lum;
          }
        }
        const n = SUB * SUB;
        const i = row * cols + col;
        average[i * 3] = r / n;
        average[i * 3 + 1] = g / n;
        average[i * 3 + 2] = b / n;
        const variance = Math.max(0, l2 / n - (l / n) ** 2);
        detail[i] = Math.min(1, Math.sqrt(variance) * 5);
      }
    }
  }
  const depthPixels = dctx.getImageData(0, 0, cols, rows).data;
  for (let i = 0; i < cols * rows; i++) depth[i] = depthPixels[i * 4] / 255;
  return { cols, rows, image, average, depth, detail };
}
