import React, { useCallback, useRef } from 'react';
import type { AccentColor } from '../data/legacyData';

interface GlowCardProps extends React.HTMLAttributes<HTMLDivElement> {
  accent?: AccentColor;
  children: React.ReactNode;
}

export const GlowCard: React.FC<GlowCardProps> = ({
  accent = 'teal',
  className = '',
  children,
  onMouseMove,
  ...rest
}) => {
  const ref = useRef<HTMLDivElement>(null);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const el = ref.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
        el.style.setProperty('--my', `${e.clientY - rect.top}px`);
      }
      onMouseMove?.(e);
    },
    [onMouseMove]
  );

  return (
    <div
      ref={ref}
      data-accent={accent}
      onMouseMove={handleMouseMove}
      className={`glow-card ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
};
