import NextAuth, { type DefaultSession } from "next-auth";
import type { JWT as DefaultJWT } from "next-auth/jwt";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { ROLE_DASHBOARD_PATHS } from "@/lib/constants";
import { authConfig } from "./auth.config";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: string;
    } & DefaultSession["user"];
  }
  interface User {
    role: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    role?: string;
  }
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        console.log("[AUTH DEBUG] Authorize called with:", credentials?.email);
        if (!credentials?.email || !credentials?.password) {
          console.log("[AUTH DEBUG] Missing credentials");
          return null;
        }

        try {
          await connectDB();

          const user = await User.findOne({
            email: (credentials.email as string).toLowerCase().trim(),
            isActive: true,
          }).select("+passwordHash");

          console.log("[AUTH DEBUG] User query result:", user ? user.email : "Not found");
          if (!user) return null;

          const isValid = await bcrypt.compare(
            credentials.password as string,
            user.passwordHash
          );

          console.log("[AUTH DEBUG] Password valid:", isValid);
          if (!isValid) return null;

          // Update last login
          await User.findByIdAndUpdate(user._id, { lastLoginAt: new Date() });

          return {
            id: user._id.toString(),
            email: user.email,
            name: `${user.firstName} ${user.lastName}`,
            role: user.role,
          };
        } catch (err) {
          console.error("[AUTH DEBUG] Error in authorize:", err);
          return null;
        }
      },
    }),
  ],
});

export { ROLE_DASHBOARD_PATHS };

