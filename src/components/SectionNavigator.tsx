import React, { useEffect, useState } from 'react';

export interface SectionNavItem {
  id: string;
  label: string;
}

interface SectionNavigatorProps {
  sections: SectionNavItem[];
}

export const SectionNavigator: React.FC<SectionNavigatorProps> = ({ sections }) => {
  const [activeId, setActiveId] = useState(sections[0]?.id ?? '');

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.3, 0.6] }
    );

    sections.forEach((sec) => {
      const el = document.getElementById(sec.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [sections]);

  return (
    <nav
      aria-label="Page sections"
      className="no-print hidden xl:flex fixed right-5 top-1/2 -translate-y-1/2 z-30 flex-col gap-2.5"
    >
      {sections.map((sec) => {
        const active = sec.id === activeId;
        return (
          <a
            key={sec.id}
            href={`#${sec.id}`}
            title={sec.label}
            className="group flex items-center justify-end gap-2.5"
          >
            <span
              className={`rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wide transition-all border ${
                active
                  ? 'opacity-100 translate-x-0 bg-[color:var(--flp-surface-strong)] text-[color:var(--flp-gold-text)] border-[color:var(--flp-gold)] shadow-md'
                  : 'opacity-0 translate-x-2 pointer-events-none group-hover:opacity-100 group-hover:translate-x-0 bg-[color:var(--flp-surface-strong)] text-[color:var(--flp-text-secondary)] border-[color:var(--flp-border)]'
              }`}
            >
              {sec.label}
            </span>
            <span
              className={`block rounded-full transition-all ${
                active
                  ? 'h-3 w-3 bg-[color:var(--flp-gold)] ring-4 ring-[color:var(--flp-gold-soft)]'
                  : 'h-2 w-2 bg-[color:var(--flp-text-muted)]/50 group-hover:bg-[color:var(--flp-teal)]'
              }`}
            />
          </a>
        );
      })}
    </nav>
  );
};
