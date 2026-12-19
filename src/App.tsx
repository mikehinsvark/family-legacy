import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ExternalLink,
  Moon,
  Shield,
  Sparkles,
  Sun,
  Menu,
  X,
  Quote,
} from 'lucide-react';
import { Toaster, toast } from 'sonner';
import {
  BOBBY_SAMPLE_FORM,
  BUILD_PHASES,
  CARING_BENCHMARK,
  CAUSE_CATEGORIES,
  CAUTIONARY_TALES,
  DBR_ECOSYSTEM,
  EMPTY_FORM,
  FIVE_LAYERS,
  HOW_IT_WORKS_STEPS,
  LIFESTYLE_GALLERY,
  PUBLIC_BENCHMARKS,
  TESTIMONIALS,
  THREE_DOCUMENTS,
  WILLIAMS_STATS,
  type LegacyFormState,
} from './data/legacyData';
import { GlowCard } from './components/GlowCard';
import { HeroStudio } from './components/HeroStudio';
import { SectionNavigator, type SectionNavItem } from './components/SectionNavigator';
import { BobbySampleShowcase } from './components/BobbySampleShowcase';
import { LegacyBuilder } from './components/LegacyBuilder';

const NAV_SECTIONS: SectionNavItem[] = [
  { id: 'hero', label: 'Home' },
  { id: 'why', label: 'Why It Matters' },
  { id: 'documents', label: '3 Documents' },
  { id: 'sample', label: 'Illustrated Sample' },
  { id: 'architecture', label: '5-Layer Engine' },
  { id: 'causes', label: '8 Causes' },
  { id: 'builder', label: 'Legacy Builder' },
];

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      const saved = localStorage.getItem('flp-theme');
      return saved === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeLayerIdx, setActiveLayerIdx] = useState(0);
  const [activeCauseIdx, setActiveCauseIdx] = useState(0);
  const [form, setForm] = useState<LegacyFormState>({ ...EMPTY_FORM });
  const [builderStep, setBuilderStep] = useState(1);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('flp-theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'));

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleLoadBobbyAndOpenBuilder = () => {
    setForm({ ...BOBBY_SAMPLE_FORM });
    setBuilderStep(5);
    toast.success('Loaded Bobby Family 12-Page Illustrated Edition into the live viewer!');
    setTimeout(() => scrollToSection('builder'), 60);
  };

  const handleSelectCauseFromExplorer = (causeName: string) => {
    setForm((prev) => {
      if (prev.causes.includes(causeName)) return prev;
      const nextCauses =
        prev.causes.length >= 2 ? [prev.causes[0], causeName] : [...prev.causes, causeName];
      return { ...prev, causes: nextCauses };
    });
    toast.success(`Added "${causeName}" to your Family Legacy Builder!`);
    scrollToSection('builder');
  };

  const selectedCause = CAUSE_CATEGORIES[activeCauseIdx];
  const selectedLayer = FIVE_LAYERS[activeLayerIdx];

  return (
    <div className="min-h-screen relative">
      <Toaster position="bottom-right" richColors theme={theme} />

      {/* Ambient top glow */}
      <div className="flp-hero-bg-glow no-print" />

      {/* ── TOP HEADER ──────────────────────────────────────────────── */}
      <header className="flp-top-header no-print sticky top-0 z-40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between gap-4">
            <a
              href="#hero"
              className="flex items-center gap-2.5 group"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('hero');
              }}
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#d6a84b] to-[#a7781c] text-[#061d35] font-serif font-bold text-lg shadow-md">
                FL
              </div>
              <div>
                <div className="font-serif text-base font-bold leading-none text-[color:var(--flp-text-primary)]">
                  FamilyLegacy<span className="text-[color:var(--flp-gold-text)]">.pro</span>
                </div>
                <div className="text-[10px] font-semibold uppercase tracking-wider text-[color:var(--flp-text-muted)] mt-0.5">
                  Dreams Business Resources
                </div>
              </div>
            </a>

            <nav className="hidden lg:flex items-center gap-6 text-xs font-semibold text-[color:var(--flp-text-secondary)]">
              {[
                { id: 'why', label: 'Why It Matters' },
                { id: 'documents', label: '3 Documents' },
                { id: 'sample', label: 'Illustrated Sample' },
                { id: 'architecture', label: '5-Layer Engine' },
                { id: 'causes', label: 'Causes' },
              ].map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => scrollToSection(link.id)}
                  className="hover:text-[color:var(--flp-gold-text)] transition-colors"
                >
                  {link.label}
                </button>
              ))}
            </nav>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[color:var(--flp-border)] bg-[color:var(--flp-surface)] text-[color:var(--flp-text-secondary)] hover:border-[color:var(--flp-gold)] hover:text-[color:var(--flp-gold-text)] transition-all"
              >
                {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>

              <button
                type="button"
                onClick={() => scrollToSection('builder')}
                className="flp-btn-gold hidden sm:inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold shadow-md"
              >
                <span>Build My Legacy</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((v) => !v)}
                aria-label="Toggle navigation menu"
                className="lg:hidden flex h-9 w-9 items-center justify-center rounded-xl border border-[color:var(--flp-border)] bg-[color:var(--flp-surface)] text-[color:var(--flp-text-primary)]"
              >
                {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {mobileMenuOpen && (
            <div className="lg:hidden pb-4 pt-2 border-t border-[color:var(--flp-border)] flex flex-col gap-2">
              {NAV_SECTIONS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => scrollToSection(s.id)}
                  className="text-left rounded-lg px-3 py-2 text-sm font-semibold text-[color:var(--flp-text-secondary)] hover:bg-[color:var(--flp-surface-subtle)]"
                >
                  {s.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </header>

      {/* Right-side Floating Section Dots */}
      <SectionNavigator sections={NAV_SECTIONS} />

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-24 pb-24 pt-10 sm:pt-14">
        {/* ── 1. HERO SECTION ───────────────────────────────────────── */}
        <section id="hero" className="no-print scroll-mt-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[color:var(--flp-teal)]/40 bg-[color:var(--flp-teal-soft)] px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[color:var(--flp-teal-text)]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Now With 12-Page Full-Color Illustrated PDF &amp; Print</span>
              </div>

              <h1 className="font-serif text-4xl sm:text-5xl lg:text-[54px] font-bold tracking-tight leading-[1.08] text-[color:var(--flp-text-primary)]">
                Design Your Family Legacy{' '}
                <span className="text-[color:var(--flp-gold-text)]">
                  Before the Money Arrives
                </span>
              </h1>

              <p className="text-base sm:text-lg leading-relaxed text-[color:var(--flp-text-secondary)]">
                In 8 minutes, create a permanent, heirloom-quality{' '}
                <strong className="text-[color:var(--flp-text-primary)]">
                  12-Page Full-Color Illustrated Family Legacy Package
                </strong>{' '}
                — combining your Founder&apos;s Letter, 30 vetted Charitable Partners, and 5-Layer
                Master Blueprint ready to download as a crisp PDF, print in color, or save to Word.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <button
                  type="button"
                  onClick={() => scrollToSection('builder')}
                  className="flp-btn-gold inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold shadow-xl"
                >
                  <span>Build My Illustrated Legacy</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={handleLoadBobbyAndOpenBuilder}
                  className="flp-btn-outline inline-flex items-center gap-2 rounded-xl px-5 py-3.5 text-sm font-bold"
                >
                  <span>View Bobby&apos;s 12-Page Sample</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs font-semibold text-[color:var(--flp-text-muted)]">
                <span className="inline-flex items-center gap-1.5">
                  <Shield className="h-4 w-4 text-[color:var(--flp-teal)]" />
                  100% Private (Generated In-Browser)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Award className="h-4 w-4 text-[color:var(--flp-gold-text)]" />
                  120 Independently Rated Charities
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[color:var(--flp-teal)]" />
                  Complimentary via DBR
                </span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <HeroStudio />
            </div>
          </div>
        </section>

        {/* ── 2. WHY IT MATTERS & BENCHMARKS ────────────────────────── */}
        <section id="why" className="no-print scroll-mt-24 space-y-10">
          <div className="max-w-3xl space-y-3">
            <span className="text-xs font-bold uppercase tracking-[0.14em] text-[color:var(--flp-teal-text)]">
              The 95% Governance Gap
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[color:var(--flp-text-primary)]">
              Why 90% of Family Fortunes Vanish by the Third Generation
            </h2>
            <p className="text-sm sm:text-base text-[color:var(--flp-text-secondary)] leading-relaxed">
              The landmark 20-year Williams Group study of 3,200 wealthy families proved that
              fortunes almost never fail because of bad investments. Only 5% fail from investing —
              while 60% fail from broken trust &amp; communication and 25% from unprepared heirs.
            </p>
          </div>

          {/* 4 Williams Group Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {WILLIAMS_STATS.map((st) => (
              <GlowCard key={st.label} accent={st.accent} className="rounded-2xl p-6 text-center">
                <div className="font-serif text-4xl sm:text-5xl font-bold text-[color:var(--flp-text-primary)]">
                  {st.value}
                </div>
                <div className="mt-2 text-xs sm:text-sm font-semibold text-[color:var(--flp-text-secondary)]">
                  {st.label}
                </div>
              </GlowCard>
            ))}
          </div>

          {/* Cautionary Tales */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3.5">
            {CAUTIONARY_TALES.map((tale) => (
              <GlowCard key={tale.family} accent="navy" className="rounded-2xl p-4 flex flex-col">
                <div className="font-serif text-base font-bold text-[color:var(--flp-text-primary)]">
                  {tale.family}
                </div>
                <div className="mt-0.5 text-[11px] font-bold text-[color:var(--flp-teal-text)]">
                  {tale.shortEra}
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-[color:var(--flp-text-secondary)]">
                  {tale.lesson}
                </p>
              </GlowCard>
            ))}
          </div>

          {/* Public Benchmarks */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {PUBLIC_BENCHMARKS.map((bm) => (
              <GlowCard
                key={bm.id}
                accent="gold"
                className="rounded-2xl p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="font-serif text-3xl font-bold text-[color:var(--flp-gold-text)]">
                    {bm.stat}
                  </div>
                  <div className="mt-1 text-sm font-bold text-[color:var(--flp-text-primary)]">
                    {bm.label}
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[color:var(--flp-text-secondary)]">
                    {bm.detail}
                  </p>
                </div>
                <a
                  href={bm.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-1 text-[11px] font-bold text-[color:var(--flp-teal-text)] hover:underline"
                >
                  <span>Source: {bm.sourceLabel}</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </GlowCard>
            ))}
          </div>

          <div className="rounded-2xl border border-[color:var(--flp-border)] bg-[color:var(--flp-surface-subtle)] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-xs sm:text-sm text-[color:var(--flp-text-secondary)] leading-relaxed">
              {CARING_BENCHMARK.summary}
            </p>
            <a
              href={CARING_BENCHMARK.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 inline-flex items-center gap-1.5 text-xs font-bold text-[color:var(--flp-gold-text)] hover:underline"
            >
              <span>{CARING_BENCHMARK.sourceLabel}</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </section>

        {/* ── 3. THE THREE DOCUMENTS ────────────────────────────────── */}
        <section id="documents" className="no-print scroll-mt-24 space-y-8">
          <div className="max-w-3xl space-y-3">
            <span className="text-xs font-bold uppercase tracking-[0.14em] text-[color:var(--flp-gold-text)]">
              One Cohesive Illustrated Keepsake Book
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[color:var(--flp-text-primary)]">
              Three Founding Documents Bound Into One 12-Page Full-Color Edition
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {THREE_DOCUMENTS.map((doc) => (
              <GlowCard
                key={doc.id}
                accent={doc.accent}
                className="rounded-3xl overflow-hidden flex flex-col"
              >
                <div className="relative h-44 w-full overflow-hidden bg-[#061d35]">
                  <img
                    src={doc.image}
                    alt={doc.title}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#061d35]/90 via-[#061d35]/20 to-transparent" />
                  <span className="absolute bottom-3 left-4 rounded-full bg-[#061d35]/85 border border-[#d6a84b]/50 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#f0daa5]">
                    {doc.num}
                  </span>
                </div>
                <div className="p-6 flex-1 flex flex-col">
                  <h3 className="font-serif text-2xl font-bold text-[color:var(--flp-text-primary)]">
                    {doc.title}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-[color:var(--flp-text-secondary)] leading-relaxed">
                    {doc.subtitle}
                  </p>
                  <ul className="mt-5 space-y-2 text-xs text-[color:var(--flp-text-secondary)]">
                    {doc.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[color:var(--flp-teal)] mt-0.5" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </GlowCard>
            ))}
          </div>
        </section>

        {/* ── 4. BOBBY ILLUSTRATED EDITION SHOWCASE ─────────────────── */}
        <section id="sample" className="no-print scroll-mt-24">
          <BobbySampleShowcase onLoadSample={handleLoadBobbyAndOpenBuilder} />
        </section>

        {/* ── 5. 5-LAYER WEALTH ARCHITECTURE ────────────────────────── */}
        <section id="architecture" className="no-print scroll-mt-24 space-y-8">
          <div className="max-w-3xl space-y-3">
            <span className="text-xs font-bold uppercase tracking-[0.14em] text-[color:var(--flp-teal-text)]">
              Document 03 · Master Blueprint Preview
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[color:var(--flp-text-primary)]">
              The 5-Layer Wealth-to-Philanthropy Legacy Engine
            </h2>
            <p className="text-sm sm:text-base text-[color:var(--flp-text-secondary)]">
              Every generated report diagrams your family&apos;s exact 5-layer engine — starting
              with recurring residual income and compounding into a self-sustaining Private Family
              Foundation.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 space-y-2.5">
              {FIVE_LAYERS.map((layer, idx) => {
                const active = idx === activeLayerIdx;
                return (
                  <button
                    key={layer.layer}
                    type="button"
                    onClick={() => setActiveLayerIdx(idx)}
                    className={`w-full rounded-2xl border p-4 text-left transition-all ${
                      active
                        ? 'border-[color:var(--flp-gold)] bg-[color:var(--flp-gold-soft)] shadow-md'
                        : 'border-[color:var(--flp-border)] bg-[color:var(--flp-surface)] hover:border-[color:var(--flp-teal)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[color:var(--flp-teal-text)]">
                        {layer.layer}
                      </span>
                      <span className="text-[11px] text-[color:var(--flp-text-muted)]">
                        {layer.role}
                      </span>
                    </div>
                    <div className="mt-1 font-serif text-lg font-bold text-[color:var(--flp-text-primary)]">
                      {layer.name}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-7 space-y-6">
              <GlowCard accent={selectedLayer.accent} className="rounded-3xl p-6 sm:p-8">
                <span className="inline-block rounded-full bg-[color:var(--flp-teal-soft)] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[color:var(--flp-teal-text)]">
                  {selectedLayer.layer} · {selectedLayer.role}
                </span>
                <h3 className="mt-3 font-serif text-2xl sm:text-3xl font-bold text-[color:var(--flp-text-primary)]">
                  {selectedLayer.name}
                </h3>
                <p className="mt-3 text-sm sm:text-base leading-relaxed text-[color:var(--flp-text-secondary)]">
                  {selectedLayer.summary}
                </p>
                <div className="mt-6 space-y-2.5">
                  {selectedLayer.highlights.map((h) => (
                    <div
                      key={h}
                      className="flex items-center gap-2.5 rounded-xl border border-[color:var(--flp-border)] bg-[color:var(--flp-surface-subtle)] px-4 py-3 text-xs sm:text-sm font-medium text-[color:var(--flp-text-primary)]"
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[color:var(--flp-gold-text)]" />
                      <span>{h}</span>
                    </div>
                  ))}
                </div>
              </GlowCard>

              {/* 3-Phase Build Sequence */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {BUILD_PHASES.map((phase) => (
                  <GlowCard key={phase.phase} accent={phase.accent} className="rounded-2xl p-4">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[color:var(--flp-gold-text)]">
                      {phase.phase}
                    </div>
                    <div className="mt-1 font-serif text-lg font-bold text-[color:var(--flp-text-primary)]">
                      {phase.title}
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[color:var(--flp-text-secondary)]">
                      {phase.detail}
                    </p>
                  </GlowCard>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── 6. 8 CAUSE CATEGORIES & 120 VETTED CHARITIES ──────────── */}
        <section id="causes" className="no-print scroll-mt-24 space-y-8">
          <div className="max-w-3xl space-y-3">
            <span className="text-xs font-bold uppercase tracking-[0.14em] text-[color:var(--flp-gold-text)]">
              Document 02 · 120 Independently Rated Charities
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[color:var(--flp-text-primary)]">
              Explore All 8 Illustrated Cause Categories
            </h2>
            <p className="text-sm sm:text-base text-[color:var(--flp-text-secondary)]">
              Every single cause includes bespoke golden-hour editorial imagery and 15 top-rated
              organizations ready to populate your Illustrated Charitable Partners directory.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {CAUSE_CATEGORIES.map((cause, idx) => {
              const active = idx === activeCauseIdx;
              return (
                <button
                  key={cause.id}
                  type="button"
                  onClick={() => setActiveCauseIdx(idx)}
                  className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition-all ${
                    active
                      ? 'border-[color:var(--flp-gold)] bg-[color:var(--flp-gold-soft)] text-[color:var(--flp-gold-text)] shadow-sm'
                      : 'border-[color:var(--flp-border)] bg-[color:var(--flp-surface)] text-[color:var(--flp-text-secondary)] hover:border-[color:var(--flp-teal)]'
                  }`}
                >
                  {cause.shortName}
                </button>
              );
            })}
          </div>

          <GlowCard accent={selectedCause.accent} className="rounded-3xl overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-span-4 relative min-h-[240px] bg-[#061d35]">
                <img
                  src={selectedCause.image}
                  alt={selectedCause.name}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#061d35]/95 via-[#061d35]/35 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 text-white space-y-2.5">
                  <span className="inline-block rounded-full bg-[#d6a84b]/25 border border-[#d6a84b]/50 px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#f0daa5]">
                    15 Vetted Partners Included
                  </span>
                  <h3 className="font-serif text-2xl font-bold">{selectedCause.name}</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">{selectedCause.tagline}</p>
                  <button
                    type="button"
                    onClick={() => handleSelectCauseFromExplorer(selectedCause.name)}
                    className="flp-btn-gold mt-2 inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold"
                  >
                    <span>Select for My Legacy</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="lg:col-span-8 p-5 sm:p-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 max-h-[420px] overflow-y-auto pr-1">
                  {selectedCause.charities.map((ch, idx) => (
                    <div
                      key={ch.name}
                      className="rounded-xl border border-[color:var(--flp-border)] bg-[color:var(--flp-surface-subtle)] p-3"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-[color:var(--flp-teal)] text-[10px] font-bold text-white">
                          {idx + 1}
                        </span>
                        <span className="rounded bg-[color:var(--flp-gold-soft)] px-2 py-0.5 text-[10px] font-bold text-[color:var(--flp-gold-text)]">
                          {ch.shortRating}
                        </span>
                      </div>
                      <div className="text-xs font-bold text-[color:var(--flp-text-primary)] leading-snug">
                        {ch.name}
                      </div>
                      <p className="mt-1 text-[11px] text-[color:var(--flp-text-muted)] line-clamp-2 leading-snug">
                        {ch.mission}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </GlowCard>
        </section>

        {/* ── 7. HOW IT WORKS + LIFESTYLE GALLERY + TESTIMONIALS ─────── */}
        <section className="no-print space-y-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {HOW_IT_WORKS_STEPS.map((st) => (
              <GlowCard key={st.step} accent={st.accent} className="rounded-2xl p-5">
                <div className="font-serif text-3xl font-bold text-[color:var(--flp-gold-text)]">
                  {st.step}
                </div>
                <h3 className="mt-2 font-serif text-lg font-bold text-[color:var(--flp-text-primary)]">
                  {st.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[color:var(--flp-text-secondary)]">
                  {st.text}
                </p>
              </GlowCard>
            ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {LIFESTYLE_GALLERY.map((photo) => (
              <div
                key={photo.src}
                className="overflow-hidden rounded-2xl border border-[color:var(--flp-border)] aspect-[4/3] bg-[#061d35]"
              >
                <img
                  src={photo.src}
                  alt={photo.alt}
                  loading="lazy"
                  className="h-full w-full object-cover hover:scale-105 transition-transform duration-500"
                />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {TESTIMONIALS.map((t) => (
              <GlowCard
                key={t.location}
                accent={t.accent}
                className="rounded-2xl p-6 flex flex-col justify-between"
              >
                <div>
                  <Quote className="h-6 w-6 text-[color:var(--flp-gold-text)] opacity-70 mb-3" />
                  <p className="text-sm italic leading-relaxed text-[color:var(--flp-text-primary)]">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-[color:var(--flp-border)] text-xs">
                  <div className="font-bold text-[color:var(--flp-text-primary)]">{t.role}</div>
                  <div className="text-[color:var(--flp-text-muted)]">{t.location}</div>
                </div>
              </GlowCard>
            ))}
          </div>
        </section>

        {/* ── 8. LIVE 5-STEP ILLUSTRATED LEGACY BUILDER ─────────────── */}
        <section id="builder" className="scroll-mt-24 space-y-6">
          <div className="no-print max-w-3xl space-y-2.5">
            <span className="text-xs font-bold uppercase tracking-[0.14em] text-[color:var(--flp-gold-text)]">
              Interactive Full-Color Keepsake Generator
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[color:var(--flp-text-primary)]">
              Build Your Personalized 12-Page Illustrated Family Legacy
            </h2>
            <p className="text-sm sm:text-base text-[color:var(--flp-text-secondary)]">
              Complete the 5 guided steps below — or click{' '}
              <button
                type="button"
                onClick={handleLoadBobbyAndOpenBuilder}
                className="font-bold text-[color:var(--flp-gold-text)] underline hover:brightness-110"
              >
                Load Bobby Sample
              </button>{' '}
              to test the instant full-color PDF download, print, and illustrated Word export right
              away.
            </p>
          </div>

          <LegacyBuilder
            form={form}
            setForm={setForm}
            step={builderStep}
            setStep={setBuilderStep}
          />
        </section>

        {/* ── 9. DREAMS BUSINESS RESOURCES ECOSYSTEM ────────────────── */}
        <section
          id="ecosystem"
          className="no-print space-y-6 pt-6 border-t border-[color:var(--flp-border)]"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[color:var(--flp-teal-text)]">
                Powered by Dreams Business Resources
              </span>
              <h2 className="font-serif text-2xl font-bold text-[color:var(--flp-text-primary)] mt-1">
                Explore the Full DBR Legacy &amp; Residual Income Ecosystem
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {DBR_ECOSYSTEM.map((item) => (
              <a
                key={item.name}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between rounded-2xl border border-[color:var(--flp-border)] bg-[color:var(--flp-surface)] px-5 py-4 hover:border-[color:var(--flp-gold)] transition-all"
              >
                <div>
                  <div className="text-sm font-bold text-[color:var(--flp-text-primary)] group-hover:text-[color:var(--flp-gold-text)] transition-colors">
                    {item.name}
                  </div>
                  <div className="text-xs text-[color:var(--flp-text-muted)] mt-0.5">
                    {item.tagline}
                  </div>
                </div>
                <ExternalLink className="h-4 w-4 text-[color:var(--flp-text-muted)] group-hover:text-[color:var(--flp-gold-text)]" />
              </a>
            ))}
          </div>
        </section>
      </main>

      {/* ── FOOTER ──────────────────────────────────────────────────── */}
      <footer className="no-print border-t border-[color:var(--flp-border)] bg-[color:var(--flp-surface-subtle)] py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="font-serif text-lg font-bold text-[color:var(--flp-text-primary)]">
              FamilyLegacy.pro · Illustrated Edition
            </div>
            <p className="text-xs text-[color:var(--flp-text-muted)] max-w-xl leading-relaxed">
              A complimentary gift from Dreams Business Resources (RenewalsForLife.com). All legacy
              reports are generated 100% locally in your browser — we never store your family&apos;s
              personal stories or uploaded photos on any server. Illustrative framework only; please
              consult qualified legal, estate, and tax advisers for formal entity setup.
            </p>
          </div>
          <div className="text-xs text-[color:var(--flp-text-muted)]">
            © {new Date().getFullYear()} Dreams Business Resources. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
