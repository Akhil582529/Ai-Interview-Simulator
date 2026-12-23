'use client';
import React, { useEffect, useRef, useState } from 'react';

interface FadeInProps {
  children: React.ReactNode;
  delay?: number; // milliseconds
  direction?: 'up' | 'left' | 'right' | 'none';
  className?: string;
}

const HIDDEN: Record<NonNullable<FadeInProps['direction']>, string> = {
  up: 'opacity-0 translate-y-5',
  left: 'opacity-0 -translate-x-5',
  right: 'opacity-0 translate-x-5',
  none: 'opacity-0',
};

export const FadeIn: React.FC<FadeInProps> = ({
  children,
  delay = 0,
  direction = 'up',
  className = '',
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out motion-reduce:translate-x-0 motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none ${
        visible ? 'opacity-100 translate-x-0 translate-y-0' : HIDDEN[direction]
      } ${className}`}
    >
      {children}
    </div>
  );
};