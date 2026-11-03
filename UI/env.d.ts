// This file is used to declare global types and interfaces for the project
/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string
  readonly BASE_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

declare module "*.css";
declare module "primeicons/primeicons.css";