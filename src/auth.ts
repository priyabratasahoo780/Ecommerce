import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import { connectToDatabase } from "@/lib/mongodb";
import User from "@/models/User";
import { loginSchema } from "@/lib/validations/auth.schema";

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  secret: process.env.AUTH_SECRET,
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID || "configure-auth-google-id",
      clientSecret:
        process.env.AUTH_GOOGLE_SECRET || "configure-auth-google-secret",
    }),
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse({
          email: credentials?.email,
          password: credentials?.password,
        });
        if (!parsed.success) return null;

        await connectToDatabase();
        const user = await User.findOne({ email: parsed.data.email }).select(
          "+password"
        );
        if (!user || !user.password) return null;

        const valid = await bcrypt.compare(parsed.data.password, user.password);
        if (!valid) return null;

        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          image: user.image,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google") {
        if (!user.email) return false;
        await connectToDatabase();
        const normalizedEmail = user.email.trim().toLowerCase();
        const existing = await User.findOne({ email: normalizedEmail });
        if (!existing) {
          await User.create({
            name:
              user.name?.trim() ||
              normalizedEmail.split("@")[0] ||
              "Customer",
            email: normalizedEmail,
            image: user.image || undefined,
            role: "USER",
          });
        } else if (user.image && !existing.image) {
          existing.image = user.image;
          await existing.save();
        }
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user?.email) {
        await connectToDatabase();
        const dbUser = await User.findOne({
          email: user.email.trim().toLowerCase(),
        })
          .select("name email role image")
          .lean();
        if (dbUser) {
          token.userId = dbUser._id.toString();
          token.role = dbUser.role;
          token.name = dbUser.name;
          token.email = dbUser.email;
          token.picture = dbUser.image;
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = (token.userId as string) || "";
        session.user.role = ((token.role as string) === "ADMIN"
          ? "ADMIN"
          : "USER") as "USER" | "ADMIN";
      }
      return session;
    },
  },
});
