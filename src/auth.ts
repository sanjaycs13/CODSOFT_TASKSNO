import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { encode } from "next-auth/jwt";
import bcrypt from "bcryptjs";
import { authConfig } from "@/auth.config";
import { prisma } from "@/lib/prisma";
import { credentialsSchema } from "@/validations/auth";

const SESSION_DEFAULT = 8 * 60 * 60; // 8 hours
const SESSION_REMEMBER = 30 * 24 * 60 * 60; // 30 days

// Compared when the email is unknown, so response time does not reveal whether an account exists.
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 12);

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: { email: {}, password: {}, remember: {} },
      async authorize(raw) {
        const parsed = credentialsSchema.safeParse(raw);
        if (!parsed.success) return null;
        const { email, password, remember } = parsed.data;

        const user = await prisma.user.findUnique({ where: { email } });
        const valid = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
        if (!user || !valid || user.status !== "ACTIVE") return null;

        prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } }).catch(() => {});

        // Role always comes from the database, never from the browser.
        return { id: user.id, name: user.name, email: user.email, role: user.role, remember };
      },
    }),
  ],
  jwt: {
    // "Remember me" = 30 day token, otherwise 8 hours.
    async encode(params) {
      return encode({ ...params, maxAge: params.token?.remember ? SESSION_REMEMBER : SESSION_DEFAULT });
    },
  },
});
