'use client';

import { cva, type VariantProps } from 'class-variance-authority';
import Link from 'next/link';
import React from 'react';

import { Button } from '@/components/common/button';
import { Back } from '@/components/icons';
import { cn } from '@/libs/utils';

const headerVariants = cva('flex w-full items-center justify-between px-6 py-4', {
  variants: {
    background: {
      light: 'bg-[#F9FAFB]',
      dark: 'bg-primary-hover',
    },
    size: {
      sm: '',
      md: '',
      lg: '',
    },
  },
  defaultVariants: {
    background: 'light',
    size: 'md',
  },
});

interface HeaderProps extends VariantProps<typeof headerVariants> {
  title: string;
  locale: string;
  type?: 'default' | 'back';
  backLink?: string;
  createLink?: string;
  buttonLabel?: string;
  buttonIcon?: React.ReactNode;
  onButtonClick?: () => void;
  className?: any;
  extraContent?: React.ReactNode; // Add extra content prop
}

export const Header: React.FC<HeaderProps> = ({
  title,
  locale,
  type = 'default',
  backLink,
  createLink,
  buttonLabel,
  buttonIcon,
  onButtonClick,
  background,
  size,
  className,
  extraContent, // Accept extra content
  ...props
}) => {
  return (
    <div className={cn(headerVariants({ background, size }), className)} {...props}>
      {type === 'back' && backLink && (
        <div className="cursor-pointer">
          <Link href={backLink}>
            <div className={locale === 'ar' ? 'rotate-180' : ''} role='button' onClick={() => {
              sessionStorage.removeItem('createOfferExtras')
              sessionStorage.removeItem('createOfferForm')
              sessionStorage.removeItem('uploadedMedia')
              sessionStorage.removeItem('cityLabels')
            }}>
              <Back />
            </div>
          </Link>
        </div>
      )}

      {type === 'back' && onButtonClick && (
        <div className="cursor-pointer" onClick={onButtonClick}>
          <div className={locale === 'ar' ? 'rotate-180' : ''}>
            <Back />
          </div>
        </div>
      )}

      <div className="text-center">
        <p className="text-xl font-medium">{title}</p>
      </div>

      {type === 'default' && buttonLabel && (
        <div>
          {createLink ? (
            <Link href={`/${locale}${createLink}`}>
              <Button variant="default" onClick={onButtonClick}>
                {buttonLabel}
                {buttonIcon}
              </Button>
            </Link>
          ) : (
            <Button variant="default" onClick={onButtonClick}>
              {buttonLabel}
              {buttonIcon}
            </Button>
          )}
        </div>
      )}

      {/* Render extra content if provided */}
      {extraContent && <div className="w-full">{extraContent}</div>}
    </div>
  );
};
