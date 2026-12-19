import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  ImageRun,
  Packer,
  PageBreak,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';
import {
  BUILD_PHASES,
  CAUTIONARY_TALES,
  FIVE_LAYERS,
  type CauseCategory,
  type LegacyFormState,
} from '../data/legacyData';
import { buildIllustratedReportModel } from './reportContent';

async function loadImageBuffer(url: string): Promise<{ data: Uint8Array; type: 'jpg' | 'png' }> {
  if (url.startsWith('data:')) {
    const isPng = url.startsWith('data:image/png');
    const base64 = url.split(',')[1] || '';
    const bin = atob(base64);
    const arr = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return { data: arr, type: isPng ? 'png' : 'jpg' };
  }
  const res = await fetch(url);
  const arr = new Uint8Array(await res.arrayBuffer());
  const isPng = arr.length >= 4 && arr[0] === 0x89 && arr[1] === 0x50;
  return { data: arr, type: isPng ? 'png' : 'jpg' };
}

function bannerTable(eyebrow: string, title: string, subtitle: string, accentHex: string): Table {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: { style: BorderStyle.NONE, size: 0, color: '061D35' },
      left: { style: BorderStyle.NONE, size: 0, color: '061D35' },
      right: { style: BorderStyle.NONE, size: 0, color: '061D35' },
      bottom: { style: BorderStyle.SINGLE, size: 24, color: accentHex },
      insideHorizontal: { style: BorderStyle.NONE, size: 0, color: '061D35' },
      insideVertical: { style: BorderStyle.NONE, size: 0, color: '061D35' },
    },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            shading: { type: ShadingType.CLEAR, fill: '061D35' },
            margins: { top: 240, bottom: 240, left: 320, right: 320 },
            children: [
              new Paragraph({
                spacing: { after: 60 },
                children: [
                  new TextRun({
                    text: eyebrow.toUpperCase(),
                    bold: true,
                    size: 17,
                    color: '7FDBD2',
                    font: 'Calibri',
                  }),
                ],
              }),
              new Paragraph({
                spacing: { after: 60 },
                children: [
                  new TextRun({
                    text: title,
                    bold: true,
                    size: 46,
                    color: 'FFFFFF',
                    font: 'Georgia',
                  }),
                ],
              }),
              new Paragraph({
                children: [
                  new TextRun({
                    text: subtitle,
                    italics: true,
                    size: 22,
                    color: 'C7D9E6',
                    font: 'Georgia',
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });
}

function sectionEyebrow(label: string, colorHex: string): Paragraph {
  return new Paragraph({
    spacing: { before: 260, after: 110 },
    children: [
      new TextRun({ text: '——  ', bold: true, color: colorHex, size: 18, font: 'Calibri' }),
      new TextRun({
        text: label.toUpperCase(),
        bold: true,
        color: colorHex,
        size: 18,
        font: 'Calibri',
      }),
    ],
  });
}

function goldQuote(text: string): Paragraph {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 220, after: 220 },
    border: {
      top: { style: BorderStyle.SINGLE, size: 10, color: 'D6A84B', space: 10 },
      bottom: { style: BorderStyle.SINGLE, size: 10, color: 'D6A84B', space: 10 },
    },
    children: [
      new TextRun({
        text,
        italics: true,
        size: 28,
        color: '061D35',
        font: 'Georgia',
      }),
    ],
  });
}

function bodyPara(text: string): Paragraph {
  return new Paragraph({
    spacing: { after: 140, line: 310 },
    children: [
      new TextRun({
        text,
        size: 21,
        color: '143047',
        font: 'Calibri',
      }),
    ],
  });
}

