/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string;
  readonly VITE_DEFAULT_HOTEL_ID: string;
  readonly VITE_DEFAULT_CUSTOMER_ID: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
