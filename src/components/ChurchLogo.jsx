import React from 'react';
import { CHURCH_LOGO_URL } from '../lib/churchData';

const ChurchLogo = ({ className = 'w-9 h-9', rounded = 'rounded-xl' }) => (
  <span
    className={`inline-flex items-center justify-center shrink-0 overflow-hidden bg-white ring-1 ring-accent/40 shadow-sm ${rounded} ${className}`}
  >
    <img
      src={CHURCH_LOGO_URL}
      alt="Assemblies of God Ashalaja Logo"
      className="w-full h-full object-contain p-0.5"
    />
  </span>
);

export default ChurchLogo;
