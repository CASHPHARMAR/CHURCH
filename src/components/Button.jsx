import React from 'react';
import { twMerge } from 'tailwind-merge';

const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  className,
  ...props
}) => {
  const variants = {
    primary:
      'bg-secondary hover:bg-secondary-hover text-white shadow-sm',
    accent:
      'bg-accent hover:bg-[#eab522] text-primary shadow-sm',
    outline:
      'border border-white/25 text-white hover:border-accent hover:text-accent bg-transparent',
    outlineGold:
      'border border-accent/60 text-accent hover:bg-accent hover:text-primary bg-transparent',
    ghost:
      'text-slate-200 hover:text-white hover:bg-white/10 bg-transparent',
    danger:
      'border border-red-400/40 text-red-200 hover:bg-red-600 hover:text-white hover:border-red-600 bg-transparent',
  };

  const sizes = {
    sm: 'px-4 py-2 text-xs min-h-[38px]',
    md: 'px-6 py-2.5 text-sm min-h-[44px]',
    lg: 'px-7 py-3 text-sm min-h-[48px]',
  };

  return (
    <button
      className={twMerge(
        'inline-flex items-center justify-center gap-2 rounded-lg font-semibold whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed',
        variants[variant] || variants.primary,
        sizes[size] || sizes.md,
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;
