import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Layers,
  BookOpen,
  Printer,
  Sparkles,
  Loader2,
  Check,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  BUILD_PHASES,
  CAUTIONARY_TALES,
  type CauseCategory,
  type LegacyFormState,
} from '../data/legacyData';
import {
  buildClaudePrompt,
  buildIllustratedReportModel,
  getClaudeUrl,
  type IllustratedReportModel,
} from '../utils/reportContent';

interface IllustratedBookletViewerProps {
  form: LegacyFormState;
}

/** Scales an exact 612x792 editorial Letter page seamlessly to fit any container width */
const ScaledLetterSheet: React.FC<{
  children: React.ReactNode;
  pageLabel?: string;
}> = ({ children }) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => {
      const w = el.clientWidth;
      if (w > 0) setScale(Math.min(w / 612, 1.24));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const scaledH = Math.round(792 * scale);

  return (
    <div
      ref={wrapRef}
      className="w-full mx-auto max-w-[758px]"
      style={{ height: `${scaledH}px` }}
    >
      <div
        className="report-page-sheet origin-top-left overflow-hidden rounded-lg shadow-[0_24px_65px_rgba(2,12,26,0.45)] ring-1 ring-black/15 bg-white text-[#143047]"
        style={{
          width: '612px',
          height: '792px',
          transform: `scale(${scale})`,
          fontFamily: "'Open Sans', 'Plus Jakarta Sans', sans-serif",
        }}
      >
        {children}
      </div>
    </div>
  );
};

const PageBanner: React.FC<{
  eyebrow: string;
  title: string;
  subtitle: string;
  accentColor: string;
  photo: string;
}> = ({ eyebrow, title, subtitle, accentColor, photo }) => (
  <div className="relative w-full" style={{ height: '148px' }}>
    <div className="flex w-full" style={{ height: '144px' }}>
      <div
        className="flex flex-col justify-center px-8"
        style={{ width: '348px', backgroundColor: '#061d35' }}
      >
        <div
          className="text-[8.2px] font-bold uppercase tracking-[0.14em]"
          style={{ color: '#7fdbd2' }}
        >
          {eyebrow}
        </div>
        <div
          className="mt-1.5 font-bold leading-[1.12] text-white"
          style={{
            fontFamily: "'Playfair Display', Georgia, serif",
            fontSize: title.length > 20 ? '23px' : '27.5px',
          }}
        >
          {title}
        </div>
        <div
          className="mt-1.5 italic leading-[1.35] line-clamp-2"
          style={{
            fontFamily: "'Playfair Display', Georgia, serif",
            fontSize: '11px',
            color: '#c7d9e6',
          }}
        >
          {subtitle}
        </div>
      </div>
      <div className="relative flex-1 overflow-hidden bg-[#0c2e4a]">
        <img
          src={photo}
          alt={title}
          className="h-full w-full object-cover"
          style={{ objectPosition: '50% 32%' }}
        />
      </div>
    </div>
    <div className="w-full" style={{ height: '4px', backgroundColor: accentColor }} />
  </div>
);

const SectionEyebrow: React.FC<{ label: string; color: string }> = ({ label, color }) => (
  <div className="flex items-center gap-2.5 mb-2.5">
    <span className="inline-block h-[2.2px] w-[22px]" style={{ backgroundColor: color }} />
    <span
      className="text-[8.3px] font-bold uppercase tracking-[0.1em]"
      style={{ color }}
    >
      {label}
    </span>
  </div>
);

const GoldQuote: React.FC<{ text: string; className?: string }> = ({ text, className = '' }) => (
  <div
    className={`mx-auto py-3 px-4 text-center ${className}`}
    style={{
      borderTop: '1.3px solid #d6a84b',
      borderBottom: '1.3px solid #d6a84b',
    }}
  >
    <p
      className="italic leading-[1.38]"
      style={{
        fontFamily: "'Playfair Display', Georgia, serif",
        fontSize: '15.4px',
        color: '#061d35',
      }}
    >
      {text}
    </p>
  </div>
);

const PageFooter: React.FC<{
  model: IllustratedReportModel;
  docLabel: string;
  pageNum: number;
}> = ({ model, docLabel, pageNum }) => (
  <div
    className="absolute inset-x-0 bottom-0 flex items-center justify-between px-8"
    style={{
      height: '38px',
      backgroundColor: '#061d35',
      borderTop: '1.5px solid #d6a84b',
    }}
  >
    <span className="text-[7.8px] font-bold uppercase tracking-[0.06em] text-white">
      {model.foundationNameUpper}
    </span>
    <span className="text-[7.8px] font-semibold uppercase tracking-[0.1em]" style={{ color: '#9ab3c7' }}>
      {docLabel}
    </span>
    <span className="text-[7.8px] font-bold tracking-[0.08em] text-white">
      {String(pageNum).padStart(2, '0')} / {String(model.totalPages).padStart(2, '0')}
    </span>
  </div>
);