function buildCharityTable(cause: CauseCategory, accentHex: string, softHex: string): Table {
  const headerRow = new TableRow({
    tableHeader: true,
    children: [
      new TableCell({
        width: { size: 7, type: WidthType.PERCENTAGE },
        shading: { type: ShadingType.CLEAR, fill: '061D35' },
        margins: { top: 100, bottom: 100, left: 100, right: 100 },
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [new TextRun({ text: '#', bold: true, size: 18, color: 'FFFFFF', font: 'Calibri' })],
          }),
        ],
      }),
      new TableCell({
        width: { size: 73, type: WidthType.PERCENTAGE },
        shading: { type: ShadingType.CLEAR, fill: '061D35' },
        margins: { top: 100, bottom: 100, left: 140, right: 140 },
        children: [
          new Paragraph({
            children: [
              new TextRun({
                text: 'ORGANIZATION & MISSION',
                bold: true,
                size: 18,
                color: 'FFFFFF',
                font: 'Calibri',
              }),
            ],
          }),
        ],
      }),
      new TableCell({
        width: { size: 20, type: WidthType.PERCENTAGE },
        shading: { type: ShadingType.CLEAR, fill: '061D35' },
        margins: { top: 100, bottom: 100, left: 100, right: 100 },
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({ text: 'DRAFT RATING', bold: true, size: 18, color: 'FFFFFF', font: 'Calibri' }),
            ],
          }),
        ],
      }),
    ],
  });

  const rows = cause.charities.map(
    (ch, idx) =>
      new TableRow({
        children: [
          new TableCell({
            shading: { type: ShadingType.CLEAR, fill: accentHex },
            margins: { top: 100, bottom: 100, left: 80, right: 80 },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: String(idx + 1),
                    bold: true,
                    size: 19,
                    color: 'FFFFFF',
                    font: 'Calibri',
                  }),
                ],
              }),
            ],
          }),
          new TableCell({
            shading: { type: ShadingType.CLEAR, fill: idx % 2 === 0 ? 'F0F6F7' : 'FFFFFF' },
            margins: { top: 100, bottom: 100, left: 140, right: 140 },
            children: [
              new Paragraph({
                spacing: { after: 40 },
                children: [
                  new TextRun({
                    text: ch.name,
                    bold: true,
                    size: 20,
                    color: '061D35',
                    font: 'Calibri',
                  }),
                ],
              }),
              new Paragraph({
                children: [
                  new TextRun({
                    text: ch.mission,
                    size: 18,
                    color: '31536A',
                    font: 'Calibri',
                  }),
                ],
              }),
            ],
          }),
          new TableCell({
            shading: { type: ShadingType.CLEAR, fill: softHex },
            margins: { top: 100, bottom: 100, left: 80, right: 80 },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: ch.shortRating,
                    bold: true,
                    size: 17,
                    color: accentHex,
                    font: 'Calibri',
                  }),
                ],
              }),
            ],
          }),
        ],
      })
  );

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: { style: BorderStyle.SINGLE, size: 6, color: 'D9E5EC' },
      bottom: { style: BorderStyle.SINGLE, size: 6, color: 'D9E5EC' },
      left: { style: BorderStyle.SINGLE, size: 6, color: 'D9E5EC' },
      right: { style: BorderStyle.SINGLE, size: 6, color: 'D9E5EC' },
      insideHorizontal: { style: BorderStyle.SINGLE, size: 4, color: 'D9E5EC' },
      insideVertical: { style: BorderStyle.SINGLE, size: 4, color: 'D9E5EC' },
    },
    rows: [headerRow, ...rows],
  });
}

