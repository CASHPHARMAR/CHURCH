import { createContext, useContext } from 'react';

export const ChurchDataContext = createContext(null);

export function useChurchData() {
  const ctx = useContext(ChurchDataContext);
  if (!ctx) {
    throw new Error('useChurchData must be used inside ChurchDataProvider.');
  }
  return ctx;
}
