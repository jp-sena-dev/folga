import type { NextConfig } from "next";

const REQUIRED_VARIABLES = [
  "NEXT_PUBLIC_FIREBASE_API_KEY",
  "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN",
  "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
  "NEXT_PUBLIC_FIREBASE_APP_ID",
];

// Better a build that stops with a reason than a site where nobody can sign in.
const missingVariables = REQUIRED_VARIABLES.filter(
  (name) => !process.env[name],
);
if (missingVariables.length > 0)
  throw new Error(
    `Faltam variáveis de ambiente: ${missingVariables.join(", ")}`,
  );

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
