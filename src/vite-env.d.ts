/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** "mock" (default) serves synthetic data in the browser; "live" calls payments-hub and core-ledger. */
  readonly VITE_API_MODE?: 'mock' | 'live';
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
