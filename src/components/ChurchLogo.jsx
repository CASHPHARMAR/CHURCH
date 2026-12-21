import React, { useState } from 'react';

const ORIGINAL_LOGO_URL =
  'https://www.seekpng.com/png/detail/68-688463_assemblies-of-god-ghana-logo-ideas-assemblies-of.png';

const ChurchLogo = ({ className = 'h-9 w-auto' }) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <svg
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-9 h-9 shrink-0"
        aria-label="Assemblies of God Logo"
      >
        <rect width="40" height="40" rx="8" fill="#06294d" stroke="#FFC72C" strokeWidth="1.5" />
        <path
          d="M20 7.5C20 7.5 14 13.8 14 19.2C14 22.8 16.7 25.5 20 25.5C23.3 25.5 26 22.8 26 19.2C26 13.8 20 7.5 20 7.5Z"
          fill="#E31837"
        />
        <path d="M20 12.5V23.5" stroke="#FFC72C" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M15.8 16.8H24.2" stroke="#FFC72C" strokeWidth="2.2" strokeLinecap="round" />
        <path
          d="M11 30.2C13.8 28.4 16.8 27.5 20 27.5C23.2 27.5 26.2 28.4 29 30.2"
          stroke="#FFC72C"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <span className="bg-white p-1 rounded-lg inline-flex items-center justify-center shrink-0">
      <img
        src={ORIGINAL_LOGO_URL}
        alt="Assemblies of God Logo"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`${className} object-contain`}
      />
    </span>
  );
};

export default ChurchLogo;
