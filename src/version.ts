const env = import.meta.env as { VITE_APP_VERSION?: string };
export const APP_VERSION = env.VITE_APP_VERSION ?? '0';
