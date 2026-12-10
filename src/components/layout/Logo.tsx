import Link from 'next/link';
import { cn } from '@/lib/utils';

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 28 28"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      className={cn('h-7 w-7 text-accent', className)}
    >
      <circle cx="14" cy="14" r="2.6" fill="currentColor" stroke="none" />
      <ellipse cx="14" cy="14" rx="12" ry="5" />
      <ellipse cx="14" cy="14" rx="12" ry="5" transform="rotate(60 14 14)" />
      <ellipse cx="14" cy="14" rx="12" ry="5" transform="rotate(120 14 14)" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn('flex items-center gap-2.5 rounded-md font-display text-fg', className)}
    >
      <LogoMark />
      <span className="text-[17px] font-semibold tracking-tight">
        Periodic Table<span className="hidden min-[400px]:inline"> Explorer</span>
      </span>
    </Link>
  );
}
