import { ArrowUpRight, Coffee } from 'lucide-react';
import type { ButtonHTMLAttributes } from 'react';

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'>;

export const NearbyFacilitiesButton = ({ className = '', type = 'button', ...props }: Props) => {
  return (
    <button
      type={type}
      className={`group mt-4 flex w-full items-center gap-3 rounded-card border border-border bg-surface p-3.5 text-left transition-colors hover:bg-background disabled:cursor-not-allowed disabled:opacity-50 sm:p-4 ${className}`}
      {...props}
    >
      <span className='flex size-10 shrink-0 items-center justify-center rounded-button bg-background text-text-secondary'>
        <Coffee size={20} aria-hidden='true' />
      </span>

      <span className='flex min-w-0 flex-1 flex-col gap-1'>
        <span className='text-sm font-semibold leading-relaxed text-text-primary'>산책 전후 들를 곳을 찾아보세요.</span>
        <span className='text-caption leading-relaxed text-text-secondary'>카페 · 식당 · 반려동물 시설</span>
      </span>

      <ArrowUpRight
        size={18}
        className='shrink-0 text-text-muted transition-colors group-hover:text-brand'
        aria-hidden='true'
      />
    </button>
  );
};
