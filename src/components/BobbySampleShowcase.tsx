import React, { useState } from 'react';
import {
  BookOpen,
  Download,
  FileText,
  Sparkles,
  CheckCircle2,
  Eye,
  Printer,
} from 'lucide-react';
import { EXTERNAL_LINKS } from '../data/legacyData';
import { GlowCard } from './GlowCard';

interface BobbySampleShowcaseProps {
  onLoadSample: () => void;
}

const SAMPLE_PAGES = [
  {
    page: 'Page 01',
    title: 'Illustrated Keepsake Cover',
    desc: 'Deep navy & warm gold full-bleed cover with golden-hour family photography and 3-document index cards.',
    img: './assets/photos/bobby-illustrated-p1.webp',
  },
  {
    page: 'Page 02',
    title: "Document 01 · Founder's Letter",
    desc: 'Split navy & portrait photo banner, family origin stories, and gold-ruled keepsake pull quote.',
    img: './assets/photos/bobby-illustrated-p2.webp',
  },
  {
    page: 'Page 03',
    title: 'The Calling · Cause Photography',
    desc: 'Side-by-side color-coded cause photo cards tailored to your two chosen charitable pillars.',
    img: './assets/photos/bobby-illustrated-p3.webp',
  },
  {
    page: 'Page 04',
    title: 'A Family of Stewards Charter',
    desc: 'Custodian vs. Steward comparison and dark navy generational succession flow.',
    img: './assets/photos/bobby-illustrated-p4.webp',
  },
];

export const BobbySampleShowcase: React.FC<BobbySampleShowcaseProps> = ({ onLoadSample }) => {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const current = SAMPLE_PAGES[selectedIdx];

  return (
    <GlowCard accent="gold" className="rounded-3xl p-6 sm:p-8 lg:p-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left: Copy + Actions */}
        <div className="lg:col-span-6 space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-[color:var(--flp-gold)]/40 bg-[color:var(--flp-gold-soft)] px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-[color:var(--flp-gold-text)]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Upgraded Full-Color Illustrated Keepsake Edition</span>
          </div>

          <h2 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-[color:var(--flp-text-primary)] leading-tight">
            See What Every Family Now Receives:{' '}
            <span className="text-[color:var(--flp-gold-text)]">The 12-Page Illustrated Edition</span>
          </h2>

          <p className="text-sm sm:text-base leading-relaxed text-[color:var(--flp-text-secondary)]">
            Before you type a single word, inspect the complete{' '}
            <strong className="text-[color:var(--flp-text-primary)]">
              Bobby Family Foundation Illustrated Edition
            </strong>{' '}
            created for Ricky &amp; Sue Bobby. Every visitor who completes the 5-step builder now
            automatically generates their own full-color, print-ready illustrated PDF and matching
            illustrated Word booklet customized to their family, stories, and chosen causes.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm text-[color:var(--flp-text-secondary)]">
            {[
              '12 full-color illustrated US Letter pages',
              'Golden-hour editorial photography per cause',
              '30 vetted charities in color-coded cards',
              'Crisp vector PDF download & direct print',
            ].map((item) => (
              <div key={item} className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[color:var(--flp-teal)]" />
                <span>{item}</span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onLoadSample}
              className="flp-btn-gold inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold shadow-lg"
            >
              <Eye className="h-4 w-4" />
              <span>Preview All 12 Pages Live</span>
            </button>

            <a
              href={EXTERNAL_LINKS.samplePdf}
              download="Bobby_Family_Legacy_Illustrated_Edition.pdf"
              className="flp-btn-teal inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold shadow-md"
            >
              <Download className="h-4 w-4" />
              <span>Download Sample PDF</span>
            </a>

            <a
              href={EXTERNAL_LINKS.sampleDocx}
              download="Bobby_Family_Legacy_Sample.docx"
              className="flp-btn-outline inline-flex items-center gap-2 rounded-xl px-4 py-3 text-xs sm:text-sm font-semibold"
            >
              <FileText className="h-4 w-4" />
              <span>Sample .DOCX</span>
            </a>
          </div>

          <p className="text-[11px] text-[color:var(--flp-text-muted)] flex items-center gap-1.5">
            <Printer className="h-3.5 w-3.5 shrink-0 text-[color:var(--flp-gold-text)]" />
            <span>
              Print-ready US Letter (8.5 × 11 in) with embedded Playfair Display &amp; Open Sans
              typography.
            </span>
          </p>
        </div>

        {/* Right: Interactive 4-Page Illustrated Spread Preview */}
        <div className="lg:col-span-6">
          <div className="rounded-2xl border border-[color:var(--flp-border-strong)] bg-[color:var(--flp-surface-subtle)] p-4 sm:p-5">
            <div className="grid grid-cols-12 gap-4 items-center">
              {/* Main Featured Page */}
              <div className="col-span-8">
                <div className="relative overflow-hidden rounded-xl border-2 border-[#d6a84b]/60 shadow-2xl bg-[#061d35] aspect-[612/792]">
                  <img
                    src={current.img}
                    alt={`${current.page} — ${current.title}`}
                    className="h-full w-full object-cover transition-all duration-300"
                  />
                  <div className="absolute top-2.5 right-2.5 rounded-full bg-[#061d35]/90 border border-[#d6a84b]/50 px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase text-[#f0daa5]">
                    {current.page} / 12
                  </div>
                </div>
              </div>

              {/* Vertical Thumbnail Strip */}
              <div className="col-span-4 flex flex-col gap-2.5">
                {SAMPLE_PAGES.map((sp, idx) => {
                  const active = idx === selectedIdx;
                  return (
                    <button
                      key={sp.page}
                      type="button"
                      onClick={() => setSelectedIdx(idx)}
                      className={`group relative overflow-hidden rounded-lg border-2 text-left transition-all ${
                        active
                          ? 'border-[#d6a84b] ring-2 ring-[#d6a84b]/30 scale-[1.02]'
                          : 'border-[color:var(--flp-border)] opacity-75 hover:opacity-100'
                      }`}
                    >
                      <div className="aspect-[612/792] w-full bg-[#061d35]">
                        <img
                          src={sp.img}
                          alt={sp.title}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#061d35]/95 to-transparent px-1.5 py-1">
                        <span className="block text-[9px] font-bold text-[#f0daa5] leading-none">
                          {sp.page}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-[color:var(--flp-surface-strong)] border border-[color:var(--flp-border)] px-3.5 py-2.5">
              <BookOpen className="h-4 w-4 mt-0.5 shrink-0 text-[color:var(--flp-gold-text)]" />
              <div>
                <div className="text-xs font-bold text-[color:var(--flp-text-primary)]">
                  {current.page}: {current.title}
                </div>
                <div className="text-[11px] text-[color:var(--flp-text-muted)] leading-snug mt-0.5">
                  {current.desc}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </GlowCard>
  );
};
