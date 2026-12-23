import type { ReactNode } from 'react';
import { FadeIn } from '@/components/FadeIn';

export default function Template({ children }: { children: ReactNode }) {
  return <FadeIn direction="none">{children}</FadeIn>;
}