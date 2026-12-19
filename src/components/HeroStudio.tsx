import React, { useEffect, useState } from 'react';
import { HERO_PILLARS } from '../data/legacyData';

export const HeroStudio: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_PILLARS.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [paused]);

  const current = HERO_PILLARS[activeIndex];

  return (
    <div
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="flp-hero-stage rounded-3xl overflow-hidden shadow-2xl">
        {/* Top macOS-style bar */}
        <div className="flp-hero-bar flex items-center justify-between px-4 py-2.5 border-b">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
            <span className="ml-2 text-[11px] font-semibold tracking-wide text-[color:var(--flp-text-muted)]">
              Illustrated Family Legacy Studio
            </span>
          </div>
          <span className="text-[11px] font-bold tracking-wider uppercase text-[color:var(--flp-gold-text)]">
            {current.symbol} {current.pillar}
          </span>
        </div>

        {/* Photographic Stage */}
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#061d35]">
          {HERO_PILLARS.map((item, idx) => (
            <img
              key={item.id}
              src={item.image}
              alt={item.caption}
              loading={idx === 0 ? 'eager' : 'lazy'}
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
                idx === activeIndex ? 'opacity-100 scale-100' : 'opacity-0 scale-105'
              }`}
            />
          ))}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(180deg, rgba(6,29,53,0.08) 0%, rgba(6,29,53,0.35) 55%, rgba(6,29,53,0.92) 100%)',
            }}
          />
          <div className="absolute inset-x-0 bottom-0 p-5 text-white">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#061d35]/80 backdrop-blur-md border border-[#d6a84b]/40 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#f0daa5] mb-2">
              <span>{current.symbol}</span>
              <span>{current.pillar}</span>
            </div>
            <p className="font-serif text-lg sm:text-xl font-bold leading-snug text-white">
              {current.subtitle}
            </p>
            <p className="mt-1 text-xs text-slate-300">{current.caption}</p>
          </div>
        </div>

        {/* 4 Pillar Selector Pills */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-3 border-t border-[color:var(--flp-border)]">
          {HERO_PILLARS.map((item, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`flp-orbital-pill rounded-xl px-2.5 py-2 text-left transition-all border ${
                  active
                    ? 'is-active border-[color:var(--flp-gold)] bg-[color:var(--flp-gold-soft)] text-[color:var(--flp-gold-text)] shadow-sm'
                    : 'border-transparent hover:bg-[color:var(--flp-surface-subtle)] text-[color:var(--flp-text-muted)]'
                }`}
              >
                <div className="text-[11px] font-bold flex items-center gap-1">
                  <span>{item.symbol}</span>
                  <span className="truncate">{item.pillar}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Subtle floating badge */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[color:var(--flp-text-muted)]">
        <span className="inline-flex items-center gap-1.5 font-semibold text-[color:var(--flp-teal-text)]">
          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          New: Full-Color 12-Page Illustrated PDF & Print Engine
        </span>
        <span>Free · No Sign-Up Required</span>
      </div>
    </div>
  );
};
