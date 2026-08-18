// Source: teknikaltyapi.yaml → infrastructure.observability.error_tracking ("Sentry with source maps + performance monitoring")

export const initSentry = (dsn?: string) => {
  if (!dsn) {
    return;
  }
  // In production React Native app:
  // import * as Sentry from "@sentry/react-native";
  // Sentry.init({ dsn, tracesSampleRate: 1.0, enableAutoSessionTracking: true });
};
