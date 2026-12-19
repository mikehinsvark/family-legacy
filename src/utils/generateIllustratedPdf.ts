import {
  PDFDocument,
  rgb,
  pushGraphicsState,
  popGraphicsState,
  moveTo,
  lineTo,
  appendBezierCurve,
  closePath,
  clip,
  endPath,
  rectangle,
  setFillingColor,
  setStrokingColor,
  setLineWidth,
  fill,
  stroke,
  fillAndStroke,
  type PDFPage,
  type PDFFont,
  type PDFImage,
  type RGB,
} from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import {
  BUILD_PHASES,
  CAUTIONARY_TALES,
  type CauseCategory,
  type LegacyFormState,
} from '../data/legacyData';
import {
  buildIllustratedReportModel,
  type IllustratedReportModel,
} from './reportContent';

const PAGE_W = 612;
const PAGE_H = 792;
const MARGIN_X = 36;
const CONTENT_W = PAGE_W - MARGIN_X * 2; // 540
const BANNER_H = 144;
const FOOTER_H = 38;
const KAPPA = 0.5522847498;

function hex(h: string): RGB {
  const clean = h.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return rgb(r, g, b);
}

const C = {
  navy: hex('#061d35'),
  navyCard: hex('#0c2e4a'),
  navyCardBorder: hex('#254964'),
  gold: hex('#d6a84b'),
  goldLight: hex('#f0daa5'),
  cream: hex('#fbf3e2'),
  teal: hex('#087e79'),
  tealBadge: hex('#27856f'),
  tealBright: hex('#7fdbd2'),
  tealNum: hex('#22bcbb'),
  tealSoft: hex('#e8f5f1'),
  blue: hex('#315f9a'),
  blueSoft: hex('#e9f2fc'),
  purple: hex('#7558ad'),
  purpleLight: hex('#b9a5ee'),
  purpleSoft: hex('#f0ebfa'),
  slate: hex('#526a7e'),
  slateSoft: hex('#f3f7fa'),
  ink: hex('#143047'),
  inkMuted: hex('#31536a'),
  inkFaint: hex('#6c8095'),
  rowTint: hex('#f0f6f7'),
  rowBorder: hex('#d9e5ec'),
  bannerSub: hex('#c7d9e6'),
  footerMid: hex('#9ab3c7'),
  white: hex('#ffffff'),
};

interface FontSet {
  serifBold: PDFFont;
  serifItalic: PDFFont;
  sans: PDFFont;
  sansSemi: PDFFont;
  sansBold: PDFFont;
}

const assetCache = new Map<string, Uint8Array>();