export async function downloadIllustratedDocx(form: LegacyFormState): Promise<string> {
  const model = buildIllustratedReportModel(form);
  const cause1 = model.selectedCauses[0];
  const cause2 = model.selectedCauses[1] || null;

  const [coverBuf, foundersBuf, cause1Buf, cause2Buf] = await Promise.all([
    loadImageBuffer(model.coverPhoto),
    loadImageBuffer(model.foundersPhoto),
    loadImageBuffer(cause1.image),
    cause2 ? loadImageBuffer(cause2.image) : Promise.resolve(null),
  ]);

  const coverTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: { style: BorderStyle.SINGLE, size: 36, color: 'D6A84B' },
      bottom: { style: BorderStyle.SINGLE, size: 24, color: 'D6A84B' },
      left: { style: BorderStyle.NONE, size: 0, color: '061D35' },
      right: { style: BorderStyle.NONE, size: 0, color: '061D35' },
      insideHorizontal: { style: BorderStyle.NONE, size: 0, color: '061D35' },
      insideVertical: { style: BorderStyle.NONE, size: 0, color: '061D35' },
    },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            shading: { type: ShadingType.CLEAR, fill: '061D35' },
            margins: { top: 420, bottom: 420, left: 420, right: 420 },
            children: [
              new Paragraph({
                spacing: { after: 160 },
                children: [
                  new TextRun({
                    text: `${model.foundationNameUpper}   ·   ${model.editionBadge}`,
                    bold: true,
                    size: 19,
                    color: 'F0DAA5',
                    font: 'Calibri',
                  }),
                ],
              }),
              new Paragraph({
                spacing: { after: 60 },
                children: [
                  new TextRun({
                    text: model.familyLabel,
                    bold: true,
                    size: 72,
                    color: 'FFFFFF',
                    font: 'Georgia',
                  }),
                ],
              }),
              new Paragraph({
                spacing: { after: 180 },
                children: [
                  new TextRun({
                    text: 'Legacy',
                    bold: true,
                    size: 84,
                    color: 'F0DAA5',
                    font: 'Georgia',
                  }),
                ],
              }),
              new Paragraph({
                spacing: { after: 280 },
                children: [
                  new TextRun({
                    text: model.coverTagline,
                    italics: true,
                    size: 26,
                    color: 'C7D9E6',
                    font: 'Georgia',
                  }),
                ],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { after: 280 },
                children: [
                  new ImageRun({
                    data: coverBuf.data,
                    type: coverBuf.type,
                    transformation: { width: 575, height: 256 },
                  }),
                ],
              }),
              new Paragraph({
                spacing: { after: 100 },
                children: [
                  new TextRun({
                    text: model.foundersFullUpper,
                    bold: true,
                    size: 22,
                    color: 'F0DAA5',
                    font: 'Calibri',
                  }),
                ],
              }),
              new Paragraph({
                spacing: { after: 240 },
                children: [
                  new TextRun({
                    text: model.coverMissionSummary,
                    size: 22,
                    color: 'FFFFFF',
                    font: 'Calibri',
                  }),
                ],
              }),
              new Paragraph({
                children: [
                  new TextRun({
                    text: "01 Founder's Letter   ·   02 Charitable Partners   ·   03 Master Blueprint",
                    bold: true,
                    size: 18,
                    color: '7FDBD2',
                    font: 'Calibri',
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });

  const children: (Paragraph | Table)[] = [
    coverTable,
    new Paragraph({ children: [new PageBreak()] }),

    // DOCUMENT 01
    bannerTable(
      "DOCUMENT 01 / FOUNDER'S LETTER",
      'Why we built this',
      `From ${model.foundersFull}, to our family`,
      '087E79'
    ),
    sectionEyebrow('ON WHY WE BUILT THIS', '087E79'),
    new Paragraph({
      spacing: { after: 140 },
      children: [
        new TextRun({
          text: model.salutation,
          italics: true,
          bold: true,
          size: 23,
          color: '92630C',
          font: 'Georgia',
        }),
      ],
    }),
    ...model.whyBuiltParagraphs.map(bodyPara),

    sectionEyebrow('WHERE IT BEGAN', '087E79'),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 180 },
      children: [
        new ImageRun({
          data: foundersBuf.data,
          type: foundersBuf.type,
          transformation: { width: 520, height: 232 },
        }),
      ],
    }),
    ...model.originParagraphs.map(bodyPara),
    goldQuote(model.quotePage2),

    sectionEyebrow('THE CALLING', '087E79'),
    ...model.callingParagraphs.map(bodyPara),

    sectionEyebrow('WHAT WE BELIEVE', '087E79'),
    bodyPara(model.beliefsParagraph),

    sectionEyebrow('WHAT WE EXPECT OF YOU — CUSTODIAN VS. STEWARD', '7558AD'),
    ...model.stewardsOpening.map(bodyPara),
    ...model.stewardsGuidance.map(bodyPara),
    goldQuote(model.quotePage4),

    sectionEyebrow('FOR THE GENERATIONS TO COME', 'D6A84B'),
    ...model.finalWordParagraphs.map(bodyPara),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      shading: { type: ShadingType.CLEAR, fill: '061D35' },
      spacing: { before: 200, after: 240 },
      children: [
        new TextRun({
          text: `   ${model.mottoLine}   `,
          italics: true,
          size: 28,
          color: 'F0DAA5',
          font: 'Georgia',
        }),
      ],
    }),
    new Paragraph({
      spacing: { before: 160, after: 40 },
      border: { top: { style: BorderStyle.SINGLE, size: 8, color: 'D6A84B', space: 6 } },
      children: [
        new TextRun({
          text: model.foundersFull,
          bold: true,
          size: 28,
          color: '061D35',
          font: 'Georgia',
        }),
      ],
    }),
    new Paragraph({
      spacing: { after: 180 },
      children: [
        new TextRun({
          text: `${model.founderRoleLabel}   ·   ${model.dateStamp}`,
          size: 18,
          color: '526A7E',
          font: 'Calibri',
        }),
      ],
    }),

    // DOCUMENT 02 — CAUSE 1
    new Paragraph({ children: [new PageBreak()] }),
    bannerTable(
      'DOCUMENT 02 / CHARITABLE PARTNERS',
      cause1.shortName,
      `Founding charitable partners | Top 15 Vetted Organizations`,
      '087E79'
    ),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 160, after: 160 },
      children: [
        new ImageRun({
          data: cause1Buf.data,
          type: cause1Buf.type,
          transformation: { width: 540, height: 240 },
        }),
      ],
    }),
    bodyPara(model.doc2Cause1Intro),
    buildCharityTable(cause1, '27856F', 'E8F5F1'),
  ];

  // DOCUMENT 02 — CAUSE 2 (if selected)
  if (cause2 && cause2Buf) {
    children.push(
      new Paragraph({ children: [new PageBreak()] }),
      bannerTable(
        'DOCUMENT 02 / CHARITABLE PARTNERS',
        cause2.shortName,
        `Founding charitable partners | Top 15 Vetted Organizations`,
        '315F9A'
      ),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 160, after: 160 },
        children: [
          new ImageRun({
            data: cause2Buf.data,
            type: cause2Buf.type,
            transformation: { width: 540, height: 240 },
          }),
        ],
      }),
      bodyPara(model.doc2ContinuedIntro),
      buildCharityTable(cause2, '315F9A', 'E9F2FC')
    );
  }

  // DOCUMENT 03 — MASTER BLUEPRINT
  children.push(
    new Paragraph({ children: [new PageBreak()] }),
    bannerTable(
      'DOCUMENT 03 / MASTER BLUEPRINT',
      'The legacy engine',
      `${model.familyOfficeName} | Wealth, philanthropy, legacy and governance`,
      '087E79'
    ),
    new Paragraph({
      spacing: { before: 200, after: 180 },
      children: [
        new TextRun({ text: 'Core mission: ', bold: true, size: 22, color: '061D35', font: 'Calibri' }),
        new TextRun({ text: model.coreMission, size: 22, color: '143047', font: 'Calibri' }),
      ],
    }),
    sectionEyebrow('5-LAYER WEALTH-TO-PHILANTHROPY ARCHITECTURE', '087E79'),
    ...FIVE_LAYERS.map(
      (layer) =>
        new Paragraph({
          spacing: { after: 130, line: 280 },
          shading: { type: ShadingType.CLEAR, fill: 'F0F6F7' },
          border: { left: { style: BorderStyle.SINGLE, size: 18, color: '087E79', space: 10 } },
          children: [
            new TextRun({
              text: `${layer.layer} — ${layer.name}\n`,
              bold: true,
              size: 20,
              color: '061D35',
              font: 'Calibri',
            }),
            new TextRun({
              text: layer.summary,
              size: 19,
              color: '31536A',
              font: 'Calibri',
            }),
          ],
        })
    ),
    sectionEyebrow('BUILD SEQUENCE — PHASE BY PHASE', '7558AD'),
    ...BUILD_PHASES.map(
      (phase) =>
        new Paragraph({
          spacing: { after: 120 },
          children: [
            new TextRun({
              text: `${phase.phaseShort} (${phase.threshold}) — ${phase.title}: `,
              bold: true,
              size: 20,
              color: '061D35',
              font: 'Calibri',
            }),
            new TextRun({
              text: phase.reportDetail,
              size: 19,
              color: '31536A',
              font: 'Calibri',
            }),
          ],
        })
    ),
    sectionEyebrow('CAUTIONARY TALES & WILLIAMS GROUP RESEARCH', 'D6A84B'),
    ...CAUTIONARY_TALES.map(
      (t) =>
        new Paragraph({
          spacing: { after: 90 },
          children: [
            new TextRun({
              text: `${t.family} (${t.shortEra}): `,
              bold: true,
              size: 19,
              color: '061D35',
              font: 'Calibri',
            }),
            new TextRun({
              text: t.reportLesson,
              size: 19,
              color: '31536A',
              font: 'Calibri',
            }),
          ],
        })
    ),
    goldQuote(model.quotePage12),
    bodyPara(model.closingLine),
    new Paragraph({
      spacing: { before: 140 },
      shading: { type: ShadingType.CLEAR, fill: 'FBF3E2' },
      children: [
        new TextRun({
          text: 'Illustrative legacy planning framework prepared via FamilyLegacy.pro · Powered by Dreams Business Resources (RenewalsForLife.com). Consult licensed legal, estate, and tax professionals before formal entity formation.',
          size: 16,
          color: '526A7E',
          font: 'Calibri',
        }),
      ],
    })
  );

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: { top: 720, bottom: 720, left: 720, right: 720 },
          },
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: `${model.foundationNameUpper}   ·   Powered by Dreams Business Resources   ·   RenewalsForLife.com`,
                    size: 16,
                    color: '526A7E',
                    font: 'Calibri',
                  }),
                ],
              }),
            ],
          }),
        },
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const safeName = (form.lastname.trim() || 'Family').replace(/[^a-zA-Z0-9_-]/g, '_');
  const filename = `${safeName}_Family_Legacy_Illustrated_Edition.docx`;

  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  return filename;
}