/* ── PAGE 1: FULL-BLEED NAVY & GOLD COVER ─────────────────────────── */
const CoverPage: React.FC<{ model: IllustratedReportModel }> = ({ model }) => (
  <div className="relative h-full w-full flex flex-col" style={{ backgroundColor: '#061d35' }}>
    <div className="w-full shrink-0" style={{ height: '6px', backgroundColor: '#d6a84b' }} />

    {/* Top Header */}
    <div className="flex items-start justify-between px-9 pt-5">
      <div
        className="text-[9.2px] font-bold uppercase tracking-[0.14em]"
        style={{ color: '#f0daa5' }}
      >
        {model.foundationNameUpper}
      </div>
      <div className="text-right">
        <div className="text-[8.5px] font-bold uppercase tracking-[0.12em] text-white">
          {model.editionBadge}
        </div>
        <div className="text-[7.5px] mt-0.5" style={{ color: '#9ab3c7' }}>
          {model.editionSubBadge}
        </div>
      </div>
    </div>

    {/* Cover Display Title */}
    <div className="px-9 pt-3 pb-4">
      <div
        className="font-bold leading-[1.06] text-white"
        style={{
          fontFamily: "'Playfair Display', Georgia, serif",
          fontSize: model.familyLabel.length > 16 ? '32px' : '39px',
        }}
      >
        {model.familyLabel}
      </div>
      <div
        className="font-bold leading-[1.04]"
        style={{
          fontFamily: "'Playfair Display', Georgia, serif",
          fontSize: '48px',
          color: '#f0daa5',
        }}
      >
        Legacy
      </div>
      <div
        className="mt-2 italic"
        style={{
          fontFamily: "'Playfair Display', Georgia, serif",
          fontSize: '13.5px',
          color: '#c7d9e6',
        }}
      >
        {model.coverTagline}
      </div>
    </div>

    {/* Full-bleed golden-hour cover photo framed by gold bars */}
    <div
      className="relative w-full shrink-0 overflow-hidden"
      style={{
        height: '312px',
        borderTop: '3.2px solid #d6a84b',
        borderBottom: '3.2px solid #d6a84b',
      }}
    >
      <img
        src={model.coverPhoto}
        alt={`${model.familyLabel} Legacy Cover`}
        className="h-full w-full object-cover"
        style={{ objectPosition: '50% 35%' }}
      />
    </div>

    {/* Founders & Mission */}
    <div className="px-9 pt-5">
      <div
        className="text-[11px] font-bold uppercase tracking-[0.12em]"
        style={{ color: '#f0daa5' }}
      >
        {model.foundersFullUpper}
      </div>
      <p className="mt-1.5 text-[11.8px] leading-[1.5] text-white line-clamp-2">
        {model.coverMissionSummary}
      </p>
    </div>

    {/* 3 Dark Glass Document Cards */}
    <div className="grid grid-cols-3 gap-3.5 px-9 mt-5">
      {[
        { num: '01', color: '#22bcbb', title: "Founder's Letter", sub: 'The why' },
        { num: '02', color: '#d6a84b', title: 'Charitable Partners', sub: 'The mission' },
        { num: '03', color: '#b9a5ee', title: 'Master Blueprint', sub: 'The structure' },
      ].map((c) => (
        <div
          key={c.num}
          className="rounded-lg px-3.5 py-3"
          style={{
            backgroundColor: '#0c2e4a',
            border: '1px solid #254964',
          }}
        >
          <div className="text-[9.5px] font-bold" style={{ color: c.color }}>
            {c.num}
          </div>
          <div className="mt-1 text-[11px] font-bold text-white leading-tight">{c.title}</div>
          <div className="mt-1 text-[9px]" style={{ color: '#9ab3c7' }}>
            {c.sub}
          </div>
        </div>
      ))}
    </div>

    {/* Bottom Brand Bar */}
    <div className="mt-auto px-9 pb-5 pt-3">
      <div
        className="flex items-center justify-between pt-2.5 text-[8.5px]"
        style={{ borderTop: '0.8px solid #254964' }}
      >
        <span style={{ color: '#9ab3c7' }}>Powered by Dreams Business Resources</span>
        <span className="font-semibold text-white">RenewalsForLife.com</span>
      </div>
    </div>
  </div>
);

