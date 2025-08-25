import { useLocale } from 'next-intl';

export interface RTLConfig {
  isRTL: boolean;
  direction: 'rtl' | 'ltr';
  textAlign: 'right' | 'left';
  marginStart: 'ml' | 'mr';
  marginEnd: 'mr' | 'ml';
  paddingStart: 'pl' | 'pr';
  paddingEnd: 'pr' | 'pl';
  borderStart: 'border-l' | 'border-r';
  borderEnd: 'border-r' | 'border-l';
  positionStart: 'left' | 'right';
  positionEnd: 'right' | 'left';
  flexDirection: 'flex-row' | 'flex-row-reverse';
  rotateArrow: 'rotate-180' | 'rotate-0';
}

export const useRTL = (): RTLConfig => {
  const locale = useLocale();
  const isRTL = locale === 'ar';

  return {
    isRTL,
    direction: isRTL ? 'rtl' : 'ltr',
    textAlign: isRTL ? 'right' : 'left',
    marginStart: isRTL ? 'mr' : 'ml',
    marginEnd: isRTL ? 'ml' : 'mr',
    paddingStart: isRTL ? 'pr' : 'pl',
    paddingEnd: isRTL ? 'pl' : 'pr',
    borderStart: isRTL ? 'border-r' : 'border-l',
    borderEnd: isRTL ? 'border-l' : 'border-r',
    positionStart: isRTL ? 'right' : 'left',
    positionEnd: isRTL ? 'left' : 'right',
    flexDirection: isRTL ? 'flex-row-reverse' : 'flex-row',
    rotateArrow: isRTL ? 'rotate-180' : 'rotate-0',
  };
};

// Utility functions for RTL-aware styling
export const getRTLClass = (rtlClass: string, ltrClass: string, isRTL: boolean): string => {
  return isRTL ? rtlClass : ltrClass;
};

export const getRTLValue = <T>(rtlValue: T, ltrValue: T, isRTL: boolean): T => {
  return isRTL ? rtlValue : ltrValue;
};

// RTL-aware spacing utilities
export const getRTLSpacing = (isRTL: boolean) => ({
  marginStart: (size: string) => isRTL ? `mr-${size}` : `ml-${size}`,
  marginEnd: (size: string) => isRTL ? `ml-${size}` : `mr-${size}`,
  paddingStart: (size: string) => isRTL ? `pr-${size}` : `pl-${size}`,
  paddingEnd: (size: string) => isRTL ? `pl-${size}` : `pr-${size}`,
});

// RTL-aware positioning utilities
export const getRTLPosition = (isRTL: boolean) => ({
  start: isRTL ? 'right' : 'left',
  end: isRTL ? 'left' : 'right',
  startClass: isRTL ? 'right-0' : 'left-0',
  endClass: isRTL ? 'left-0' : 'right-0',
});

// RTL-aware border utilities
export const getRTLBorder = (isRTL: boolean) => ({
  start: isRTL ? 'border-r' : 'border-l',
  end: isRTL ? 'border-l' : 'border-r',
});

// RTL-aware text utilities
export const getRTLText = (isRTL: boolean) => ({
  align: isRTL ? 'text-right' : 'text-left',
  start: isRTL ? 'text-right' : 'text-left',
  end: isRTL ? 'text-left' : 'text-right',
});

// RTL-aware flex utilities
export const getRTLFlex = (isRTL: boolean) => ({
  direction: isRTL ? 'flex-row-reverse' : 'flex-row',
  justifyStart: isRTL ? 'justify-end' : 'justify-start',
  justifyEnd: isRTL ? 'justify-start' : 'justify-end',
  itemsStart: isRTL ? 'items-end' : 'items-start',
  itemsEnd: isRTL ? 'items-start' : 'items-end',
});
