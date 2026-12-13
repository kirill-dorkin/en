// This file is needed to support autocomplete for process.env
export {};

declare global {
  namespace NodeJS {
    interface ProcessEnv {
      // neon db uri
      DATABASE_URL: string;

      // secret that signs the session cookie
      SESSION_SECRET: string;
    }
  }
}