/* ── PAGE 2: WHY WE BUILT THIS ────────────────────────────────────── */
const Page2WhyWeBuilt: React.FC<{ model: IllustratedReportModel }> = ({ model }) => (
  <div className="relative h-full w-full bg-white">
    <PageBanner
      eyebrow="DOCUMENT 01 / FOUNDER'S LETTER"
      title="Why we built this"
      subtitle={`From ${model.foundersFull}, to our family`}
      accentColor="#087e79"
      photo={model.foundersPhoto}
    />
    <div className="px-9 pt-5 pb-12 space-y-4">
      <div>
        <SectionEyebrow label="ON WHY WE BUILT THIS" color="#087e79" />
        <div className="space-y-2 text-[9.4px] leading-[1.48] text-[#143047]">
          <p className="font-semibold text-[#061d35]">{model.salutation}</p>
          {model.whyBuiltParagraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </div>

      <div>
        <SectionEyebrow label="WHERE IT BEGAN" color="#087e79" />
        <div className="grid grid-cols-12 gap-4 items-start">
          <div className="col-span-7 space-y-2 text-[9px] leading-[1.44] text-[#143047] max-h-[178px] overflow-hidden">
            {model.originParagraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          <div className="col-span-5">
            <div className="overflow-hidden rounded shadow-md h-[152px] bg-[#0c2e4a]">
              <img
                src={model.foundersPhoto}
                alt={model.foundersFull}
                className="h-full w-full object-cover"
                style={{ objectPosition: '50% 30%' }}
              />
            </div>
          </div>
        </div>
      </div>

      <GoldQuote text={model.quotePage2} className="mt-3" />
    </div>
    <PageFooter model={model} docLabel="DOCUMENT 01" pageNum={2} />
  </div>
);

/* ── PAGE 3: THE CALLING ──────────────────────────────────────────── */
const Page3Calling: React.FC<{ model: IllustratedReportModel }> = ({ model }) => {
  const c1 = model.selectedCauses[0];
  const c2 = model.selectedCauses[1];

  return (
    <div className="relative h-full w-full bg-white">
      <PageBanner
        eyebrow="DOCUMENT 01 / FOUNDER'S LETTER"
        title="The calling"
        subtitle={model.callingSubtitle}
        accentColor="#087e79"
        photo={c1.image}
      />
      <div className="px-9 pt-5 pb-12 space-y-4">
        <div>
          <SectionEyebrow label="THE CALLING" color="#087e79" />
          <div className="space-y-2 text-[9.4px] leading-[1.46] text-[#143047]">
            {model.callingParagraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </div>

        {/* Illustrated Cause Photo Cards */}
        <div className={`grid gap-3.5 ${c2 ? 'grid-cols-2' : 'grid-cols-1'}`}>
          <div className="overflow-hidden">
            <div className="h-[114px] w-full overflow-hidden bg-[#0c2e4a]">
              <img
                src={c1.image}
                alt={c1.shortName}
                className="h-full w-full object-cover"
                style={{ objectPosition: '50% 35%' }}
              />
            </div>
            <div
              className="px-3.5 py-2.5 h-[66px]"
              style={{ backgroundColor: '#e8f5f1', borderLeft: '4.5px solid #087e79' }}
            >
              <div className="text-[11.5px] font-bold" style={{ color: '#087e79' }}>
                {c1.shortName}
              </div>
              <div className="mt-1 text-[9.2px] leading-[1.35] text-[#143047]">
                {c1.cardMotto}
              </div>
            </div>
          </div>

          {c2 && (
            <div className="overflow-hidden">
              <div className="h-[114px] w-full overflow-hidden bg-[#0c2e4a]">
                <img
                  src={c2.image}
                  alt={c2.shortName}
                  className="h-full w-full object-cover"
                  style={{ objectPosition: '50% 35%' }}
                />
              </div>
              <div
                className="px-3.5 py-2.5 h-[66px]"
                style={{ backgroundColor: '#e9f2fc', borderLeft: '4.5px solid #315f9a' }}
              >
                <div className="text-[11.5px] font-bold" style={{ color: '#315f9a' }}>
                  {c2.shortName}
                </div>
                <div className="mt-1 text-[9.2px] leading-[1.35] text-[#143047]">
                  {c2.cardMotto}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="pt-1">
          <SectionEyebrow label="WHAT WE BELIEVE" color="#087e79" />
          <p className="text-[9.4px] leading-[1.5] text-[#143047] line-clamp-7">
            {model.beliefsParagraph}
          </p>
        </div>
      </div>
      <PageFooter model={model} docLabel="DOCUMENT 01" pageNum={3} />
    </div>
  );
};

/* ── PAGE 4: A FAMILY OF STEWARDS ─────────────────────────────────── */
const Page4Stewards: React.FC<{ model: IllustratedReportModel }> = ({ model }) => (
  <div className="relative h-full w-full bg-white">
    <PageBanner
      eyebrow="DOCUMENT 01 / FOUNDER'S LETTER"
      title="A family of stewards"
      subtitle="An inheritance with responsibility, not just rights"
      accentColor="#7558ad"
      photo={model.boardroomPhoto}
    />
    <div className="px-9 pt-5 pb-12 space-y-4">
      <div>
        <SectionEyebrow label="WHAT WE EXPECT OF YOU" color="#7558ad" />
        <div className="space-y-2 text-[9.5px] leading-[1.48] text-[#143047]">
          {model.stewardsOpening.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </div>

      {/* Custodian vs Steward cards */}
      <div className="grid grid-cols-2 gap-3.5">
        <div
          className="rounded-md px-4 py-3.5"
          style={{ backgroundColor: '#f3f7fa', borderLeft: '4.5px solid #526a7e' }}
        >
          <div className="text-[10.5px] font-bold uppercase tracking-wider" style={{ color: '#526a7e' }}>
            CUSTODIAN
          </div>
          <p className="mt-1.5 text-[9.5px] text-[#143047]">
            Preserves what has already been built.
          </p>
        </div>
        <div
          className="rounded-md px-4 py-3.5"
          style={{ backgroundColor: '#e8f5f1', borderLeft: '4.5px solid #087e79' }}
        >
          <div className="text-[10.5px] font-bold uppercase tracking-wider" style={{ color: '#087e79' }}>
            STEWARD
          </div>
          <p className="mt-1.5 text-[9.5px] text-[#143047]">
            Grows, directs and protects the mission.
          </p>
        </div>
      </div>

      <div className="space-y-2 text-[9.4px] leading-[1.46] text-[#143047]">
        {model.stewardsGuidance.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>

      {/* Dark Navy Generational Mission Flow */}
      <div className="rounded-xl px-5 py-4" style={{ backgroundColor: '#061d35' }}>
        <div
          className="text-[8.4px] font-bold uppercase tracking-[0.12em]"
          style={{ color: '#f0daa5' }}
        >
          A MISSION PASSED FORWARD
        </div>
        <div className="mt-3 grid grid-cols-11 items-center gap-1">
          <div className="col-span-3">
            <div className="text-[7.6px] font-bold uppercase tracking-wider" style={{ color: '#7fdbd2' }}>
              FOUNDERS
            </div>
            <div className="mt-1 text-[11px] font-semibold text-white leading-snug">
              {model.foundersFirstNames}
            </div>
          </div>
          <div className="col-span-1 text-center text-lg font-bold" style={{ color: '#d6a84b' }}>
            →
          </div>
          <div className="col-span-3">
            <div className="text-[7.6px] font-bold uppercase tracking-wider" style={{ color: '#7fdbd2' }}>
              FIRST STEWARDS
            </div>
            <div className="mt-1 text-[11px] font-semibold text-white leading-snug">
              {model.firstStewardsLabel}
            </div>
          </div>
          <div className="col-span-1 text-center text-lg font-bold" style={{ color: '#d6a84b' }}>
            →
          </div>
          <div className="col-span-3">
            <div className="text-[7.6px] font-bold uppercase tracking-wider" style={{ color: '#7fdbd2' }}>
              NEXT STEWARDS
            </div>
            <div className="mt-1 text-[11px] font-semibold text-white leading-snug">
              {model.nextStewardsLabel}
            </div>
          </div>
        </div>
      </div>

      <GoldQuote text={model.quotePage4} />
    </div>
    <PageFooter model={model} docLabel="DOCUMENT 01" pageNum={4} />
  </div>
);

/* ── PAGE 5: A FINAL WORD ─────────────────────────────────────────── */
const Page5FinalWord: React.FC<{ model: IllustratedReportModel }> = ({ model }) => (
  <div className="relative h-full w-full bg-white">
    <PageBanner
      eyebrow="DOCUMENT 01 / FOUNDER'S LETTER"
      title="A final word"
      subtitle={model.finalWordBannerSubtitle}
      accentColor="#d6a84b"
      photo={model.estatePhoto}
    />
    <div className="px-9 pt-5 pb-12 space-y-4">
      <div>
        <SectionEyebrow label="FOR THE GENERATIONS TO COME" color="#087e79" />
        <div className="space-y-2.5 text-[9.4px] leading-[1.48] text-[#143047]">
          {model.finalWordParagraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </div>

      {/* Wide Sunset Family Image */}
      <div className="h-[144px] w-full overflow-hidden rounded shadow-md bg-[#0c2e4a]">
        <img
          src={model.coverPhoto}
          alt="Generations sunset"
          className="h-full w-full object-cover"
          style={{ objectPosition: '50% 35%' }}
        />
      </div>

      {/* Dark Navy Gold-Italic Motto Pill */}
      <div
        className="rounded-lg py-3.5 px-6 text-center"
        style={{ backgroundColor: '#061d35' }}
      >
        <p
          className="italic"
          style={{
            fontFamily: "'Playfair Display', Georgia, serif",
            fontSize: '16.5px',
            color: '#f0daa5',
          }}
        >
          {model.mottoLine}
        </p>
      </div>

      {/* Signatures */}
      <div className={`grid gap-10 pt-3 ${model.founder2Full ? 'grid-cols-2' : 'grid-cols-1 max-w-[260px]'}`}>
        <div className="pt-2.5" style={{ borderTop: '1.3px solid #d6a84b' }}>
          <div
            className="font-bold text-[#061d35]"
            style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: '17.5px' }}
          >
            {model.founder1Full}
          </div>
          <div className="mt-0.5 text-[8.8px] text-[#31536a]">{model.founderRoleLabel}</div>
        </div>

        {model.founder2Full && (
          <div className="pt-2.5" style={{ borderTop: '1.3px solid #d6a84b' }}>
            <div
              className="font-bold text-[#061d35]"
              style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: '17.5px' }}
            >
              {model.founder2Full}
            </div>
            <div className="mt-0.5 text-[8.8px] text-[#31536a]">{model.founderRoleLabel}</div>
          </div>
        )}
      </div>
    </div>
    <PageFooter model={model} docLabel="DOCUMENT 01" pageNum={5} />
  </div>
);

/* ── PAGES 6–9: CHARITABLE PARTNERS DIRECTORY ─────────────────────── */
const CharityDirectoryPage: React.FC<{
  model: IllustratedReportModel;
  cause: CauseCategory;
  startIndex: number;
  endIndex: number;
  pageNum: number;
  isFirstCausePage: boolean;
  theme: 'teal' | 'blue';
}> = ({ model, cause, startIndex, endIndex, pageNum, isFirstCausePage, theme }) => {
  const accent = theme === 'teal' ? '#087e79' : '#315f9a';
  const badgeColor = theme === 'teal' ? '#27856f' : '#315f9a';
  const pillBg = theme === 'teal' ? '#e8f5f1' : '#e9f2fc';
  const slice = cause.charities.slice(startIndex, endIndex);

  return (
    <div className="relative h-full w-full bg-white">
      <PageBanner
        eyebrow="DOCUMENT 02 / CHARITABLE PARTNERS"
        title={cause.shortName}
        subtitle={`Founding charitable partners | ${startIndex + 1}-${endIndex} of ${cause.charities.length}`}
        accentColor={accent}
        photo={cause.image}
      />
      <div className="px-9 pt-4 pb-12">
        <p className="text-[9px] leading-[1.42] text-[#31536a] mb-3">
          {isFirstCausePage ? model.doc2Cause1Intro : model.doc2ContinuedIntro}
        </p>

        {/* Dark Navy Rounded Table Header */}
        <div
          className="grid grid-cols-12 items-center rounded-md px-3 py-1.5 text-[7.8px] font-bold uppercase tracking-wider text-white mb-1.5"
          style={{ backgroundColor: '#061d35' }}
        >
          <div className="col-span-1">#</div>
          <div className="col-span-8">ORGANIZATION &amp; MISSION</div>
          <div className="col-span-3 text-right pr-2">DRAFT RATING</div>
        </div>

        {/* Charity Cards */}
        <div className="space-y-[5px]">
          {slice.map((ch, idx) => {
            const absNum = startIndex + idx + 1;
            return (
              <div
                key={ch.name}
                className="flex items-center gap-2.5 rounded-md px-2 py-1.5"
                style={{
                  backgroundColor: idx % 2 === 0 ? '#f0f6f7' : '#ffffff',
                  border: '0.75px solid #d9e5ec',
                  minHeight: slice.length === 8 ? '50px' : '54px',
                }}
              >
                <div
                  className="flex h-[25px] w-[25px] shrink-0 items-center justify-center rounded-[5px] text-[9px] font-bold text-white"
                  style={{ backgroundColor: badgeColor }}
                >
                  {absNum}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[9.2px] font-bold text-[#061d35] leading-tight truncate">
                    {ch.name}
                  </div>
                  <div className="mt-0.5 text-[8px] leading-[1.32] text-[#31536a] line-clamp-2">
                    {ch.mission}
                  </div>
                </div>
                <div
                  className="w-[98px] shrink-0 rounded-[5px] px-1.5 py-2 text-center text-[8px] font-bold leading-tight"
                  style={{ backgroundColor: pillBg, color: badgeColor }}
                >
                  {ch.shortRating}
                </div>
              </div>
            );
          })}
        </div>

        {/* Cream Disclaimer */}
        <div
          className="absolute inset-x-9 rounded-md px-3 py-2 text-[7.4px] leading-[1.38] text-[#31536a]"
          style={{ bottom: '48px', backgroundColor: '#fbf3e2' }}
        >
          Draft source: sample ratings attributed to Charity Navigator, CharityWatch and GuideStar
          (2025-2026); illustrative starting directory. Confirm current ratings, legal identity,
          finances and impact before funding.
        </div>
      </div>
      <PageFooter model={model} docLabel="DOCUMENT 02" pageNum={pageNum} />
    </div>
  );
};

/* ── PAGE 10 (OR 8): THE LEGACY ENGINE ────────────────────────────── */
const PageBlueprintEngine: React.FC<{ model: IllustratedReportModel; pageNum: number }> = ({
  model,
  pageNum,
}) => {
  const c1 = model.selectedCauses[0];
  const c2 = model.selectedCauses[1];

  const LayerHead = ({ num, title, color }: { num: string; title: string; color: string }) => (
    <div className="flex items-center gap-2.5 mb-1.5">
      <span
        className="inline-flex h-[18px] w-[30px] items-center justify-center rounded text-[8.5px] font-bold text-white"
        style={{ backgroundColor: color }}
      >
        {num}
      </span>
      <span className="text-[8.5px] font-bold uppercase tracking-[0.09em]" style={{ color }}>
        {title}
      </span>
    </div>
  );

  const GoldDownArrow = () => (
    <div className="text-center text-[13px] font-bold leading-none my-0.5" style={{ color: '#d6a84b' }}>
      ↓
    </div>
  );

  return (
    <div className="relative h-full w-full bg-white">
      <PageBanner
        eyebrow="DOCUMENT 03 / MASTER BLUEPRINT"
        title="The legacy engine"
        subtitle={`${model.familyOfficeName} | Wealth, philanthropy, legacy and governance`}
        accentColor="#087e79"
        photo={model.estatePhoto}
      />
      <div className="px-9 pt-4 pb-12">
        <p className="text-[9.8px] font-bold leading-[1.4] text-[#061d35] mb-3 line-clamp-2">
          Core mission: {model.coreMission}
        </p>

        {/* Layer 01 */}
        <LayerHead num="01" title="THE ENGINE - RECURRING INCOME" color="#087e79" />
        <div
          className="rounded-md px-3.5 py-2.5"
          style={{ backgroundColor: '#e8f5f1', borderLeft: '4.5px solid #087e79' }}
        >
          <div className="text-[10px] font-bold" style={{ color: '#087e79' }}>
            Dreams Business Resources / Dreams Insurance Solutions
          </div>
          <p className="mt-0.5 text-[8.4px] leading-[1.4] text-[#143047]">
            Recurring commissions from B2B health benefits, Section 125 / Quantum Plan, FICA tip
            credits, R&amp;D tax credits and AI / technology solutions, designed to build a
            continuing income stream.
          </p>
        </div>

        <GoldDownArrow />

        {/* Layer 02 */}
        <LayerHead num="02" title="WEALTH ACCUMULATION & TAX STRATEGY" color="#315f9a" />
        <div className="grid grid-cols-2 gap-3">
          <div
            className="rounded-md px-3.5 py-2.5"
            style={{ backgroundColor: '#e9f2fc', borderLeft: '4.5px solid #315f9a' }}
          >
            <div className="text-[9.8px] font-bold" style={{ color: '#315f9a' }}>
              Personal wealth portfolio
            </div>
            <p className="mt-0.5 text-[8.2px] leading-[1.38] text-[#143047]">
              Real estate, Flexplan, IUL, whole life, indexed annuities, investments and business
              equity; coordinated for long-term growth and tax efficiency.
            </p>
          </div>
          <div
            className="rounded-md px-3.5 py-2.5"
            style={{ backgroundColor: '#e9f2fc', borderLeft: '4.5px solid #315f9a' }}
          >
            <div className="text-[9.8px] font-bold" style={{ color: '#315f9a' }}>
              Donor-advised fund (DAF)
            </div>
            <p className="mt-0.5 text-[8.2px] leading-[1.38] text-[#143047]">
              Potential charitable contributions in high-income years; tax treatment and sponsor
              minimums must be confirmed. May support foundation grants where permitted.
            </p>
          </div>
        </div>

        <GoldDownArrow />

        {/* Layer 03 */}
        <LayerHead num="03" title="THE PHILANTHROPIC DYNASTY" color="#7558ad" />
        <div
          className="rounded-md px-3.5 py-2.5"
          style={{ backgroundColor: '#f0ebfa', borderLeft: '4.5px solid #7558ad' }}
        >
          <div className="text-[10px] font-bold" style={{ color: '#7558ad' }}>
            {model.foundationName} - private foundation
          </div>
          <p className="mt-0.5 text-[8.4px] leading-[1.4] text-[#143047]">
            A permanent philanthropic vehicle with an illustrative 7-8% target return and approximate
            5% annual distribution planning assumption. Governing board: children and grandchildren
            as they come of age.
          </p>
        </div>

        <GoldDownArrow />

        {/* Layer 04 */}
        <LayerHead num="04" title="ANNUAL GRANT DEPLOYMENT" color="#087e79" />
        <div className={`grid gap-3 ${c2 ? 'grid-cols-2' : 'grid-cols-1'}`}>
          <div
            className="rounded-md px-3.5 py-2"
            style={{ backgroundColor: '#e8f5f1', borderLeft: '4.5px solid #087e79' }}
          >
            <div className="text-[9.8px] font-bold" style={{ color: '#087e79' }}>
              {c1.shortName}
            </div>
            <p className="mt-0.5 text-[8.2px] leading-[1.36] text-[#143047]">
              Vetted {c1.shortName.toLowerCase()} partners; updated by board review. See the
              addendum.
            </p>
          </div>
          {c2 && (
            <div
              className="rounded-md px-3.5 py-2"
              style={{ backgroundColor: '#e9f2fc', borderLeft: '4.5px solid #315f9a' }}
            >
              <div className="text-[9.8px] font-bold" style={{ color: '#315f9a' }}>
                {c2.shortName}
              </div>
              <p className="mt-0.5 text-[8.2px] leading-[1.36] text-[#143047]">
                Vetted {c2.shortName.toLowerCase()} partners; updated by board review. See the
                addendum.
              </p>
            </div>
          )}
        </div>

        <GoldDownArrow />

        {/* Layer 05 */}
        <LayerHead num="05" title="THE OPERATING SYSTEM - FAMILY OFFICE" color="#087e79" />
        <div className="grid grid-cols-4 gap-2.5">
          {[
            { t: 'Investments', s: 'Endowment', bg: '#e8f5f1', c: '#087e79' },
            { t: 'Tax & legal', s: 'Compliance', bg: '#e9f2fc', c: '#315f9a' },
            { t: 'Governance', s: 'Family board', bg: '#f0ebfa', c: '#7558ad' },
            { t: 'Philanthropy', s: 'Grant oversight', bg: '#e8f5f1', c: '#087e79' },
          ].map((it) => (
            <div key={it.t} className="rounded-md px-2.5 py-2" style={{ backgroundColor: it.bg }}>
              <div className="text-[9px] font-bold" style={{ color: it.c }}>
                {it.t}
              </div>
              <div className="text-[8px] text-[#31536a]">{it.s}</div>
            </div>
          ))}
        </div>
      </div>
      <PageFooter model={model} docLabel="DOCUMENT 03" pageNum={pageNum} />
    </div>
  );
};

/* ── PAGE 11 (OR 9): BUILD THE FAMILY OFFICE ──────────────────────── */
const PageBlueprintPhases: React.FC<{ model: IllustratedReportModel; pageNum: number }> = ({
  model,
  pageNum,
}) => {
  const palette = [
    { solid: '#087e79', soft: '#e8f5f1' },
    { solid: '#315f9a', soft: '#e9f2fc' },
    { solid: '#7558ad', soft: '#f0ebfa' },
  ];

  return (
    <div className="relative h-full w-full bg-white">
      <PageBanner
        eyebrow="DOCUMENT 03 / MASTER BLUEPRINT"
        title="Build the family office"
        subtitle="From a coordinated advisory team to a long-term operating system"
        accentColor="#7558ad"
        photo={model.boardroomPhoto}
      />
      <div className="px-9 pt-5 pb-12 space-y-4">
        <div>
          <SectionEyebrow label="BUILD SEQUENCE - PHASE BY PHASE" color="#7558ad" />
          <div className="space-y-2.5">
            {BUILD_PHASES.map((phase, i) => (
              <div
                key={phase.title}
                className="flex overflow-hidden rounded-lg"
                style={{ backgroundColor: palette[i].soft, minHeight: '80px' }}
              >
                <div
                  className="w-[114px] shrink-0 rounded-lg px-3.5 py-3 text-white flex flex-col justify-center"
                  style={{ backgroundColor: palette[i].solid }}
                >
                  <div className="text-[8px] font-bold uppercase tracking-wider opacity-90">
                    {phase.phaseShort}
                  </div>
                  <div
                    className="mt-1 font-bold leading-tight"
                    style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: '15px' }}
                  >
                    {phase.threshold}
                  </div>
                </div>
                <div className="flex-1 px-4 py-3">
                  <div className="text-[11.8px] font-bold" style={{ color: palette[i].solid }}>
                    {phase.title}
                  </div>
                  <p className="mt-1 text-[8.8px] leading-[1.44] text-[#143047]">
                    {phase.reportDetail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <SectionEyebrow label="FOUR OPERATING RESPONSIBILITIES" color="#7558ad" />
          <div className="grid grid-cols-2 gap-3">
            {[
              {
                t: 'Investment management',
                d: 'Endowment allocation, portfolio oversight and distribution planning.',
                bg: '#e8f5f1',
                c: '#087e79',
              },
              {
                t: 'Tax & legal',
                d: 'Cross-entity coordination, estate planning, Form 990-PF and trust structures.',
                bg: '#e9f2fc',
                c: '#315f9a',
              },
              {
                t: 'Family governance',
                d: 'Annual board meetings and next-generation stewardship education.',
                bg: '#f0ebfa',
                c: '#7558ad',
              },
              {
                t: 'Philanthropy administration',
                d: 'Grant vetting, impact tracking, charity due diligence and distribution records.',
                bg: '#e8f5f1',
                c: '#087e79',
              },
            ].map((item) => (
              <div
                key={item.t}
                className="rounded-md px-3.5 py-2.5"
                style={{ backgroundColor: item.bg, borderLeft: `4.5px solid ${item.c}` }}
              >
                <div className="text-[10px] font-bold" style={{ color: item.c }}>
                  {item.t}
                </div>
                <p className="mt-1 text-[8.4px] leading-[1.38] text-[#143047]">{item.d}</p>
              </div>
            ))}
          </div>
        </div>

        <div
          className="rounded-md px-3.5 py-2.5 text-[7.8px] leading-[1.42] text-[#31536a]"
          style={{ backgroundColor: '#fbf3e2' }}
        >
          Illustrative thresholds, returns and structures only; not guarantees or recommendations.
          Investments may lose principal. Private-foundation payout, deductibility, DAF eligibility
          and tax rules depend on circumstances. Confirm current requirements with qualified
          advisers.
        </div>
      </div>
      <PageFooter model={model} docLabel="DOCUMENT 03" pageNum={pageNum} />
    </div>
  );
};

/* ── PAGE 12 (OR 10): PROTECT THE LEGACY ──────────────────────────── */
const PageBlueprintProtect: React.FC<{ model: IllustratedReportModel; pageNum: number }> = ({
  model,
  pageNum,
}) => (
  <div className="relative h-full w-full bg-white">
    <PageBanner
      eyebrow="DOCUMENT 03 / MASTER BLUEPRINT"
      title="Protect the legacy"
      subtitle="Why a shared mission, education and governance matter"
      accentColor="#d6a84b"
      photo={model.estatePhoto}
    />
    <div className="px-9 pt-4 pb-12 space-y-3.5">
      <div>
        <SectionEyebrow label="CAUTIONARY TALES - LESSONS FROM HISTORY" color="#087e79" />
        <div className="space-y-1.5">
          {CAUTIONARY_TALES.map((t, i) => (
            <div
              key={t.family}
              className="grid grid-cols-12 items-center gap-3 rounded-md px-3 py-2"
              style={{
                backgroundColor: i % 2 === 0 ? '#f3f7fa' : '#ffffff',
                border: '0.75px solid #d9e5ec',
              }}
            >
              <div className="col-span-4">
                <div className="text-[9.8px] font-bold text-[#061d35]">{t.family}</div>
                <div className="text-[8.2px] font-semibold" style={{ color: '#087e79' }}>
                  {t.shortEra}
                </div>
              </div>
              <div className="col-span-8 text-[8.6px] leading-[1.38] text-[#143047]">
                {t.reportLesson}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Dark Navy Williams Group Panel */}
      <div className="rounded-xl px-5 py-3.5 text-white" style={{ backgroundColor: '#061d35' }}>
        <div
          className="text-[7.8px] font-bold uppercase tracking-[0.12em]"
          style={{ color: '#f0daa5' }}
        >
          ILLUSTRATIVE WEALTH-TRANSFER RESEARCH
        </div>
        <div className="mt-2 grid grid-cols-12 items-center gap-3">
          <div className="col-span-3">
            <div
              className="font-bold leading-none"
              style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: '26px' }}
            >
              70%
            </div>
            <div className="mt-1 text-[8px]" style={{ color: '#c7d9e6' }}>
              By generation two
            </div>
          </div>
          <div className="col-span-3">
            <div
              className="font-bold leading-none"
              style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: '26px' }}
            >
              90%
            </div>
            <div className="mt-1 text-[8px]" style={{ color: '#c7d9e6' }}>
              By generation three
            </div>
          </div>
          <div className="col-span-6 text-[8px] leading-[1.4]" style={{ color: '#c7d9e6' }}>
            Attributed to the 20-year Williams Group study of 3,200 wealthy families. The 5-layer
            governance framework directly addresses the 95% non-investment failure drivers.
          </div>
        </div>
        <div className="mt-2.5 pt-2" style={{ borderTop: '0.8px solid #254964' }}>
          <div
            className="text-[7.3px] font-bold uppercase tracking-[0.1em] mb-1"
            style={{ color: '#f0daa5' }}
          >
            PRIMARY CAUSES OF GENERATIONAL WEALTH FAILURE
          </div>
          <div className="grid grid-cols-3 gap-2 items-baseline">
            <div className="flex items-baseline gap-1.5">
              <span
                className="font-bold"
                style={{
                  fontFamily: "'Playfair Display', Georgia, serif",
                  fontSize: '16px',
                  color: '#7fdbd2',
                }}
              >
                60%
              </span>
              <span className="text-[8.2px] text-white">Trust &amp; communication</span>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span
                className="font-bold"
                style={{
                  fontFamily: "'Playfair Display', Georgia, serif",
                  fontSize: '16px',
                  color: '#b9a5ee',
                }}
              >
                25%
              </span>
              <span className="text-[8.2px] text-white">Unprepared heirs</span>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span
                className="font-bold"
                style={{
                  fontFamily: "'Playfair Display', Georgia, serif",
                  fontSize: '16px',
                  color: '#f0daa5',
                }}
              >
                5%
              </span>
              <span className="text-[8.2px] text-white">Bad investments</span>
            </div>
          </div>
        </div>
      </div>

      <GoldQuote text={model.quotePage12} />

      <p className="text-[8.4px] font-semibold leading-[1.4] text-[#143047]">
        {model.closingLine}
      </p>
    </div>
    <PageFooter model={model} docLabel="DOCUMENT 03" pageNum={pageNum} />
  </div>
);

export const IllustratedBookletViewer: React.FC<IllustratedBookletViewerProps> = ({ form }) => {
  const model = useMemo(() => buildIllustratedReportModel(form), [form]);
  const [viewMode, setViewMode] = useState<'flipbook' | 'all'>('flipbook');
  const [currentPage, setCurrentPage] = useState(1);
  const [busyAction, setBusyAction] = useState<'pdf' | 'print' | 'docx' | null>(null);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  // Build ordered page definitions dynamically (12 pages for 2 causes, 10 pages for 1 cause)
  const pages = useMemo(() => {
    const c1 = model.selectedCauses[0];
    const c2 = model.selectedCauses[1];

    const list: { num: number; shortLabel: string; group: string; node: React.ReactNode }[] = [
      { num: 1, shortLabel: 'Cover', group: 'cover', node: <CoverPage model={model} /> },
      { num: 2, shortLabel: 'Why We Built', group: 'doc1', node: <Page2WhyWeBuilt model={model} /> },
      { num: 3, shortLabel: 'The Calling', group: 'doc1', node: <Page3Calling model={model} /> },
      { num: 4, shortLabel: 'Stewards', group: 'doc1', node: <Page4Stewards model={model} /> },
      { num: 5, shortLabel: 'Final Word', group: 'doc1', node: <Page5FinalWord model={model} /> },
      {
        num: 6,
        shortLabel: `${c1.shortName} (1–8)`,
        group: 'doc2',
        node: (
          <CharityDirectoryPage
            model={model}
            cause={c1}
            startIndex={0}
            endIndex={8}
            pageNum={6}
            isFirstCausePage={true}
            theme="teal"
          />
        ),
      },
      {
        num: 7,
        shortLabel: `${c1.shortName} (9–15)`,
        group: 'doc2',
        node: (
          <CharityDirectoryPage
            model={model}
            cause={c1}
            startIndex={8}
            endIndex={c1.charities.length}
            pageNum={7}
            isFirstCausePage={false}
            theme="teal"
          />
        ),
      },
    ];

    let next = 8;
    if (c2) {
      list.push(
        {
          num: 8,
          shortLabel: `${c2.shortName} (1–8)`,
          group: 'doc2',
          node: (
            <CharityDirectoryPage
              model={model}
              cause={c2}
              startIndex={0}
              endIndex={8}
              pageNum={8}
              isFirstCausePage={false}
              theme="blue"
            />
          ),
        },
        {
          num: 9,
          shortLabel: `${c2.shortName} (9–15)`,
          group: 'doc2',
          node: (
            <CharityDirectoryPage
              model={model}
              cause={c2}
              startIndex={8}
              endIndex={c2.charities.length}
              pageNum={9}
              isFirstCausePage={false}
              theme="blue"
            />
          ),
        }
      );
      next = 10;
    }

    list.push(
      {
        num: next,
        shortLabel: 'Legacy Engine',
        group: 'doc3',
        node: <PageBlueprintEngine model={model} pageNum={next} />,
      },
      {
        num: next + 1,
        shortLabel: 'Build Phases',
        group: 'doc3',
        node: <PageBlueprintPhases model={model} pageNum={next + 1} />,
      },
      {
        num: next + 2,
        shortLabel: 'Protect Legacy',
        group: 'doc3',
        node: <PageBlueprintProtect model={model} pageNum={next + 2} />,
      }
    );

    return list;
  }, [model]);

  useEffect(() => {
    if (currentPage > pages.length) setCurrentPage(1);
  }, [pages.length, currentPage]);

  const handleDownloadPdf = async () => {
    setBusyAction('pdf');
    try {
      const { downloadIllustratedPdf } = await import('../utils/generateIllustratedPdf');
      const filename = await downloadIllustratedPdf(form);
      toast.success(`Downloaded ${filename}`, {
        description: `${model.totalPages}-page full-color Illustrated PDF ready to share or print.`,
      });
    } catch (err) {
      console.error(err);
      toast.error('Could not build PDF. Please try again.');
    } finally {
      setBusyAction(null);
    }
  };

  const handlePrintPdf = async () => {
    setBusyAction('print');
    try {
      toast.info('Preparing full-color print edition…');
      const { printIllustratedPdf } = await import('../utils/generateIllustratedPdf');
      await printIllustratedPdf(form);
    } catch (err) {
      console.error(err);
      window.print();
    } finally {
      setBusyAction(null);
    }
  };

  const handleDownloadDocx = async () => {
    setBusyAction('docx');
    try {
      const { downloadIllustratedDocx } = await import('../utils/generateIllustratedDocx');
      const filename = await downloadIllustratedDocx(form);
      toast.success(`Downloaded ${filename}`, {
        description: 'Full-color illustrated Word (.DOCX) with embedded photography.',
      });
    } catch (err) {
      console.error(err);
      toast.error('Could not build Word document.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(buildClaudePrompt(form));
      setCopiedPrompt(true);
      toast.success('Copied personalized Claude AI legacy prompt!');
      setTimeout(() => setCopiedPrompt(false), 2500);
    } catch {
      toast.error('Could not copy to clipboard.');
    }
  };

  const activeObj = pages[currentPage - 1] || pages[0];
  const blueprintStartPage = model.selectedCauses.length >= 2 ? 10 : 8;

  return (
    <div className="space-y-6">
      {/* Ready Banner + Primary Export Actions */}
      <div className="no-print rounded-2xl border-2 border-[#d6a84b]/50 bg-gradient-to-br from-[#061d35] via-[#0b2a47] to-[#08213a] p-5 sm:p-7 text-white shadow-2xl">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#d6a84b]/20 border border-[#d6a84b]/40 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#f0daa5]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Your {model.totalPages}-Page Full-Color Illustrated Edition Is Ready</span>
            </div>
            <h3 className="font-serif text-2xl sm:text-3xl font-bold text-white">
              {model.foundationName}
            </h3>
            <p className="text-xs sm:text-sm text-slate-300">
              Prepared for <strong className="text-[#f0daa5]">{model.foundersFull}</strong> ·{' '}
              {model.selectedCauses.map((c) => c.shortName).join(' & ')} · Crisp vector US Letter
              PDF &amp; Illustrated Word
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={busyAction !== null}
              className="flp-btn-gold inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold shadow-lg disabled:opacity-60"
            >
              {busyAction === 'pdf' ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" />
              )}
              <span>
                {busyAction === 'pdf'
                  ? 'Building PDF…'
                  : `Download Illustrated PDF (${model.totalPages} Pages)`}
              </span>
            </button>

            <button
              type="button"
              onClick={handlePrintPdf}
              disabled={busyAction !== null}
              className="flp-btn-teal inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-bold shadow-md disabled:opacity-60"
            >
              {busyAction === 'print' ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Printer className="h-4 w-4" />
              )}
              <span>{busyAction === 'print' ? 'Preparing Print…' : 'Print Full-Color'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadDocx}
              disabled={busyAction !== null}
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 hover:bg-white/20 px-4 py-3 text-sm font-semibold text-white transition-all disabled:opacity-60"
            >
              {busyAction === 'docx' ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <FileText className="h-4 w-4" />
              )}
              <span>{busyAction === 'docx' ? 'Building…' : 'Illustrated Word (.DOCX)'}</span>
            </button>
          </div>
        </div>

        {/* Optional Claude AI Enhancement Row */}
        <div className="mt-4 pt-4 border-t border-white/15 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300">
          <span>
            Want an expanded narrative edition too? Launch your personalized prompt in Claude AI:
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={getClaudeUrl(form)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#7fdbd2]/40 bg-[#087e79]/25 hover:bg-[#087e79]/40 px-3 py-1.5 font-semibold text-[#7fdbd2] transition-colors"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Open in Claude AI</span>
            </a>
            <button
              type="button"
              onClick={handleCopyPrompt}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/5 hover:bg-white/15 px-3 py-1.5 font-semibold text-slate-200 transition-colors"
            >
              {copiedPrompt ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedPrompt ? 'Copied Prompt' : 'Copy AI Prompt'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Booklet Controls Bar */}
      <div className="no-print flex flex-col md:flex-row md:items-center justify-between gap-3 rounded-2xl border border-[color:var(--flp-border)] bg-[color:var(--flp-surface-subtle)] px-4 py-3">
        {/* Quick Document Jump Tabs */}
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { label: 'Cover', page: 1, match: 'cover' },
            { label: '01 Letter (P2–5)', page: 2, match: 'doc1' },
            {
              label: `02 Partners (P6–${blueprintStartPage - 1})`,
              page: 6,
              match: 'doc2',
            },
            {
              label: `03 Blueprint (P${blueprintStartPage}–${pages.length})`,
              page: blueprintStartPage,
              match: 'doc3',
            },
          ].map((tab) => {
            const isActive = viewMode === 'flipbook' && activeObj.group === tab.match;
            return (
              <button
                key={tab.label}
                type="button"
                onClick={() => {
                  setViewMode('flipbook');
                  setCurrentPage(tab.page);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                  isActive
                    ? 'bg-[#061d35] text-[#f0daa5] shadow-sm'
                    : 'text-[color:var(--flp-text-secondary)] hover:bg-[color:var(--flp-surface-strong)]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Mode Toggle + Page Stepper */}
        <div className="flex items-center justify-between md:justify-end gap-2">
          <div className="inline-flex rounded-lg border border-[color:var(--flp-border)] bg-[color:var(--flp-surface-strong)] p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('flipbook')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-bold transition-all ${
                viewMode === 'flipbook'
                  ? 'bg-[color:var(--flp-teal)] text-white'
                  : 'text-[color:var(--flp-text-muted)]'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Flipbook</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('all')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-bold transition-all ${
                viewMode === 'all'
                  ? 'bg-[color:var(--flp-teal)] text-white'
                  : 'text-[color:var(--flp-text-muted)]'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              <span>All {pages.length} Pages</span>
            </button>
          </div>

          {viewMode === 'flipbook' && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Previous page"
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="rounded-lg border border-[color:var(--flp-border)] bg-[color:var(--flp-surface-strong)] p-1.5 text-[color:var(--flp-text-primary)] hover:border-[color:var(--flp-gold)] disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="min-w-[68px] text-center text-xs font-bold text-[color:var(--flp-text-primary)]">
                {String(currentPage).padStart(2, '0')} / {String(pages.length).padStart(2, '0')}
              </span>
              <button
                type="button"
                aria-label="Next page"
                disabled={currentPage >= pages.length}
                onClick={() => setCurrentPage((p) => Math.min(pages.length, p + 1))}
                className="rounded-lg border border-[color:var(--flp-border)] bg-[color:var(--flp-surface-strong)] p-1.5 text-[color:var(--flp-text-primary)] hover:border-[color:var(--flp-gold)] disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Rendered Pages Area */}
      <div className="report-print-root rounded-2xl border border-[color:var(--flp-border)] bg-[#0b1929]/40 p-3 sm:p-6">
        {viewMode === 'flipbook' ? (
          <div className="space-y-4">
            <div className="no-print text-center text-xs font-semibold text-[color:var(--flp-text-muted)]">
              Page {activeObj.num} of {pages.length} —{' '}
              <span className="text-[color:var(--flp-text-primary)]">{activeObj.shortLabel}</span>
            </div>

            <ScaledLetterSheet pageLabel={activeObj.shortLabel}>
              {activeObj.node}
            </ScaledLetterSheet>

            {/* Numbered Page Strip */}
            <div className="no-print flex flex-wrap items-center justify-center gap-1.5 pt-2">
              {pages.map((p) => {
                const active = p.num === currentPage;
                return (
                  <button
                    key={p.num}
                    type="button"
                    onClick={() => setCurrentPage(p.num)}
                    title={`Page ${p.num}: ${p.shortLabel}`}
                    className={`h-8 min-w-[32px] rounded-lg px-2 text-xs font-bold transition-all border ${
                      active
                        ? 'border-[#d6a84b] bg-[#061d35] text-[#f0daa5] shadow-md scale-105'
                        : 'border-[color:var(--flp-border)] bg-[color:var(--flp-surface-strong)] text-[color:var(--flp-text-muted)] hover:text-[color:var(--flp-text-primary)]'
                    }`}
                  >
                    {p.num}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            {pages.map((p) => (
              <div key={p.num} className="space-y-2">
                <div className="no-print text-center text-xs font-semibold text-[color:var(--flp-text-muted)]">
                  Page {String(p.num).padStart(2, '0')} / {String(pages.length).padStart(2, '0')} —{' '}
                  <span className="text-[color:var(--flp-text-primary)]">{p.shortLabel}</span>
                </div>
                <ScaledLetterSheet pageLabel={p.shortLabel}>{p.node}</ScaledLetterSheet>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
