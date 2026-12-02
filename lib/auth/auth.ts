import type { NextAuthOptions } from "next-auth";
import KeycloakProvider from "next-auth/providers/keycloak";

function isRequiredEnvConfigured(): boolean {
  return Boolean(
    process.env.KEYCLOAK_ISSUER &&
    process.env.KEYCLOAK_CLIENT_ID &&
    process.env.KEYCLOAK_CLIENT_SECRET &&
    process.env.AUTH_SECRET
  );
}

export function getAuthOptions(): NextAuthOptions {
  const configured = isRequiredEnvConfigured();

  return {
    secret: process.env.AUTH_SECRET,
    providers: configured
      ? [
          KeycloakProvider({
            issuer: process.env.KEYCLOAK_ISSUER!,
            clientId: process.env.KEYCLOAK_CLIENT_ID!,
            clientSecret: process.env.KEYCLOAK_CLIENT_SECRET!,
          }),
        ]
      : [],
    callbacks: {
      async jwt({ token, user, account }) {
        if (user?.email) {
          token.email = user.email.toLowerCase();
        }
        if (account?.providerAccountId) {
          token.keycloakUserId = account.providerAccountId;
        } else if (typeof token.sub === "string") {
          token.keycloakUserId = token.sub;
        }
        return token;
      },
      async session({ session, token }) {
        if (session.user && typeof token.email === "string") {
          session.user.email = token.email;
        }
        if (session.user && typeof token.keycloakUserId === "string") {
          session.user.id = token.keycloakUserId;
        }
        return session;
      },
    },
    pages: {
      signIn: "/login",
      error: "/login",
    },
    session: {
      strategy: "jwt",
      maxAge: 30 * 24 * 60 * 60,
    },
  };
}
