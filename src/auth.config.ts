import type { NextAuthConfig } from "next-auth";
import { DASHBOARD_PATH, type Role } from "@/types";

/**
 * Edge-safe Auth.js config (no database or bcrypt imports).
 * Used by the middleware for fast route protection. The full config is in auth.ts.
 */
const ROLE_PREFIXES: [string, Role][] = [
  ["/admin", "ADMIN"],
  ["/teacher", "TEACHER"],
  ["/student", "STUDENT"],
];

export const authConfig = {
  pages: { signIn: "/login" },
  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
  providers: [],
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const path = nextUrl.pathname;
      const role = auth?.user?.role;
      const isLoggedIn = !!auth?.user;

      // APIs (except Auth.js itself) need a session. Per-role checks happen in each handler.
      if (path.startsWith("/api/") && !path.startsWith("/api/auth")) {
        return isLoggedIn
          ? true
          : Response.json({ success: false, error: { message: "Authentication required" } }, { status: 401 });
      }

      if (path === "/dashboard") return isLoggedIn;

      for (const [prefix, requiredRole] of ROLE_PREFIXES) {
        if (path === prefix || path.startsWith(prefix + "/")) {
          if (!isLoggedIn) return false; // redirected to /login
          if (role !== requiredRole && role) {
            return Response.redirect(new URL(DASHBOARD_PATH[role], nextUrl));
          }
          return true;
        }
      }
      return true;
    },
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.remember = user.remember;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as Role;
      }
      return session;
    },
  },
} satisfies NextAuthConfig;
