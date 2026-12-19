import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ImagePlus,
  RotateCcw,
  Sparkles,
  Trash2,
  UserCheck,
  Heart,
  Compass,
  HandHeart,
  BookOpen,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  BOBBY_SAMPLE_FORM,
  CAUSE_CATEGORIES,
  EMPTY_FORM,
  type LegacyFormState,
} from '../data/legacyData';
import {
  getFoundationName,
  getFoundersLine,
  validateStep1,
  validateStep4,
} from '../utils/reportContent';
import { GlowCard } from './GlowCard';
import { IllustratedBookletViewer } from './IllustratedBookletViewer';

interface LegacyBuilderProps {
  form: LegacyFormState;
  setForm: React.Dispatch<React.SetStateAction<LegacyFormState>>;
  step: number;
  setStep: React.Dispatch<React.SetStateAction<number>>;
}

const STEPS = [
  { num: 1, title: 'Your Family', icon: UserCheck },
  { num: 2, title: 'Your Stories', icon: Heart },
  { num: 3, title: 'Mission & Beliefs', icon: Compass },
  { num: 4, title: 'Your Causes', icon: HandHeart },
  { num: 5, title: 'Illustrated Book', icon: BookOpen },
];

export const LegacyBuilder: React.FC<LegacyBuilderProps> = ({
  form,
  setForm,
  step,
  setStep,
}) => {
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const updateField = <K extends keyof LegacyFormState>(key: K, value: LegacyFormState[K]) => {
    setError(null);
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const toggleCause = (causeName: string) => {
    setError(null);
    setForm((prev) => {
      if (prev.causes.includes(causeName)) {
        return { ...prev, causes: prev.causes.filter((c) => c !== causeName) };
      }
      if (prev.causes.length >= 2) {
        toast.info('You can choose up to 2 primary causes. Unselect one first to switch.');
        return prev;
      }
      return { ...prev, causes: [...prev.causes, causeName] };
    });
  };

  const handleCoverPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload a JPG, PNG, or WebP family photograph.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        // Resize smoothly to panoramic 1400px wide JPEG in-browser (100% private, fast PDF embed)
        const maxW = 1400;
        const scale = Math.min(1, maxW / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
          updateField('customCoverPhoto', dataUrl);
          toast.success('Custom family cover photo added (stays 100% private in your browser).');
        }
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const goNext = () => {
    if (step === 1) {
      const v = validateStep1(form);
      if (!v.valid) {
        setError(v.error || 'Please complete required family fields.');
        toast.error(v.error);
        return;
      }
    }
    if (step === 4) {
      const v = validateStep4(form);
      if (!v.valid) {
        setError(v.error || 'Please select at least 1 cause category.');
        toast.error(v.error);
        return;
      }
    }
    setError(null);
    setStep((s) => Math.min(5, s + 1));
  };

  const goPrev = () => {
    setError(null);
    setStep((s) => Math.max(1, s - 1));
  };

  const handleLoadBobby = () => {
    setForm({ ...BOBBY_SAMPLE_FORM });
    setStep(5);
    setError(null);
    toast.success('Loaded Bobby Family Sample into the live 12-Page Illustrated Viewer!');
  };

  const handleReset = () => {
    setForm({ ...EMPTY_FORM });
    setStep(1);
    setError(null);
    toast.info('Builder cleared. Ready to start your family legacy.');
  };

  return (
    <div className="space-y-6">
      {/* Top Action Strip: Stepper + Live Summary */}
      <div className="no-print flex flex-col lg:flex-row lg:items-center justify-between gap-4 rounded-2xl border border-[color:var(--flp-border)] bg-[color:var(--flp-surface)] px-5 py-4 backdrop-blur-md">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-[color:var(--flp-gold-text)]">
            Live Legacy Foundation Preview
          </div>
          <div className="font-serif text-xl font-bold text-[color:var(--flp-text-primary)]">
            {getFoundationName(form)}
          </div>
          <div className="text-xs text-[color:var(--flp-text-muted)]">
            Founders: <span className="text-[color:var(--flp-text-secondary)] font-semibold">{getFoundersLine(form)}</span>
            {form.causes.length > 0 && (
              <>
                {' · '}Causes:{' '}
                <span className="text-[color:var(--flp-teal-text)] font-semibold">
                  {form.causes.join(' & ')}
                </span>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleLoadBobby}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[color:var(--flp-gold)]/45 bg-[color:var(--flp-gold-soft)] px-3.5 py-2 text-xs font-bold text-[color:var(--flp-gold-text)] hover:brightness-110 transition-all"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Load Bobby Sample</span>
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="flp-btn-outline inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* 5-Step Progress Indicator */}
      <div className="no-print grid grid-cols-5 gap-2">
        {STEPS.map((s) => {
          const Icon = s.icon;
          const isCurrent = step === s.num;
          const isDone = step > s.num;
          return (
            <button
              key={s.num}
              type="button"
              onClick={() => {
                if (s.num <= step) {
                  setStep(s.num);
                } else if (s.num === 5) {
                  const v1 = validateStep1(form);
                  const v4 = validateStep4(form);
                  if (!v1.valid) {
                    toast.error(v1.error);
                    setStep(1);
                    return;
                  }
                  if (!v4.valid) {
                    toast.error(v4.error);
                    setStep(4);
                    return;
                  }
                  setStep(5);
                } else {
                  setStep(s.num);
                }
              }}
              className={`flex flex-col sm:flex-row items-center justify-center gap-1.5 rounded-xl border px-2 py-2.5 text-center transition-all ${
                isCurrent
                  ? 'border-[color:var(--flp-gold)] bg-[color:var(--flp-gold-soft)] text-[color:var(--flp-gold-text)] shadow-sm'
                  : isDone
                  ? 'border-[color:var(--flp-teal)]/50 bg-[color:var(--flp-teal-soft)] text-[color:var(--flp-teal-text)]'
                  : 'border-[color:var(--flp-border)] bg-[color:var(--flp-surface)] text-[color:var(--flp-text-muted)]'
              }`}
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold bg-black/15">
                {isDone ? <Check className="h-3 w-3" /> : <Icon className="h-3 w-3" />}
              </span>
              <span className="text-[11px] font-bold leading-tight">{s.title}</span>
            </button>
          );
        })}
      </div>

      {/* Main Step Card */}
      <GlowCard accent={step === 5 ? 'gold' : 'teal'} className="rounded-3xl p-5 sm:p-8">
        {error && (
          <div className="mb-5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm font-semibold text-rose-400">
            {error}
          </div>
        )}

        {/* ── STEP 1: YOUR FAMILY ───────────────────────────── */}
        {step === 1 && (
          <div className="space-y-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[color:var(--flp-teal-text)]">
                Step 1 of 5 · Family Identity
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[color:var(--flp-text-primary)] mt-1">
                Who is building this legacy?
              </h3>
              <p className="text-sm text-[color:var(--flp-text-secondary)] mt-1">
                Your names personalize the full-color cover, Founder&apos;s Letter salutation,
                generational steward flowchart, and gold-ruled signature lines.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[color:var(--flp-text-secondary)] mb-1.5">
                  Founder #1 First Name *
                </label>
                <input
                  type="text"
                  value={form.husband}
                  onChange={(e) => updateField('husband', e.target.value)}
                  placeholder="e.g., Ricky"
                  className="flp-input w-full rounded-xl px-4 py-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[color:var(--flp-text-secondary)] mb-1.5">
                  Co-Founder First Name (Optional)
                </label>
                <input
                  type="text"
                  value={form.wife}
                  onChange={(e) => updateField('wife', e.target.value)}
                  placeholder="e.g., Sue (leave blank if solo)"
                  className="flp-input w-full rounded-xl px-4 py-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[color:var(--flp-text-secondary)] mb-1.5">
                  Family Last Name *
                </label>
                <input
                  type="text"
                  value={form.lastname}
                  onChange={(e) => updateField('lastname', e.target.value)}
                  placeholder="e.g., Bobby"
                  className="flp-input w-full rounded-xl px-4 py-3 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[color:var(--flp-text-secondary)] mb-1.5">
                  Children&apos;s Names
                </label>
                <input
                  type="text"
                  value={form.children}
                  onChange={(e) => updateField('children', e.target.value)}
                  placeholder="e.g., Louis, Samantha"
                  className="flp-input w-full rounded-xl px-4 py-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[color:var(--flp-text-secondary)] mb-1.5">
                  Grandchildren&apos;s Names
                </label>
                <input
                  type="text"
                  value={form.grandchildren}
                  onChange={(e) => updateField('grandchildren', e.target.value)}
                  placeholder="e.g., Joey, Suzy"
                  className="flp-input w-full rounded-xl px-4 py-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[color:var(--flp-text-secondary)] mb-1.5">
                  Beloved Pets (Optional)
                </label>
                <input
                  type="text"
                  value={form.pets}
                  onChange={(e) => updateField('pets', e.target.value)}
                  placeholder="e.g., Cooper, Bella"
                  className="flp-input w-full rounded-xl px-4 py-3 text-sm"
                />
              </div>
            </div>

            {/* Optional Local Cover Photo Upload */}
            <div className="rounded-2xl border border-dashed border-[color:var(--flp-border-strong)] bg-[color:var(--flp-surface-subtle)] p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="h-14 w-20 shrink-0 overflow-hidden rounded-lg border border-[color:var(--flp-gold)]/50 bg-[#061d35]">
                  <img
                    src={form.customCoverPhoto || './assets/report/cover-family-sunset.jpg'}
                    alt="Cover preview"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div>
                  <div className="text-xs font-bold text-[color:var(--flp-text-primary)]">
                    Booklet Cover Photo{' '}
                    <span className="font-normal text-[color:var(--flp-text-muted)]">(Optional)</span>
                  </div>
                  <p className="text-xs text-[color:var(--flp-text-muted)] mt-0.5">
                    Includes our golden-hour sunset family photography by default, or upload your
                    own photo (processed 100% privately in your browser).
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleCoverPhotoUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flp-btn-outline inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold"
                >
                  <ImagePlus className="h-3.5 w-3.5" />
                  <span>{form.customCoverPhoto ? 'Change Photo' : 'Upload Family Photo'}</span>
                </button>
                {form.customCoverPhoto && (
                  <button
                    type="button"
                    onClick={() => updateField('customCoverPhoto', undefined)}
                    className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-2 text-rose-400 hover:bg-rose-500/20"
                    title="Revert to default editorial photo"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ── STEP 2: YOUR STORIES ──────────────────────────── */}
        {step === 2 && (
          <div className="space-y-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[color:var(--flp-teal-text)]">
                Step 2 of 5 · Where It Began
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[color:var(--flp-text-primary)] mt-1">
                Share the personal stories behind your heart
              </h3>
              <p className="text-sm text-[color:var(--flp-text-secondary)] mt-1">
                These appear in the &ldquo;Where It Began&rdquo; section of Page 2 alongside your
                founders portrait. Leave blank if you prefer our thoughtfully crafted default prose.
              </p>
            </div>

            <div className="space-y-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[color:var(--flp-text-secondary)] mb-1.5">
                  {form.husband.trim() || 'Founder #1'}&apos;s Origin Story
                </label>
                <textarea
                  rows={4}
                  value={form.storyHusband}
                  onChange={(e) => updateField('storyHusband', e.target.value)}
                  placeholder="A defining memory, turning point, or experience that shaped what you care about most..."
                  className="flp-input w-full rounded-xl px-4 py-3 text-sm leading-relaxed"
                />
              </div>

              {form.wife.trim() && (
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[color:var(--flp-text-secondary)] mb-1.5">
                    {form.wife.trim()}&apos;s Origin Story
                  </label>
                  <textarea
                    rows={4}
                    value={form.storyWife}
                    onChange={(e) => updateField('storyWife', e.target.value)}
                    placeholder="What shaped your co-founder's compassion, instincts, and vision for your family..."
                    className="flp-input w-full rounded-xl px-4 py-3 text-sm leading-relaxed"
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── STEP 3: MISSION, BELIEFS & MESSAGE ────────────── */}
        {step === 3 && (
          <div className="space-y-5">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[color:var(--flp-teal-text)]">
                Step 3 of 5 · Mission &amp; Philosophy
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[color:var(--flp-text-primary)] mt-1">
                What do you stand for — and want future generations to know?
              </h3>
              <p className="text-sm text-[color:var(--flp-text-secondary)] mt-1">
                Every prompt is optional; any field left empty automatically receives warm, elevated
                legacy prose tailored to your family.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[color:var(--flp-text-secondary)] mb-1.5">
                  Core Family Mission Statement
                </label>
                <textarea
                  rows={3}
                  value={form.mission}
                  onChange={(e) => updateField('mission', e.target.value)}
                  placeholder="e.g., Build perpetual wealth that protects those who cannot protect themselves..."
                  className="flp-input w-full rounded-xl px-4 py-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[color:var(--flp-text-secondary)] mb-1.5">
                  Core Values to Pass Down
                </label>
                <textarea
                  rows={3}
                  value={form.values}
                  onChange={(e) => updateField('values', e.target.value)}
                  placeholder="e.g., Integrity, compassion, stewardship, generosity, courage, family unity"
                  className="flp-input w-full rounded-xl px-4 py-3 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[color:var(--flp-text-secondary)] mb-1.5">
                Spiritual &amp; Philosophical Beliefs (&ldquo;What We Believe&rdquo;)
              </label>
              <textarea
                rows={3}
                value={form.beliefs}
                onChange={(e) => updateField('beliefs', e.target.value)}
                placeholder="Your guiding faith, sense of purpose, or connection to something larger than yourselves..."
                className="flp-input w-full rounded-xl px-4 py-3 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[color:var(--flp-text-secondary)] mb-1.5">
                Final Message to Grandchildren &amp; Future Stewards
              </label>
              <textarea
                rows={3}
                value={form.grandmessage}
                onChange={(e) => updateField('grandmessage', e.target.value)}
                placeholder="What do you hope your grandchildren feel 50 or 100 years from now when they sit on the board..."
                className="flp-input w-full rounded-xl px-4 py-3 text-sm"
              />
            </div>
          </div>
        )}

        {/* ── STEP 4: CHOOSE UP TO 2 CAUSES ─────────────────── */}
        {step === 4 && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[color:var(--flp-teal-text)]">
                  Step 4 of 5 · Philanthropic Calling
                </span>
                <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[color:var(--flp-text-primary)] mt-1">
                  Choose up to 2 cause categories ({form.causes.length}/2 selected)
                </h3>
                <p className="text-sm text-[color:var(--flp-text-secondary)] mt-1">
                  Each chosen cause automatically populates custom golden-hour photography and all
                  15 top-rated charities in your Illustrated Edition.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {CAUSE_CATEGORIES.map((cause) => {
                const selectedIdx = form.causes.indexOf(cause.name);
                const selected = selectedIdx !== -1;
                return (
                  <button
                    key={cause.id}
                    type="button"
                    onClick={() => toggleCause(cause.name)}
                    className={`group overflow-hidden rounded-2xl border-2 text-left transition-all ${
                      selected
                        ? 'border-[color:var(--flp-gold)] bg-[color:var(--flp-gold-soft)] shadow-lg scale-[1.01]'
                        : 'border-[color:var(--flp-border)] bg-[color:var(--flp-surface-subtle)] hover:border-[color:var(--flp-teal)]'
                    }`}
                  >
                    <div className="relative h-24 w-full overflow-hidden bg-[#061d35]">
                      <img
                        src={cause.image}
                        alt={cause.name}
                        loading="lazy"
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#061d35]/85 via-transparent to-transparent" />
                      {selected && (
                        <span className="absolute top-2 right-2 inline-flex items-center gap-1 rounded-full bg-[#d6a84b] px-2 py-0.5 text-[10px] font-bold text-[#061d35] shadow">
                          <Check className="h-3 w-3" />
                          Cause #{selectedIdx + 1}
                        </span>
                      )}
                      <span className="absolute bottom-2 left-2.5 text-[10px] font-bold text-[#f0daa5]">
                        15 Vetted Charities
                      </span>
                    </div>
                    <div className="p-3">
                      <div className="text-sm font-bold text-[color:var(--flp-text-primary)] leading-tight">
                        {cause.shortName}
                      </div>
                      <p className="mt-1 text-[11px] text-[color:var(--flp-text-muted)] line-clamp-2 leading-snug">
                        {cause.tagline}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ── STEP 5: FULL-COLOR 12-PAGE ILLUSTRATED BOOKLET ── */}
        {step === 5 && <IllustratedBookletViewer form={form} />}

        {/* Step Navigation Buttons */}
        <div className="no-print mt-8 pt-6 border-t border-[color:var(--flp-border)] flex items-center justify-between gap-3">
          {step > 1 ? (
            <button
              type="button"
              onClick={goPrev}
              className="flp-btn-outline inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>{step === 5 ? 'Edit Answers' : 'Previous'}</span>
            </button>
          ) : (
            <div />
          )}

          {step < 5 && (
            <button
              type="button"
              onClick={goNext}
              className="flp-btn-gold inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold shadow-lg"
            >
              <span>
                {step === 4 ? 'Generate Full-Color Illustrated Edition' : 'Continue'}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </GlowCard>
    </div>
  );
};