async function fetchAssetBytes(url: string): Promise<Uint8Array> {
  if (url.startsWith('data:')) {
    const base64 = url.split(',')[1] || '';
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  }
  const cached = assetCache.get(url);
  if (cached) return cached;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to fetch report asset: ${url} (${res.status})`);
  }
  const buf = new Uint8Array(await res.arrayBuffer());
  assetCache.set(url, buf);
  return buf;
}

async function embedImageFromUrl(pdfDoc: PDFDocument, url: string): Promise<PDFImage> {
  const bytes = await fetchAssetBytes(url);
  const isPng =
    (bytes.length >= 4 &&
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47) ||
    url.startsWith('data:image/png');
  return isPng ? pdfDoc.embedPng(bytes) : pdfDoc.embedJpg(bytes);
}

/** Convert top-down coordinates to PDF bottom-left Y */
function yBottom(top: number, height = 0): number {
  return PAGE_H - top - height;
}

/** Safe text sanitizer ensuring every glyph can be encoded by our embedded TTF fonts */
function safeText(font: PDFFont, raw: string): string {
  const normalized = raw
    .replace(/\r\n/g, '\n')
    .replace(/\t/g, ' ')
    .replace(/\u00a0/g, ' ')
    .replace(/[\u200b-\u200d\ufeff]/g, '');
  let out = '';
  for (const ch of normalized) {
    if (ch === '\n') {
      out += ' ';
      continue;
    }
    try {
      font.widthOfTextAtSize(ch, 10);
      out += ch;
    } catch {
      // Skip unsupported emojis / exotic glyphs gracefully
    }
  }
  return out;
}

function measure(font: PDFFont, text: string, size: number): number {
  return font.widthOfTextAtSize(safeText(font, text), size);
}

function wrapText(font: PDFFont, rawText: string, size: number, maxWidth: number): string[] {
  const clean = safeText(font, rawText).trim();
  if (!clean) return [];
  const words = clean.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      // Handle overly long single word gracefully
      if (font.widthOfTextAtSize(word, size) > maxWidth) {
        let chunk = '';
        for (const ch of word) {
          if (font.widthOfTextAtSize(chunk + ch, size) <= maxWidth) {
            chunk += ch;
          } else {
            if (chunk) lines.push(chunk);
            chunk = ch;
          }
        }
        current = chunk;
      } else {
        current = word;
      }
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawTextTop(
  page: PDFPage,
  text: string,
  x: number,
  top: number,
  opts: { font: PDFFont; size: number; color: RGB; align?: 'left' | 'center' | 'right'; maxWidth?: number }
) {
  const clean = safeText(opts.font, text);
  if (!clean) return;
  let drawX = x;
  if (opts.align === 'center' && opts.maxWidth !== undefined) {
    const w = opts.font.widthOfTextAtSize(clean, opts.size);
    drawX = x + (opts.maxWidth - w) / 2;
  } else if (opts.align === 'right' && opts.maxWidth !== undefined) {
    const w = opts.font.widthOfTextAtSize(clean, opts.size);
    drawX = x + opts.maxWidth - w;
  }
  // Baseline positioned cleanly below top edge (~0.82 * fontSize)
  const baselineY = PAGE_H - top - opts.size * 0.82;
  page.drawText(clean, {
    x: drawX,
    y: baselineY,
    font: opts.font,
    size: opts.size,
    color: opts.color,
  });
}

function drawWrappedBlock(
  page: PDFPage,
  text: string,
  x: number,
  top: number,
  maxWidth: number,
  opts: {
    font: PDFFont;
    size: number;
    lineHeight: number;
    color: RGB;
    align?: 'left' | 'center' | 'right';
    maxLines?: number;
  }
): number {
  let lines = wrapText(opts.font, text, opts.size, maxWidth);
  if (opts.maxLines && lines.length > opts.maxLines) {
    lines = lines.slice(0, opts.maxLines);
    const last = lines[lines.length - 1];
    lines[lines.length - 1] = last.length > 3 ? `${last.slice(0, -1).trimEnd()}…` : last;
  }
  let curTop = top;
  for (const line of lines) {
    drawTextTop(page, line, x, curTop, {
      font: opts.font,
      size: opts.size,
      color: opts.color,
      align: opts.align,
      maxWidth,
    });
    curTop += opts.lineHeight;
  }
  return curTop;
}

/** Auto-fitting multi-paragraph drawer that slightly scales down if user entered long text */
function drawParagraphsAutoFit(
  page: PDFPage,
  paragraphs: string[],
  x: number,
  top: number,
  maxWidth: number,
  maxHeight: number,
  opts: { font: PDFFont; baseSize: number; minSize?: number; color: RGB; paraGap?: number }
): number {
  const minSize = opts.minSize ?? 7.8;
  let size = opts.baseSize;
  let paraGap = opts.paraGap ?? 9;

  while (size >= minSize) {
    const lh = size * 1.44;
    let totalH = 0;
    const wrapped = paragraphs.map((p) => wrapText(opts.font, p, size, maxWidth));
    wrapped.forEach((lines, idx) => {
      totalH += lines.length * lh;
      if (idx < wrapped.length - 1) totalH += paraGap;
    });
    if (totalH <= maxHeight || size <= minSize + 0.1) {
      let curTop = top;
      wrapped.forEach((lines, idx) => {
        for (const line of lines) {
          if (curTop + lh > top + maxHeight + 4) break;
          drawTextTop(page, line, x, curTop, {
            font: opts.font,
            size,
            color: opts.color,
          });
          curTop += lh;
        }
        if (idx < wrapped.length - 1) curTop += paraGap;
      });
      return curTop;
    }
    size -= 0.35;
    paraGap = Math.max(5.5, paraGap - 0.6);
  }
  return top;
}

function roundedRectPathOps(x: number, y: number, w: number, h: number, radius: number) {
  const r = Math.max(0, Math.min(radius, w / 2, h / 2));
  const c = r * KAPPA;
  return [
    moveTo(x + r, y),
    lineTo(x + w - r, y),
    appendBezierCurve(x + w - r + c, y, x + w, y + r - c, x + w, y + r),
    lineTo(x + w, y + h - r),
    appendBezierCurve(x + w, y + h - r + c, x + w - r + c, y + h, x + w - r, y + h),
    lineTo(x + r, y + h),
    appendBezierCurve(x + r - c, y + h, x, y + h - r + c, x, y + h - r),
    lineTo(x, y + r),
    appendBezierCurve(x, y + r - c, x + r - c, y, x + r, y),
    closePath(),
  ];
}

function drawRoundedRectTop(
  page: PDFPage,
  x: number,
  top: number,
  w: number,
  h: number,
  r: number,
  style: { fill?: RGB; border?: RGB; borderWidth?: number }
) {
  const y = yBottom(top, h);
  const ops = [pushGraphicsState(), ...roundedRectPathOps(x, y, w, h, r)];
  if (style.fill) ops.push(setFillingColor(style.fill));
  if (style.border) {
    ops.push(setStrokingColor(style.border));
    ops.push(setLineWidth(style.borderWidth ?? 0.8));
  }
  if (style.fill && style.border) {
    ops.push(fillAndStroke());
  } else if (style.fill) {
    ops.push(fill());
  } else if (style.border) {
    ops.push(stroke());
  }
  ops.push(popGraphicsState());
  page.pushOperators(...ops);
}

/** Left accent bar clipped neatly to a rounded card */
function drawAccentCard(
  page: PDFPage,
  x: number,
  top: number,
  w: number,
  h: number,
  bg: RGB,
  accentBar: RGB,
  radius = 7
) {
  drawRoundedRectTop(page, x, top, w, h, radius, { fill: bg });
  const y = yBottom(top, h);
  page.pushOperators(
    pushGraphicsState(),
    ...roundedRectPathOps(x, y, w, h, radius),
    clip(),
    endPath()
  );
  page.drawRectangle({
    x,
    y,
    width: 4.5,
    height: h,
    color: accentBar,
  });
  page.pushOperators(popGraphicsState());
}

/** Cover-cropped image placement (never distorts, biases upper-center to keep faces intact) */
function drawCoverImageTop(
  page: PDFPage,
  img: PDFImage,
  x: number,
  top: number,
  w: number,
  h: number,
  radius = 0
) {
  const y = yBottom(top, h);
  const scale = Math.max(w / img.width, h / img.height);
  const drawW = img.width * scale;
  const drawH = img.height * scale;
  const drawX = x - (drawW - w) / 2;
  // Bias 32% from top (68% from bottom) so portrait faces are never clipped
  const drawY = y - (drawH - h) * 0.68;

  if (radius > 0) {
    page.pushOperators(
      pushGraphicsState(),
      ...roundedRectPathOps(x, y, w, h, radius),
      clip(),
      endPath()
    );
  } else {
    page.pushOperators(pushGraphicsState(), rectangle(x, y, w, h), clip(), endPath());
  }

  page.drawImage(img, { x: drawX, y: drawY, width: drawW, height: drawH });
  page.pushOperators(popGraphicsState());
}

/** Draw crisp vector right arrow (→) */
function drawRightArrow(page: PDFPage, x: number, centerTop: number, length: number, color: RGB) {
  const y = PAGE_H - centerTop;
  const tipX = x + length;
  page.pushOperators(
    pushGraphicsState(),
    setStrokingColor(color),
    setLineWidth(1.5),
    moveTo(x, y),
    lineTo(tipX, y),
    moveTo(tipX - 5, y + 4),
    lineTo(tipX, y),
    lineTo(tipX - 5, y - 4),
    stroke(),
    popGraphicsState()
  );
}

/** Draw crisp vector down arrow (↓) */
function drawDownArrow(page: PDFPage, centerX: number, top: number, length: number, color: RGB) {
  const yStart = PAGE_H - top;
  const yEnd = yStart - length;
  page.pushOperators(
    pushGraphicsState(),
    setStrokingColor(color),
    setLineWidth(1.6),
    moveTo(centerX, yStart),
    lineTo(centerX, yEnd),
    moveTo(centerX - 4.2, yEnd + 4.5),
    lineTo(centerX, yEnd),
    lineTo(centerX + 4.2, yEnd + 4.5),
    stroke(),
    popGraphicsState()
  );
}

function drawSectionEyebrow(
  page: PDFPage,
  fonts: FontSet,
  label: string,
  top: number,
  color: RGB,
  x = MARGIN_X
) {
  page.drawRectangle({
    x,
    y: yBottom(top + 4, 2.2),
    width: 22,
    height: 2.2,
    color,
  });
  drawTextTop(page, label.toUpperCase(), x + 30, top, {
    font: fonts.sansBold,
    size: 8.3,
    color,
  });
}

function drawGoldQuoteBox(page: PDFPage, fonts: FontSet, quote: string, top: number, width = 524) {
  const x = (PAGE_W - width) / 2;
  const lines = wrapText(fonts.serifItalic, quote, 15.8, width - 24);
  const lineH = 22;
  const padY = 14;
  const boxH = padY * 2 + lines.length * lineH;

  // Top gold rule
  page.drawRectangle({
    x,
    y: yBottom(top, 1.2),
    width,
    height: 1.2,
    color: C.gold,
  });

  // Centered italic quote lines
  let curTop = top + padY;
  for (const line of lines) {
    drawTextTop(page, line, x + 12, curTop, {
      font: fonts.serifItalic,
      size: 15.8,
      color: C.navy,
      align: 'center',
      maxWidth: width - 24,
    });
    curTop += lineH;
  }

  // Bottom gold rule
  page.drawRectangle({
    x,
    y: yBottom(top + boxH, 1.2),
    width,
    height: 1.2,
    color: C.gold,
  });

  return top + boxH;
}

function drawSplitBanner(
  page: PDFPage,
  fonts: FontSet,
  opts: {
    eyebrow: string;
    title: string;
    subtitle: string;
    accentBar: RGB;
    photo: PDFImage;
  }
) {
  const leftW = 348;
  const rightW = PAGE_W - leftW;

  // Navy left block
  page.drawRectangle({
    x: 0,
    y: yBottom(0, BANNER_H),
    width: leftW,
    height: BANNER_H,
    color: C.navy,
  });

  // Edge-to-edge right photo
  drawCoverImageTop(page, opts.photo, leftW, 0, rightW, BANNER_H);

  // Full-width bottom accent strip
  page.drawRectangle({
    x: 0,
    y: yBottom(BANNER_H, 4),
    width: PAGE_W,
    height: 4,
    color: opts.accentBar,
  });

  // Text inside left navy block
  drawTextTop(page, opts.eyebrow.toUpperCase(), 32, 23, {
    font: fonts.sansBold,
    size: 8.2,
    color: C.tealBright,
  });

  // Auto-size title if long cause name
  let titleSize = 27.5;
  while (titleSize > 19 && measure(fonts.serifBold, opts.title, titleSize) > leftW - 56) {
    titleSize -= 1.2;
  }
  drawTextTop(page, opts.title, 32, 47, {
    font: fonts.serifBold,
    size: titleSize,
    color: C.white,
  });

  drawWrappedBlock(page, opts.subtitle, 32, 85, leftW - 52, {
    font: fonts.serifItalic,
    size: 11,
    lineHeight: 15,
    color: C.bannerSub,
    maxLines: 2,
  });
}

function drawFooter(
  page: PDFPage,
  fonts: FontSet,
  model: IllustratedReportModel,
  docLabel: string,
  pageNum: number
) {
  const footerTop = PAGE_H - FOOTER_H;

  // Deep navy bar
  page.drawRectangle({
    x: 0,
    y: 0,
    width: PAGE_W,
    height: FOOTER_H,
    color: C.navy,
  });

  // Crisp gold top hairline
  page.drawRectangle({
    x: 0,
    y: FOOTER_H - 1.5,
    width: PAGE_W,
    height: 1.5,
    color: C.gold,
  });

  const numStr = `${String(pageNum).padStart(2, '0')} / ${String(model.totalPages).padStart(2, '0')}`;

  drawTextTop(page, model.foundationNameUpper, 32, footerTop + 14, {
    font: fonts.sansBold,
    size: 7.8,
    color: C.white,
  });
  drawTextTop(page, docLabel, 0, footerTop + 14, {
    font: fonts.sansSemi,
    size: 7.8,
    color: C.footerMid,
    align: 'center',
    maxWidth: PAGE_W,
  });
  drawTextTop(page, numStr, 0, footerTop + 14, {
    font: fonts.sansBold,
    size: 7.8,
    color: C.white,
    align: 'right',
    maxWidth: PAGE_W - 32,
  });
}

function drawCoverPage(
  page: PDFPage,
  fonts: FontSet,
  model: IllustratedReportModel,
  coverImg: PDFImage
) {
  // Full navy background
  page.drawRectangle({ x: 0, y: 0, width: PAGE_W, height: PAGE_H, color: C.navy });

  // Top gold bar
  page.drawRectangle({ x: 0, y: PAGE_H - 6, width: PAGE_W, height: 6, color: C.gold });

  // Top meta bar
  drawTextTop(page, model.foundationNameUpper, 36, 28, {
    font: fonts.sansBold,
    size: 9.2,
    color: C.goldLight,
  });
  drawTextTop(page, model.editionBadge, 0, 27, {
    font: fonts.sansBold,
    size: 8.5,
    color: C.white,
    align: 'right',
    maxWidth: PAGE_W - 36,
  });
  drawTextTop(page, model.editionSubBadge, 0, 40, {
    font: fonts.sans,
    size: 7.6,
    color: C.footerMid,
    align: 'right',
    maxWidth: PAGE_W - 36,
  });

  // Main Cover Title (auto-scale if long family last name)
  let famSize = 39;
  while (famSize > 25 && measure(fonts.serifBold, model.familyLabel, famSize) > CONTENT_W) {
    famSize -= 1.5;
  }
  drawTextTop(page, model.familyLabel, 36, 62, {
    font: fonts.serifBold,
    size: famSize,
    color: C.white,
  });
  drawTextTop(page, 'Legacy', 36, 108, {
    font: fonts.serifBold,
    size: 48,
    color: C.goldLight,
  });
  drawTextTop(page, model.coverTagline, 36, 173, {
    font: fonts.serifItalic,
    size: 13.5,
    color: C.bannerSub,
  });

  // Full-bleed golden-hour cover photo with gold top & bottom borders
  const photoTop = 212;
  const photoH = 318;
  page.drawRectangle({ x: 0, y: yBottom(photoTop, 3.2), width: PAGE_W, height: 3.2, color: C.gold });
  drawCoverImageTop(page, coverImg, 0, photoTop + 3.2, PAGE_W, photoH - 6.4);
  page.drawRectangle({
    x: 0,
    y: yBottom(photoTop + photoH - 3.2, 3.2),
    width: PAGE_W,
    height: 3.2,
    color: C.gold,
  });

  // Founders & mission tagline below photo
  drawTextTop(page, model.foundersFullUpper, 36, 554, {
    font: fonts.sansBold,
    size: 11,
    color: C.goldLight,
  });
  drawWrappedBlock(page, model.coverMissionSummary, 36, 577, CONTENT_W, {
    font: fonts.sans,
    size: 12,
    lineHeight: 18,
    color: C.white,
    maxLines: 2,
  });

  // 3 dark glass document preview cards
  const cardTop = 640;
  const cardH = 82;
  const cardGap = 14;
  const cardW = (CONTENT_W - cardGap * 2) / 3;
  const cards = [
    { num: '01', color: C.tealNum, title: "Founder's Letter", sub: 'The why' },
    { num: '02', color: C.gold, title: 'Charitable Partners', sub: 'The mission' },
    { num: '03', color: C.purpleLight, title: 'Master Blueprint', sub: 'The structure' },
  ];

  cards.forEach((card, i) => {
    const cx = MARGIN_X + i * (cardW + cardGap);
    drawRoundedRectTop(page, cx, cardTop, cardW, cardH, 8, {
      fill: C.navyCard,
      border: C.navyCardBorder,
      borderWidth: 1,
    });
    drawTextTop(page, card.num, cx + 14, cardTop + 12, {
      font: fonts.sansBold,
      size: 9.5,
      color: card.color,
    });
    drawTextTop(page, card.title, cx + 14, cardTop + 31, {
      font: fonts.sansBold,
      size: 11,
      color: C.white,
    });
    drawTextTop(page, card.sub, cx + 14, cardTop + 51, {
      font: fonts.sans,
      size: 9,
      color: C.footerMid,
    });
  });

  // Subtle horizontal divider & brand footer
  page.drawRectangle({
    x: MARGIN_X,
    y: yBottom(742, 0.8),
    width: CONTENT_W,
    height: 0.8,
    color: C.navyCardBorder,
  });
  drawTextTop(page, 'Powered by Dreams Business Resources', MARGIN_X, 755, {
    font: fonts.sans,
    size: 8.5,
    color: C.footerMid,
  });
  drawTextTop(page, 'RenewalsForLife.com', 0, 755, {
    font: fonts.sansSemi,
    size: 8.5,
    color: C.white,
    align: 'right',
    maxWidth: PAGE_W - MARGIN_X,
  });
}

function drawPage2WhyWeBuilt(
  page: PDFPage,
  fonts: FontSet,
  model: IllustratedReportModel,
  foundersImg: PDFImage
) {
  drawSplitBanner(page, fonts, {
    eyebrow: "DOCUMENT 01 / FOUNDER'S LETTER",
    title: 'Why we built this',
    subtitle: `From ${model.foundersFull}, to our family`,
    accentBar: C.teal,
    photo: foundersImg,
  });

  drawSectionEyebrow(page, fonts, 'ON WHY WE BUILT THIS', 169, C.teal);

  const topParas = [model.salutation, ...model.whyBuiltParagraphs];
  drawParagraphsAutoFit(page, topParas, MARGIN_X, 193, CONTENT_W, 172, {
    font: fonts.sans,
    baseSize: 9.7,
    minSize: 8.5,
    color: C.ink,
    paraGap: 8.5,
  });

  drawSectionEyebrow(page, fonts, 'WHERE IT BEGAN', 371, C.teal);

  // 2-column origin stories (left 312pt) + framed portrait photo (right 212pt)
  const leftW = 312;
  const rightX = MARGIN_X + leftW + 16;
  const rightW = CONTENT_W - leftW - 16;
  drawParagraphsAutoFit(page, model.originParagraphs, MARGIN_X, 396, leftW, 184, {
    font: fonts.sans,
    baseSize: 9.5,
    minSize: 7.8,
    color: C.ink,
    paraGap: 9,
  });

  // Framed golden-hour founders portrait
  drawCoverImageTop(page, foundersImg, rightX, 396, rightW, 152, 4);

  // Gold-ruled pull quote
  drawGoldQuoteBox(page, fonts, model.quotePage2, 588);

  drawFooter(page, fonts, model, 'DOCUMENT 01', 2);
}

function drawPage3Calling(
  page: PDFPage,
  fonts: FontSet,
  model: IllustratedReportModel,
  cause1Img: PDFImage,
  cause2Img: PDFImage | null
) {
  drawSplitBanner(page, fonts, {
    eyebrow: "DOCUMENT 01 / FOUNDER'S LETTER",
    title: 'The calling',
    subtitle: model.callingSubtitle,
    accentBar: C.teal,
    photo: cause1Img,
  });

  drawSectionEyebrow(page, fonts, 'THE CALLING', 169, C.teal);

  drawParagraphsAutoFit(page, model.callingParagraphs, MARGIN_X, 193, CONTENT_W, 146, {
    font: fonts.sans,
    baseSize: 9.6,
    minSize: 8.4,
    color: C.ink,
    paraGap: 8,
  });

  // Illustrated Cause Photo Cards
  const cardTop = 349;
  const imgH = 114;
  const bodyH = 66;
  const causes = model.selectedCauses;

  if (causes.length >= 2 && cause2Img) {
    const gap = 14;
    const cw = (CONTENT_W - gap) / 2;

    // Cause #1 (Teal)
    drawCoverImageTop(page, cause1Img, MARGIN_X, cardTop, cw, imgH, 0);
    drawAccentCard(page, MARGIN_X, cardTop + imgH, cw, bodyH, C.tealSoft, C.teal, 0);
    drawTextTop(page, causes[0].shortName, MARGIN_X + 14, cardTop + imgH + 11, {
      font: fonts.sansBold,
      size: 11.5,
      color: C.teal,
    });
    drawWrappedBlock(page, causes[0].cardMotto, MARGIN_X + 14, cardTop + imgH + 31, cw - 24, {
      font: fonts.sans,
      size: 9.2,
      lineHeight: 13.2,
      color: C.ink,
      maxLines: 2,
    });

    // Cause #2 (Royal Blue)
    const c2x = MARGIN_X + cw + gap;
    drawCoverImageTop(page, cause2Img, c2x, cardTop, cw, imgH, 0);
    drawAccentCard(page, c2x, cardTop + imgH, cw, bodyH, C.blueSoft, C.blue, 0);
    drawTextTop(page, causes[1].shortName, c2x + 14, cardTop + imgH + 11, {
      font: fonts.sansBold,
      size: 11.5,
      color: C.blue,
    });
    drawWrappedBlock(page, causes[1].cardMotto, c2x + 14, cardTop + imgH + 31, cw - 24, {
      font: fonts.sans,
      size: 9.2,
      lineHeight: 13.2,
      color: C.ink,
      maxLines: 2,
    });
  } else {
    // Single Cause wide showcase card
    drawCoverImageTop(page, cause1Img, MARGIN_X, cardTop, CONTENT_W, imgH + 8, 0);
    drawAccentCard(page, MARGIN_X, cardTop + imgH + 8, CONTENT_W, bodyH - 8, C.tealSoft, C.teal, 0);
    drawTextTop(page, causes[0].shortName, MARGIN_X + 16, cardTop + imgH + 19, {
      font: fonts.sansBold,
      size: 12,
      color: C.teal,
    });
    drawTextTop(page, causes[0].cardMotto, MARGIN_X + 16, cardTop + imgH + 39, {
      font: fonts.sans,
      size: 9.5,
      color: C.ink,
    });
  }

  drawSectionEyebrow(page, fonts, 'WHAT WE BELIEVE', 547, C.teal);
  drawParagraphsAutoFit(page, [model.beliefsParagraph], MARGIN_X, 571, CONTENT_W, 148, {
    font: fonts.sans,
    baseSize: 9.6,
    minSize: 8.2,
    color: C.ink,
    paraGap: 8,
  });

  drawFooter(page, fonts, model, 'DOCUMENT 01', 3);
}

function drawPage4Stewards(
  page: PDFPage,
  fonts: FontSet,
  model: IllustratedReportModel,
  boardImg: PDFImage
) {
  drawSplitBanner(page, fonts, {
    eyebrow: "DOCUMENT 01 / FOUNDER'S LETTER",
    title: 'A family of stewards',
    subtitle: 'An inheritance with responsibility, not just rights',
    accentBar: C.purple,
    photo: boardImg,
  });

  drawSectionEyebrow(page, fonts, 'WHAT WE EXPECT OF YOU', 169, C.purple);

  drawParagraphsAutoFit(page, model.stewardsOpening, MARGIN_X, 193, CONTENT_W, 74, {
    font: fonts.sans,
    baseSize: 9.7,
    minSize: 8.5,
    color: C.ink,
    paraGap: 8,
  });

  // Custodian vs Steward cards
  const compTop = 278;
  const compH = 74;
  const compGap = 14;
  const compW = (CONTENT_W - compGap) / 2;

  drawAccentCard(page, MARGIN_X, compTop, compW, compH, C.slateSoft, C.slate, 7);
  drawTextTop(page, 'CUSTODIAN', MARGIN_X + 16, compTop + 14, {
    font: fonts.sansBold,
    size: 10.5,
    color: C.slate,
  });
  drawTextTop(page, 'Preserves what has already been built.', MARGIN_X + 16, compTop + 34, {
    font: fonts.sans,
    size: 9.5,
    color: C.ink,
  });

  const sX = MARGIN_X + compW + compGap;
  drawAccentCard(page, sX, compTop, compW, compH, C.tealSoft, C.teal, 7);
  drawTextTop(page, 'STEWARD', sX + 16, compTop + 14, {
    font: fonts.sansBold,
    size: 10.5,
    color: C.teal,
  });
  drawTextTop(page, 'Grows, directs and protects the mission.', sX + 16, compTop + 34, {
    font: fonts.sans,
    size: 9.5,
    color: C.ink,
  });

  drawParagraphsAutoFit(page, model.stewardsGuidance, MARGIN_X, 370, CONTENT_W, 92, {
    font: fonts.sans,
    baseSize: 9.6,
    minSize: 8.2,
    color: C.ink,
    paraGap: 8,
  });

  // Dark Navy "A MISSION PASSED FORWARD" flow box
  const flowTop = 474;
  const flowH = 98;
  drawRoundedRectTop(page, MARGIN_X, flowTop, CONTENT_W, flowH, 9, { fill: C.navy });

  drawTextTop(page, 'A MISSION PASSED FORWARD', MARGIN_X + 18, flowTop + 15, {
    font: fonts.sansBold,
    size: 8.4,
    color: C.goldLight,
  });

  const cols = [
    { label: 'FOUNDERS', names: model.foundersFirstNames, x: MARGIN_X + 18 },
    { label: 'FIRST STEWARDS', names: model.firstStewardsLabel, x: MARGIN_X + 198 },
    { label: 'NEXT STEWARDS', names: model.nextStewardsLabel, x: MARGIN_X + 378 },
  ];

  cols.forEach((col) => {
    drawTextTop(page, col.label, col.x, flowTop + 40, {
      font: fonts.sansBold,
      size: 7.8,
      color: C.tealBright,
    });
    drawWrappedBlock(page, col.names, col.x, flowTop + 57, 146, {
      font: fonts.sansSemi,
      size: 11.2,
      lineHeight: 14.5,
      color: C.white,
      maxLines: 2,
    });
  });

  drawRightArrow(page, MARGIN_X + 160, flowTop + 58, 22, C.gold);
  drawRightArrow(page, MARGIN_X + 340, flowTop + 58, 22, C.gold);

  // Gold-ruled pull quote
  drawGoldQuoteBox(page, fonts, model.quotePage4, 594);

  drawFooter(page, fonts, model, 'DOCUMENT 01', 4);
}

function drawPage5FinalWord(
  page: PDFPage,
  fonts: FontSet,
  model: IllustratedReportModel,
  oakImg: PDFImage,
  coverImg: PDFImage
) {
  drawSplitBanner(page, fonts, {
    eyebrow: "DOCUMENT 01 / FOUNDER'S LETTER",
    title: 'A final word',
    subtitle: model.finalWordBannerSubtitle,
    accentBar: C.gold,
    photo: oakImg,
  });

  drawSectionEyebrow(page, fonts, 'FOR THE GENERATIONS TO COME', 169, C.teal);

  drawParagraphsAutoFit(page, model.finalWordParagraphs, MARGIN_X, 193, CONTENT_W, 174, {
    font: fonts.sans,
    baseSize: 9.6,
    minSize: 8.2,
    color: C.ink,
    paraGap: 10,
  });

  // Wide sunset panoramic hero image
  drawCoverImageTop(page, coverImg, MARGIN_X, 376, CONTENT_W, 146, 4);

  // Dark navy gold-italic motto banner
  const mottoTop = 536;
  const mottoH = 52;
  drawRoundedRectTop(page, MARGIN_X, mottoTop, CONTENT_W, mottoH, 8, { fill: C.navy });
  drawTextTop(page, model.mottoLine, MARGIN_X, mottoTop + 17, {
    font: fonts.serifItalic,
    size: 16.5,
    color: C.goldLight,
    align: 'center',
    maxWidth: CONTENT_W,
  });

  // Gold-ruled signature lines
  const sigTop = 619;
  if (model.founder2Full) {
    const sigW = 236;
    const sig2X = MARGIN_X + 276;

    page.drawRectangle({ x: MARGIN_X, y: yBottom(sigTop, 1.3), width: sigW, height: 1.3, color: C.gold });
    drawTextTop(page, model.founder1Full, MARGIN_X, sigTop + 10, {
      font: fonts.serifBold,
      size: 17.5,
      color: C.navy,
    });
    drawTextTop(page, model.founderRoleLabel, MARGIN_X, sigTop + 34, {
      font: fonts.sans,
      size: 8.8,
      color: C.inkMuted,
    });

    page.drawRectangle({ x: sig2X, y: yBottom(sigTop, 1.3), width: sigW, height: 1.3, color: C.gold });
    drawTextTop(page, model.founder2Full, sig2X, sigTop + 10, {
      font: fonts.serifBold,
      size: 17.5,
      color: C.navy,
    });
    drawTextTop(page, model.founderRoleLabel, sig2X, sigTop + 34, {
      font: fonts.sans,
      size: 8.8,
      color: C.inkMuted,
    });
  } else {
    const sigW = 260;
    page.drawRectangle({ x: MARGIN_X, y: yBottom(sigTop, 1.3), width: sigW, height: 1.3, color: C.gold });
    drawTextTop(page, model.founder1Full, MARGIN_X, sigTop + 10, {
      font: fonts.serifBold,
      size: 17.5,
      color: C.navy,
    });
    drawTextTop(page, model.founderRoleLabel, MARGIN_X, sigTop + 34, {
      font: fonts.sans,
      size: 8.8,
      color: C.inkMuted,
    });
  }

  drawFooter(page, fonts, model, 'DOCUMENT 01', 5);
}

function drawCharityDirectoryPage(
  page: PDFPage,
  fonts: FontSet,
  model: IllustratedReportModel,
  opts: {
    cause: CauseCategory;
    causeImg: PDFImage;
    startIndex: number; // 0 for 1-8, 8 for 9-15
    endIndex: number;
    pageNum: number;
    isFirstCausePage: boolean;
    theme: 'teal' | 'blue';
  }
) {
  const accent = opts.theme === 'teal' ? C.teal : C.blue;
  const badgeColor = opts.theme === 'teal' ? C.tealBadge : C.blue;
  const pillBg = opts.theme === 'teal' ? C.tealSoft : C.blueSoft;
  const rangeLabel = `${opts.startIndex + 1}-${opts.endIndex} of ${opts.cause.charities.length}`;

  drawSplitBanner(page, fonts, {
    eyebrow: 'DOCUMENT 02 / CHARITABLE PARTNERS',
    title: opts.cause.shortName,
    subtitle: `Founding charitable partners | ${rangeLabel}`,
    accentBar: accent,
    photo: opts.causeImg,
  });

  // Intro copy
  const introText = opts.isFirstCausePage ? model.doc2Cause1Intro : model.doc2ContinuedIntro;
  const introEndTop = drawWrappedBlock(page, introText, MARGIN_X, 166, CONTENT_W, {
    font: fonts.sans,
    size: 9.2,
    lineHeight: 13.6,
    color: opts.isFirstCausePage ? C.ink : C.inkMuted,
    maxLines: opts.isFirstCausePage ? 4 : 2,
  });

  // Dark Navy Rounded Table Header
  const hdrTop = Math.max(opts.isFirstCausePage ? 228 : 206, introEndTop + 10);
  const hdrH = 24;
  drawRoundedRectTop(page, MARGIN_X, hdrTop, CONTENT_W, hdrH, 6, { fill: C.navy });
  drawTextTop(page, '#', MARGIN_X + 12, hdrTop + 8, {
    font: fonts.sansBold,
    size: 8,
    color: C.white,
  });
  drawTextTop(page, 'ORGANIZATION & MISSION', MARGIN_X + 44, hdrTop + 8, {
    font: fonts.sansBold,
    size: 8,
    color: C.white,
  });
  drawTextTop(page, 'DRAFT RATING', MARGIN_X, hdrTop + 8, {
    font: fonts.sansBold,
    size: 8,
    color: C.white,
    align: 'right',
    maxWidth: CONTENT_W - 14,
  });

  // Charity cards
  const slice = opts.cause.charities.slice(opts.startIndex, opts.endIndex);
  const disclaimerTop = 700;
  const availH = disclaimerTop - (hdrTop + hdrH + 10) - 10;
  const rowGap = 5;
  const rowH = Math.min(54, (availH - rowGap * (slice.length - 1)) / Math.max(slice.length, 1));

  let curTop = hdrTop + hdrH + 6;
  slice.forEach((charity, idx) => {
    const absNum = opts.startIndex + idx + 1;
    const isTinted = idx % 2 === 0;

    drawRoundedRectTop(page, MARGIN_X, curTop, CONTENT_W, rowH, 6, {
      fill: isTinted ? C.rowTint : C.white,
      border: C.rowBorder,
      borderWidth: 0.75,
    });

    // Number badge
    const badgeSize = 25;
    const badgeTop = curTop + (rowH - badgeSize) / 2;
    drawRoundedRectTop(page, MARGIN_X + 8, badgeTop, badgeSize, badgeSize, 5, {
      fill: badgeColor,
    });
    drawTextTop(page, String(absNum), MARGIN_X + 8, badgeTop + 8.2, {
      font: fonts.sansBold,
      size: 9,
      color: C.white,
      align: 'center',
      maxWidth: badgeSize,
    });

    // Rating pill on right
    const pillW = 102;
    const pillH = Math.min(34, rowH - 12);
    const pillX = MARGIN_X + CONTENT_W - pillW - 10;
    const pillTop = curTop + (rowH - pillH) / 2;
    drawRoundedRectTop(page, pillX, pillTop, pillW, pillH, 5, { fill: pillBg });
    drawTextTop(page, charity.shortRating, pillX + 4, pillTop + (pillH - 8) / 2, {
      font: fonts.sansBold,
      size: 8.2,
      color: badgeColor,
      align: 'center',
      maxWidth: pillW - 8,
    });

    // Org Name & Mission
    const textX = MARGIN_X + 44;
    const textW = pillX - textX - 10;
    drawTextTop(page, charity.name, textX, curTop + 6.5, {
      font: fonts.sansBold,
      size: 9.4,
      color: C.navy,
    });
    drawWrappedBlock(page, charity.mission, textX, curTop + 20.5, textW, {
      font: fonts.sans,
      size: 8.15,
      lineHeight: 11.2,
      color: C.inkMuted,
      maxLines: 2,
    });

    curTop += rowH + rowGap;
  });

  // Cream verification disclaimer box
  drawRoundedRectTop(page, MARGIN_X, disclaimerTop, CONTENT_W, 38, 6, { fill: C.cream });
  drawWrappedBlock(
    page,
    'Draft source: sample ratings attributed to Charity Navigator, CharityWatch and GuideStar (2025-2026); illustrative starting directory. Confirm current ratings, legal identity, finances and impact before funding.',
    MARGIN_X + 12,
    disclaimerTop + 8.5,
    CONTENT_W - 24,
    {
      font: fonts.sans,
      size: 7.5,
      lineHeight: 10.8,
      color: C.inkMuted,
      maxLines: 2,
    }
  );

  drawFooter(page, fonts, model, 'DOCUMENT 02', opts.pageNum);
}

function drawBlueprintEnginePage(
  page: PDFPage,
  fonts: FontSet,
  model: IllustratedReportModel,
  oakImg: PDFImage,
  pageNum: number
) {
  drawSplitBanner(page, fonts, {
    eyebrow: 'DOCUMENT 03 / MASTER BLUEPRINT',
    title: 'The legacy engine',
    subtitle: `${model.familyOfficeName} | Wealth, philanthropy, legacy and governance`,
    accentBar: C.teal,
    photo: oakImg,
  });

  // Bold core mission statement
  drawWrappedBlock(page, `Core mission: ${model.coreMission}`, MARGIN_X, 165, CONTENT_W, {
    font: fonts.sansBold,
    size: 10.2,
    lineHeight: 14.5,
    color: C.navy,
    maxLines: 2,
  });

  const drawLayerHeading = (num: string, title: string, top: number, color: RGB) => {
    drawRoundedRectTop(page, MARGIN_X, top, 30, 18, 4, { fill: color });
    drawTextTop(page, num, MARGIN_X, top + 4.8, {
      font: fonts.sansBold,
      size: 8.5,
      color: C.white,
      align: 'center',
      maxWidth: 30,
    });
    drawTextTop(page, title, MARGIN_X + 39, top + 4.8, {
      font: fonts.sansBold,
      size: 8.6,
      color,
    });
  };

  // LAYER 01
  drawLayerHeading('01', 'THE ENGINE - RECURRING INCOME', 206, C.teal);
  drawAccentCard(page, MARGIN_X, 230, CONTENT_W, 62, C.tealSoft, C.teal, 6);
  drawTextTop(page, 'Dreams Business Resources / Dreams Insurance Solutions', MARGIN_X + 14, 240, {
    font: fonts.sansBold,
    size: 10.4,
    color: C.teal,
  });
  drawWrappedBlock(
    page,
    'Recurring commissions from B2B health benefits, Section 125 / Quantum Plan, FICA tip credits, R&D tax credits and AI / technology solutions, designed to build a continuing income stream.',
    MARGIN_X + 14,
    257,
    CONTENT_W - 26,
    { font: fonts.sans, size: 8.5, lineHeight: 12.2, color: C.ink, maxLines: 2 }
  );

  drawDownArrow(page, PAGE_W / 2, 297, 9, C.gold);

  // LAYER 02
  drawLayerHeading('02', 'WEALTH ACCUMULATION & TAX STRATEGY', 311, C.blue);
  const halfW = (CONTENT_W - 12) / 2;
  drawAccentCard(page, MARGIN_X, 335, halfW, 74, C.blueSoft, C.blue, 6);
  drawTextTop(page, 'Personal wealth portfolio', MARGIN_X + 14, 345, {
    font: fonts.sansBold,
    size: 10,
    color: C.blue,
  });
  drawWrappedBlock(
    page,
    'Real estate, Flexplan, IUL, whole life, indexed annuities, investments and business equity; coordinated for long-term growth and tax efficiency.',
    MARGIN_X + 14,
    362,
    halfW - 24,
    { font: fonts.sans, size: 8.4, lineHeight: 12, color: C.ink, maxLines: 3 }
  );

  const r2X = MARGIN_X + halfW + 12;
  drawAccentCard(page, r2X, 335, halfW, 74, C.blueSoft, C.blue, 6);
  drawTextTop(page, 'Donor-advised fund (DAF)', r2X + 14, 345, {
    font: fonts.sansBold,
    size: 10,
    color: C.blue,
  });
  drawWrappedBlock(
    page,
    'Potential charitable contributions in high-income years; tax treatment and sponsor minimums must be confirmed. May support foundation grants where permitted.',
    r2X + 14,
    362,
    halfW - 24,
    { font: fonts.sans, size: 8.4, lineHeight: 12, color: C.ink, maxLines: 3 }
  );

  drawDownArrow(page, PAGE_W / 2, 415, 9, C.gold);

  // LAYER 03
  drawLayerHeading('03', 'THE PHILANTHROPIC DYNASTY', 429, C.purple);
  drawAccentCard(page, MARGIN_X, 453, CONTENT_W, 72, C.purpleSoft, C.purple, 6);
  drawTextTop(page, `${model.foundationName} - private foundation`, MARGIN_X + 14, 464, {
    font: fonts.sansBold,
    size: 10.4,
    color: C.purple,
  });
  drawWrappedBlock(
    page,
    'A permanent philanthropic vehicle with an illustrative 7-8% target return and approximate 5% annual distribution planning assumption. Governing board: children and grandchildren as they come of age.',
    MARGIN_X + 14,
    482,
    CONTENT_W - 26,
    { font: fonts.sans, size: 8.6, lineHeight: 12.6, color: C.ink, maxLines: 3 }
  );

  drawDownArrow(page, PAGE_W / 2, 531, 9, C.gold);

  // LAYER 04
  drawLayerHeading('04', 'ANNUAL GRANT DEPLOYMENT', 545, C.teal);
  const c1 = model.selectedCauses[0];
  const c2 = model.selectedCauses[1];

  if (c2) {
    drawAccentCard(page, MARGIN_X, 569, halfW, 60, C.tealSoft, C.teal, 6);
    drawTextTop(page, c1.shortName, MARGIN_X + 14, 579, {
      font: fonts.sansBold,
      size: 10,
      color: C.teal,
    });
    drawWrappedBlock(
      page,
      `Vetted ${c1.shortName.toLowerCase()} partners; updated by board review. See the addendum.`,
      MARGIN_X + 14,
      596,
      halfW - 24,
      { font: fonts.sans, size: 8.4, lineHeight: 12, color: C.ink, maxLines: 2 }
    );

    drawAccentCard(page, r2X, 569, halfW, 60, C.blueSoft, C.blue, 6);
    drawTextTop(page, c2.shortName, r2X + 14, 579, {
      font: fonts.sansBold,
      size: 10,
      color: C.blue,
    });
    drawWrappedBlock(
      page,
      `Vetted ${c2.shortName.toLowerCase()} partners; updated by board review. See the addendum.`,
      r2X + 14,
      596,
      halfW - 24,
      { font: fonts.sans, size: 8.4, lineHeight: 12, color: C.ink, maxLines: 2 }
    );
  } else {
    drawAccentCard(page, MARGIN_X, 569, CONTENT_W, 60, C.tealSoft, C.teal, 6);
    drawTextTop(page, c1.shortName, MARGIN_X + 14, 579, {
      font: fonts.sansBold,
      size: 10.2,
      color: C.teal,
    });
    drawTextTop(
      page,
      `Vetted ${c1.shortName.toLowerCase()} partners; updated annually by family board review. See the addendum.`,
      MARGIN_X + 14,
      597,
      { font: fonts.sans, size: 8.6, color: C.ink }
    );
  }

  drawDownArrow(page, PAGE_W / 2, 635, 9, C.gold);

  // LAYER 05
  drawLayerHeading('05', 'THE OPERATING SYSTEM - FAMILY OFFICE', 649, C.teal);
  const pillGap = 10;
  const pillW = (CONTENT_W - pillGap * 3) / 4;
  const osItems = [
    { title: 'Investments', sub: 'Endowment', bg: C.tealSoft, color: C.teal },
    { title: 'Tax & legal', sub: 'Compliance', bg: C.blueSoft, color: C.blue },
    { title: 'Governance', sub: 'Family board', bg: C.purpleSoft, color: C.purple },
    { title: 'Philanthropy', sub: 'Grant oversight', bg: C.tealSoft, color: C.teal },
  ];
  osItems.forEach((item, i) => {
    const px = MARGIN_X + i * (pillW + pillGap);
    drawRoundedRectTop(page, px, 673, pillW, 44, 6, { fill: item.bg });
    drawTextTop(page, item.title, px + 10, 682, {
      font: fonts.sansBold,
      size: 9.2,
      color: item.color,
    });
    drawTextTop(page, item.sub, px + 10, 697, {
      font: fonts.sans,
      size: 8.2,
      color: C.inkMuted,
    });
  });

  drawFooter(page, fonts, model, 'DOCUMENT 03', pageNum);
}

function drawBlueprintPhasesPage(
  page: PDFPage,
  fonts: FontSet,
  model: IllustratedReportModel,
  boardImg: PDFImage,
  pageNum: number
) {
  drawSplitBanner(page, fonts, {
    eyebrow: 'DOCUMENT 03 / MASTER BLUEPRINT',
    title: 'Build the family office',
    subtitle: 'From a coordinated advisory team to a long-term operating system',
    accentBar: C.purple,
    photo: boardImg,
  });

  drawSectionEyebrow(page, fonts, 'BUILD SEQUENCE - PHASE BY PHASE', 169, C.purple);

  const phasePalette = [
    { solid: C.teal, soft: C.tealSoft },
    { solid: C.blue, soft: C.blueSoft },
    { solid: C.purple, soft: C.purpleSoft },
  ];

  let pTop = 194;
  const pH = 82;
  const pGap = 11;
  const badgeW = 112;

  BUILD_PHASES.forEach((phase, idx) => {
    const pal = phasePalette[idx];
    // Full tinted card background
    drawRoundedRectTop(page, MARGIN_X, pTop, CONTENT_W, pH, 8, { fill: pal.soft });
    // Solid left phase badge block
    drawRoundedRectTop(page, MARGIN_X, pTop, badgeW, pH, 8, { fill: pal.solid });

    drawTextTop(page, phase.phaseShort, MARGIN_X + 14, pTop + 14, {
      font: fonts.sansBold,
      size: 8.2,
      color: C.white,
    });
    drawTextTop(page, phase.threshold, MARGIN_X + 14, pTop + 34, {
      font: fonts.serifBold,
      size: 15.5,
      color: C.white,
    });

    // Right description
    const rx = MARGIN_X + badgeW + 18;
    drawTextTop(page, phase.title, rx, pTop + 13, {
      font: fonts.sansBold,
      size: 12,
      color: pal.solid,
    });
    drawWrappedBlock(page, phase.reportDetail, rx, pTop + 34, CONTENT_W - badgeW - 30, {
      font: fonts.sans,
      size: 9.1,
      lineHeight: 13.4,
      color: C.ink,
      maxLines: 3,
    });

    pTop += pH + pGap;
  });

  drawSectionEyebrow(page, fonts, 'FOUR OPERATING RESPONSIBILITIES', 484, C.purple);

  const respCards = [
    {
      title: 'Investment management',
      detail: 'Endowment allocation, portfolio oversight and distribution planning.',
      bg: C.tealSoft,
      color: C.teal,
    },
    {
      title: 'Tax & legal',
      detail: 'Cross-entity coordination, estate planning, Form 990-PF and trust structures.',
      bg: C.blueSoft,
      color: C.blue,
    },
    {
      title: 'Family governance',
      detail: 'Annual board meetings and next-generation stewardship education.',
      bg: C.purpleSoft,
      color: C.purple,
    },
    {
      title: 'Philanthropy administration',
      detail: 'Grant vetting, impact tracking, charity due diligence and distribution records.',
      bg: C.tealSoft,
      color: C.teal,
    },
  ];

  const gGap = 12;
  const gW = (CONTENT_W - gGap) / 2;
  const gH = 60;
  respCards.forEach((rc, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const gx = MARGIN_X + col * (gW + gGap);
    const gy = 508 + row * (gH + 10);
    drawAccentCard(page, gx, gy, gW, gH, rc.bg, rc.color, 6);
    drawTextTop(page, rc.title, gx + 14, gy + 11, {
      font: fonts.sansBold,
      size: 10.2,
      color: rc.color,
    });
    drawWrappedBlock(page, rc.detail, gx + 14, gy + 29, gW - 24, {
      font: fonts.sans,
      size: 8.5,
      lineHeight: 12,
      color: C.ink,
      maxLines: 2,
    });
  });

  // Cream illustrative disclaimer box
  drawRoundedRectTop(page, MARGIN_X, 652, CONTENT_W, 56, 6, { fill: C.cream });
  drawWrappedBlock(
    page,
    'Illustrative thresholds, returns and structures only; not guarantees or recommendations. Investments may lose principal. Private-foundation payout, deductibility, DAF eligibility and tax rules depend on circumstances. Confirm current requirements with qualified advisers.',
    MARGIN_X + 12,
    662,
    CONTENT_W - 24,
    { font: fonts.sans, size: 7.9, lineHeight: 11.4, color: C.inkMuted, maxLines: 3 }
  );

  drawFooter(page, fonts, model, 'DOCUMENT 03', pageNum);
}

function drawBlueprintProtectPage(
  page: PDFPage,
  fonts: FontSet,
  model: IllustratedReportModel,
  oakImg: PDFImage,
  pageNum: number
) {
  drawSplitBanner(page, fonts, {
    eyebrow: 'DOCUMENT 03 / MASTER BLUEPRINT',
    title: 'Protect the legacy',
    subtitle: 'Why a shared mission, education and governance matter',
    accentBar: C.gold,
    photo: oakImg,
  });

  drawSectionEyebrow(page, fonts, 'CAUTIONARY TALES - LESSONS FROM HISTORY', 169, C.teal);

  let rowTop = 194;
  const rowH = 49;
  const rowGap = 7;

  CAUTIONARY_TALES.forEach((tale, idx) => {
    drawRoundedRectTop(page, MARGIN_X, rowTop, CONTENT_W, rowH, 6, {
      fill: idx % 2 === 0 ? C.slateSoft : C.white,
      border: C.rowBorder,
      borderWidth: 0.75,
    });

    drawTextTop(page, tale.family, MARGIN_X + 12, rowTop + 10, {
      font: fonts.sansBold,
      size: 10,
      color: C.navy,
    });
    drawTextTop(page, tale.shortEra, MARGIN_X + 12, rowTop + 26, {
      font: fonts.sansSemi,
      size: 8.4,
      color: C.teal,
    });

    drawWrappedBlock(page, tale.reportLesson, MARGIN_X + 180, rowTop + 11, CONTENT_W - 194, {
      font: fonts.sans,
      size: 8.8,
      lineHeight: 12.6,
      color: C.ink,
      maxLines: 2,
    });

    rowTop += rowH + rowGap;
  });

  // Dark Navy Williams Group research panel
  const statsTop = 482;
  const statsH = 148;
  drawRoundedRectTop(page, MARGIN_X, statsTop, CONTENT_W, statsH, 9, { fill: C.navy });

  drawTextTop(page, 'ILLUSTRATIVE WEALTH-TRANSFER RESEARCH', MARGIN_X + 18, statsTop + 14, {
    font: fonts.sansBold,
    size: 8,
    color: C.goldLight,
  });

  // Top stats row: 70% | 90% | Study note
  drawTextTop(page, '70%', MARGIN_X + 18, statsTop + 34, {
    font: fonts.serifBold,
    size: 27,
    color: C.white,
  });
  drawTextTop(page, 'By generation two', MARGIN_X + 18, statsTop + 69, {
    font: fonts.sans,
    size: 8.4,
    color: C.bannerSub,
  });

  drawTextTop(page, '90%', MARGIN_X + 174, statsTop + 34, {
    font: fonts.serifBold,
    size: 27,
    color: C.white,
  });
  drawTextTop(page, 'By generation three', MARGIN_X + 174, statsTop + 69, {
    font: fonts.sans,
    size: 8.4,
    color: C.bannerSub,
  });

  drawWrappedBlock(
    page,
    'Attributed to the 20-year Williams Group study of 3,200 wealthy families. The 5-layer governance framework directly addresses the 95% non-investment failure drivers.',
    MARGIN_X + 322,
    statsTop + 38,
    CONTENT_W - 340,
    { font: fonts.sans, size: 8.2, lineHeight: 11.8, color: C.bannerSub, maxLines: 4 }
  );

  // Subtle divider line inside stats box
  page.drawRectangle({
    x: MARGIN_X + 18,
    y: yBottom(statsTop + 91, 0.7),
    width: CONTENT_W - 36,
    height: 0.7,
    color: C.navyCardBorder,
  });

  drawTextTop(page, 'PRIMARY CAUSES OF GENERATIONAL WEALTH FAILURE', MARGIN_X + 18, statsTop + 100, {
    font: fonts.sansBold,
    size: 7.4,
    color: C.goldLight,
  });

  // Bottom breakdown row
  drawTextTop(page, '60%', MARGIN_X + 18, statsTop + 115, {
    font: fonts.serifBold,
    size: 16.5,
    color: C.tealBright,
  });
  drawTextTop(page, 'Trust & communication', MARGIN_X + 64, statsTop + 121, {
    font: fonts.sans,
    size: 8.5,
    color: C.white,
  });

  drawTextTop(page, '25%', MARGIN_X + 202, statsTop + 115, {
    font: fonts.serifBold,
    size: 16.5,
    color: C.purpleLight,
  });
  drawTextTop(page, 'Unprepared heirs', MARGIN_X + 248, statsTop + 121, {
    font: fonts.sans,
    size: 8.5,
    color: C.white,
  });

  drawTextTop(page, '5%', MARGIN_X + 380, statsTop + 115, {
    font: fonts.serifBold,
    size: 16.5,
    color: C.goldLight,
  });
  drawTextTop(page, 'Bad investments', MARGIN_X + 414, statsTop + 121, {
    font: fonts.sans,
    size: 8.5,
    color: C.white,
  });

  // Gold-ruled final pull quote
  drawGoldQuoteBox(page, fonts, model.quotePage12, 646);

  // Closing governing line
  drawWrappedBlock(page, model.closingLine, MARGIN_X, 706, CONTENT_W, {
    font: fonts.sansSemi,
    size: 8.6,
    lineHeight: 12.2,
    color: C.ink,
    maxLines: 2,
  });

  drawFooter(page, fonts, model, 'DOCUMENT 03', pageNum);
}

export async function generateIllustratedPdfBytes(form: LegacyFormState): Promise<Uint8Array> {
  const model = buildIllustratedReportModel(form);
  const pdfDoc = await PDFDocument.create();
  pdfDoc.registerFontkit(fontkit);

  pdfDoc.setTitle(`${model.foundationName} — Illustrated Family Legacy Edition`);
  pdfDoc.setAuthor(model.foundersFull);
  pdfDoc.setSubject('Family Legacy Document Series — Powered by Dreams Business Resources');
  pdfDoc.setCreator('FamilyLegacy.pro Illustrated Edition Engine');

  // Load all 5 authentic TrueType fonts in parallel
  const [serifBoldBytes, serifItalicBytes, sansBytes, sansSemiBytes, sansBoldBytes] =
    await Promise.all([
      fetchAssetBytes('./fonts/PlayfairDisplay-Bold.ttf'),
      fetchAssetBytes('./fonts/PlayfairDisplay-Italic.ttf'),
      fetchAssetBytes('./fonts/OpenSans-Regular.ttf'),
      fetchAssetBytes('./fonts/OpenSans-SemiBold.ttf'),
      fetchAssetBytes('./fonts/OpenSans-Bold.ttf'),
    ]);

  const fonts: FontSet = {
    serifBold: await pdfDoc.embedFont(serifBoldBytes),
    serifItalic: await pdfDoc.embedFont(serifItalicBytes),
    sans: await pdfDoc.embedFont(sansBytes),
    sansSemi: await pdfDoc.embedFont(sansSemiBytes),
    sansBold: await pdfDoc.embedFont(sansBoldBytes),
  };

  // Embed needed editorial images in parallel
  const cause1 = model.selectedCauses[0];
  const cause2 = model.selectedCauses[1] || null;

  const [coverImg, foundersImg, estateImg, boardImg, cause1Img, cause2Img] = await Promise.all([
    embedImageFromUrl(pdfDoc, model.coverPhoto),
    embedImageFromUrl(pdfDoc, model.foundersPhoto),
    embedImageFromUrl(pdfDoc, model.estatePhoto),
    embedImageFromUrl(pdfDoc, model.boardroomPhoto),
    embedImageFromUrl(pdfDoc, cause1.image),
    cause2 ? embedImageFromUrl(pdfDoc, cause2.image) : Promise.resolve(null),
  ]);

  const addLetterPage = () => pdfDoc.addPage([PAGE_W, PAGE_H]);

  // Page 1 — Cover
  drawCoverPage(addLetterPage(), fonts, model, coverImg);

  // Pages 2-5 — Document 01: Founder's Letter
  drawPage2WhyWeBuilt(addLetterPage(), fonts, model, foundersImg);
  drawPage3Calling(addLetterPage(), fonts, model, cause1Img, cause2Img);
  drawPage4Stewards(addLetterPage(), fonts, model, boardImg);
  drawPage5FinalWord(addLetterPage(), fonts, model, estateImg, coverImg);

  // Pages 6-7 — Document 02: Cause #1 (1-8, 9-15)
  drawCharityDirectoryPage(addLetterPage(), fonts, model, {
    cause: cause1,
    causeImg: cause1Img,
    startIndex: 0,
    endIndex: 8,
    pageNum: 6,
    isFirstCausePage: true,
    theme: 'teal',
  });
  drawCharityDirectoryPage(addLetterPage(), fonts, model, {
    cause: cause1,
    causeImg: cause1Img,
    startIndex: 8,
    endIndex: cause1.charities.length,
    pageNum: 7,
    isFirstCausePage: false,
    theme: 'teal',
  });

  // Pages 8-9 (if 2 causes) — Document 02: Cause #2 (1-8, 9-15)
  let nextPage = 8;
  if (cause2 && cause2Img) {
    drawCharityDirectoryPage(addLetterPage(), fonts, model, {
      cause: cause2,
      causeImg: cause2Img,
      startIndex: 0,
      endIndex: 8,
      pageNum: 8,
      isFirstCausePage: false,
      theme: 'blue',
    });
    drawCharityDirectoryPage(addLetterPage(), fonts, model, {
      cause: cause2,
      causeImg: cause2Img,
      startIndex: 8,
      endIndex: cause2.charities.length,
      pageNum: 9,
      isFirstCausePage: false,
      theme: 'blue',
    });
    nextPage = 10;
  }

  // Pages 10-12 (or 8-10) — Document 03: Master Blueprint
  drawBlueprintEnginePage(addLetterPage(), fonts, model, estateImg, nextPage);
  drawBlueprintPhasesPage(addLetterPage(), fonts, model, boardImg, nextPage + 1);
  drawBlueprintProtectPage(addLetterPage(), fonts, model, estateImg, nextPage + 2);

  return pdfDoc.save();
}

export async function downloadIllustratedPdf(form: LegacyFormState): Promise<string> {
  const bytes = await generateIllustratedPdfBytes(form);
  const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const safeName = (form.lastname.trim() || 'Family').replace(/[^a-zA-Z0-9_-]/g, '_');
  const filename = `${safeName}_Family_Legacy_Illustrated_Edition.pdf`;

  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  return filename;
}

/** Prints the full-color illustrated edition using native vector PDF iframe printing with clean fallback */
export async function printIllustratedPdf(form: LegacyFormState): Promise<void> {
  try {
    const bytes = await generateIllustratedPdfBytes(form);
    const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);

    const existing = document.getElementById('flp-pdf-print-frame');
    if (existing) existing.remove();

    const iframe = document.createElement('iframe');
    iframe.id = 'flp-pdf-print-frame';
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '1px';
    iframe.style.height = '1px';
    iframe.style.border = '0';
    iframe.style.opacity = '0.01';
    iframe.src = url;

    await new Promise<void>((resolve) => {
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        resolve();
      };
      iframe.onload = () => {
        setTimeout(() => {
          try {
            iframe.contentWindow?.focus();
            iframe.contentWindow?.print();
          } catch {
            window.open(url, '_blank', 'noopener,noreferrer');
          }
          finish();
        }, 350);
      };
      setTimeout(finish, 3000);
      document.body.appendChild(iframe);
    });

    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 60000);
  } catch {
    window.print();
  }
}
