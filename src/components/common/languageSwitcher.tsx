'use client';

import 'flag-icons/css/flag-icons.min.css';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { Translate } from '@/components/icons';

const LanguageSwitcher = ({ locale }: { locale: string }) => {
  const router = useRouter();

  const [currentLang, setCurrentLang] = useState(locale);

  const changeLanguage = (newLang: string) => {
    if (newLang === currentLang) {
      return;
    }

    const currentPath = window.location.pathname;
    const currentQuery = window.location.search;

    const pathParts = currentPath.split('/');
    if (pathParts[1]) {
      pathParts[1] = newLang;
    }
    else {
      pathParts.unshift(newLang);
    }
    const newPath = pathParts.join('/');
    const newUrl = `${newPath}${currentQuery}`;
    router.push(newUrl);
    setCurrentLang(newLang);
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div
        className="flex items-center justify-center gap-1.5 rounded-xl border-[#E2E0DF] bg-[#F4F3F2] px-5 py-2 hover:cursor-pointer"
        onClick={() =>
          changeLanguage(currentLang === 'en' ? 'ar' : 'en')}
      >
        <Translate />
        <div className="text-base font-medium text-[#4D4646]">
          {currentLang === 'ar' ? 'English' : 'Arabic'}
        </div>
      </div>
    </div>
  );
};

export default LanguageSwitcher;
