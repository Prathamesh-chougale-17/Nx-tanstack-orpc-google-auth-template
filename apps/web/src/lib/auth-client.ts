import { env } from "@hireok-mono/env/web";
import { oneTapClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  baseURL: env.VITE_SERVER_URL,
  plugins: [
    oneTapClient({
      clientId: env.VITE_GOOGLE_CLIENT_ID,
      autoSelect: false,
      context: "signin",
      promptOptions: {
        baseDelay: 1000,
        maxAttempts: 2,
      },
    }),
  ],
});
