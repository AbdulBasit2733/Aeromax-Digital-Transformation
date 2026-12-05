import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { headers } from "next/headers";
import { store } from "@/lib/store";
import { getClientIp } from "@/lib/rate-limit";

const isProduction = process.env.NODE_ENV === "production";
const authSecret = process.env.AUTH_SECRET;
if (isProduction && !authSecret) {
  throw new Error("AUTH_SECRET environment variable must be set in production.");
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      name: "Admin Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        let ip = "127.0.0.1";
        try {
          const headersList = await headers();
          ip = getClientIp(headersList);
        } catch {
          // Fallback if executed outside of an active incoming request context
        }

        const email = String(credentials.email).trim().toLowerCase();
        const password = String(credentials.password);

        const adminEmail = (process.env.ADMIN_EMAIL || "admin@aeromaxengineering.com").toLowerCase();
        const adminHash = process.env.ADMIN_PASSWORD_HASH;
        const fallbackPassword = process.env.ADMIN_PASSWORD || (isProduction ? undefined : "Aeromax@Admin2025!");

        // Timing-attack defense: compare against dummy hash if hash is present
        const dummyHash = "$2b$10$uMHVC4oAB29Hi4Z7JnSC2.N/sZncCoIxOWD02FKFVxBhCg9L/c.Ei";
        const hashToTest = adminHash && adminHash.startsWith("$2") ? adminHash : dummyHash;

        let passwordValid = false;
        try {
          passwordValid = await bcrypt.compare(password, hashToTest);
          if (!passwordValid && !isProduction && fallbackPassword) {
            passwordValid = password === fallbackPassword;
          }
        } catch {
          passwordValid = false;
        }

        if (email !== adminEmail || !passwordValid) {
          store.addSecurityLog("login_failed", ip, `Failed login attempt for ${email}`);
          return null;
        }

        store.addSecurityLog("login_success", ip, `Successful admin login for ${email}`);

        return {
          id: "admin-1",
          email: adminEmail,
          name: "Aeromax Administrator",
          role: "admin",
        };
      },
    }),
  ],
  session: {
    strategy: "jwt",
    maxAge: 8 * 60 * 60, // 8 hours
  },
  pages: {
    signIn: "/admin/login",
    error: "/admin/login",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as { role?: string }).role || "admin";
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as { role?: string }).role = (token.role as string) || "admin";
      }
      return session;
    },
  },
  secret: authSecret || "44625c20477e5b50ecf8162c54998506376da2b61620511036727cc3e1403298",
  trustHost: true,
});
