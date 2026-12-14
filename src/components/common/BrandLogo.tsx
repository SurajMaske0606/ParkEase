import React from 'react';
import { cn } from '../../utils/formatters';

interface BrandLogoProps {
  variant?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'dark',
  size = 'md',
  showTagline = false,
  className,
}) => {
  const iconSize = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-11 w-11' : 'h-9 w-9';
  const titleSize = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-lg';
  const textColor = variant === 'light' ? 'text-white' : 'text-navy';
  const subColor = variant === 'light' ? 'text-slate-300' : 'text-slate-500';

  return (
    <div className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <div
        className={cn(
          iconSize,
          'relative flex items-center justify-center rounded-xl bg-gradient-to-br from-royal to-navy shadow-sm ring-1 ring-white/15'
        )}
      >
        <svg
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-6 w-6"
          aria-hidden="true"
        >
          {/* Location Pin Silhouette */}
          <path
            d="M18 3C11.925 3 7 7.82 7 13.765C7 21.14 16.34 31.32 17.28 32.33C17.67 32.75 18.33 32.75 18.72 32.33C19.66 31.32 29 21.14 29 13.765C29 7.82 24.075 3 18 3Z"
            fill="#315EF5"
            stroke="#FFFFFF"
            strokeWidth="2"
          />
          {/* Stylized P inside pin */}
          <path
            d="M14.5 19.5V10.5H18.4C20.33 10.5 21.75 11.78 21.75 13.55C21.75 15.32 20.33 16.6 18.4 16.6H16.6V19.5H14.5ZM16.6 14.8H18.25C19.18 14.8 19.72 14.3 19.72 13.55C19.72 12.8 19.18 12.3 18.25 12.3H16.6V14.8Z"
            fill="#FFFFFF"
          />
          {/* Emerald dot accent */}
          <circle cx="26.5" cy="9.5" r="3" fill="#16A36A" stroke="#101B35" strokeWidth="1.2" />
        </svg>
      </div>
      <div className="leading-tight">
        <div className={cn('font-bold tracking-tight flex items-center gap-1', titleSize, textColor)}>
          <span>Park</span>
          <span className="text-royal">Ease</span>
        </div>
        {showTagline && (
          <p className={cn('text-[11px] font-medium tracking-wide', subColor)}>
            Find. Check. Book. Park.
          </p>
        )}
      </div>
    </div>
  );
};
