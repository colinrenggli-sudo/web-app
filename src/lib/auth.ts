import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "./prisma";

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Passwort", type: "password" },
      },
      async authorize(credentials) {
        const email = credentials?.email as string;
        const password = credentials?.password as string;

        if (!email || !password) return null;

        // Check trainer first
        const trainer = await prisma.trainer.findUnique({
          where: { email },
        });

        if (trainer) {
          const valid = await bcrypt.compare(password, trainer.password);
          if (valid) {
            return {
              id: String(trainer.id),
              email: trainer.email,
              name: `${trainer.firstname} ${trainer.surname}`,
              role: "trainer",
            };
          }
        }

        // Check user
        const user = await prisma.user.findUnique({
          where: { email },
        });

        if (user) {
          const valid = await bcrypt.compare(password, user.password);
          if (valid) {
            return {
              id: String(user.id),
              email: user.email,
              name: `${user.firstname} ${user.surname}`,
              role: "user",
              onboardingCompleted: user.onboardingCompleted,
            };
          }
        }

        return null;
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role;
        token.userId = user.id;
        token.onboardingCompleted = (user as any).onboardingCompleted ?? false;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).role = token.role;
        (session.user as any).id = token.userId;
        (session.user as any).onboardingCompleted = token.onboardingCompleted;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
});
