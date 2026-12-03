/**
 * Verbose logging gated behind NEXT_PUBLIC_DEBUG=true.
 * Never pass tokens, exit links or full API responses to these helpers.
 */
export const DEBUG = (process.env.NEXT_PUBLIC_DEBUG || '').toLowerCase() === 'true';

export const debugLog = (...args: unknown[]): void => {
  if (DEBUG) console.log(...args);
};

export const debugWarn = (...args: unknown[]): void => {
  if (DEBUG) console.warn(...args);
};
