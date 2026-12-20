import bcrypt from "bcryptjs";
import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { ObjectId } from "mongodb";
import { getDb, isDuplicate, readyDb, type UserDoc } from "@/lib/mongodb";

async function upsertGoogleUser(profile: {
  email?: string | null;
  name?: string | null;
  image?: string | null;
  googleId: string;
}) {
  const email = profile.email?.toLowerCase();
  if (!email) return null;

  const db = await readyDb();
  const users = db.collection<UserDoc>("users");
  const existing = await users.findOne({ email });

  if (existing) {
    await users.updateOne(
      { _id: existing._id },
      {
        $set: {
          googleId: profile.googleId,
          image: profile.image ?? existing.image ?? null,
        },
      },
    );
    return existing._id;
  }

  const base =
    (email.split("@")[0] || "guest").toLowerCase().replace(/[^a-z0-9_]/g, "") || "guest";
  let usernameKey = base.slice(0, 20);
  if (!/^[a-z]/.test(usernameKey)) usernameKey = `g${usernameKey}`.slice(0, 20);

  const reserved = (process.env.ADMIN_USERNAME || "almishev").trim().toLowerCase();
  let attempt = usernameKey;
  let n = 1;
  while (attempt === reserved || (await users.findOne({ usernameKey: attempt }))) {
    const suffix = String(n++);
    attempt = `${usernameKey.slice(0, 20 - suffix.length)}${suffix}`;
  }

  const _id = new ObjectId();
  try {
    await users.insertOne({
      _id,
      username: attempt,
      usernameKey: attempt,
      email,
      googleId: profile.googleId,
      image: profile.image ?? null,
      provider: "google",
      role: "user",
      createdAt: new Date(),
    });
  } catch (error) {
    if (!isDuplicate(error)) throw error;
  }

  return _id;
}

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  session: { strategy: "jwt" },
  pages: {
    signIn: "/bg/login",
    error: "/bg/login",
  },
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_ID || "",
      clientSecret: process.env.GOOGLE_SECRET || "",
    }),
    CredentialsProvider({
      name: "Username and password",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const usernameKey = String(credentials?.username || "")
          .trim()
          .toLowerCase();
        const password = String(credentials?.password || "");
        if (!usernameKey || !password) return null;

        const db = await readyDb();
        const user = await db.collection<UserDoc>("users").findOne({ usernameKey });
        if (!user?.passwordHash) return null;

        const matches = await bcrypt.compare(password, user.passwordHash);
        if (!matches) return null;

        return {
          id: user._id.toString(),
          name: user.username,
          email: user.email ?? null,
          image: user.image ?? null,
          role: user.role,
          username: user.username,
        };
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider !== "google") return true;
      const id = await upsertGoogleUser({
        email: user.email,
        name: user.name,
        image: user.image,
        googleId: account.providerAccountId,
      });
      return Boolean(id);
    },
    async jwt({ token, user, account }) {
      if (!user) return token;

      const db = await readyDb();
      const users = db.collection<UserDoc>("users");
      const dbUser =
        account?.provider === "credentials" && user.id && ObjectId.isValid(user.id)
          ? await users.findOne({ _id: new ObjectId(user.id) })
          : user.email
            ? await users.findOne({ email: user.email.toLowerCase() })
            : null;

      if (dbUser) {
        token.id = dbUser._id.toString();
        token.role = dbUser.role;
        token.username = dbUser.username;
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = String(token.id || "");
        session.user.role = token.role === "admin" ? "admin" : "user";
        session.user.username = String(token.username || session.user.name || "");
      }
      return session;
    },
  },
};
