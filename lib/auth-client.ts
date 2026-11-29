import { createAuthClient } from "better-auth/react";
import { passkeyClient } from "@better-auth/passkey/client";
import { twoFactorClient, magicLinkClient, usernameClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_APP_URL,
  plugins: [usernameClient({ displayUsername: false }), passkeyClient(), twoFactorClient(), magicLinkClient()],
});

export const { signIn, signOut, useSession, getSession } = authClient;
