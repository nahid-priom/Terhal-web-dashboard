'use client';

import 'flag-icons/css/flag-icons.min.css';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

const LanguageSwitcher = ({ locale }: { locale: string }) => {
  const router = useRouter();

  // State to manage the current language
  const [currentLang, setCurrentLang] = useState(locale);

  // Map of languages and corresponding flags
  const languages = {
    en: { flag: 'fi fi-us', label: 'English' },
    ar: { flag: 'fi fi-kw', label: 'Arabic' },
  };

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
      <button
        onClick={() =>
          changeLanguage(currentLang === 'en' ? 'ar' : 'en')}
        style={{
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <span
          className={languages[currentLang === 'en' ? 'ar' : 'en'].flag}
          style={{ fontSize: '24px' }}
        >
        </span>
      </button>
    </div>
  );
};

export default LanguageSwitcher;
