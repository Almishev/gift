import { NextResponse } from "next/server";
import { readyDb, type GiftDoc, type UserDoc } from "@/lib/mongodb";
import { requireUser } from "@/lib/session";
import type { LedgerUser, Wish } from "@/lib/types";

export async function GET() {
  const session = await requireUser();
  if (!session) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  if (session.user.role !== "admin") {
    return NextResponse.json({ error: "This ledger is kept for the household." }, { status: 403 });
  }

  try {
    const db = await readyDb();
    const users = await db.collection<UserDoc>("users").find().sort({ createdAt: -1 }).toArray();
    const gifts = await db.collection<GiftDoc>("gifts").find().sort({ createdAt: -1 }).toArray();

    const wishesByUser = new Map<string, Wish[]>();
    for (const gift of gifts) {
      const key = gift.userId.toString();
      const list = wishesByUser.get(key) ?? [];
      list.push({
        id: gift._id.toString(),
        gift: gift.gift,
        reason: gift.reason,
        createdAt: gift.createdAt.toISOString(),
      });
      wishesByUser.set(key, list);
    }

    const ledger: LedgerUser[] = users.map((user) => ({
      id: user._id.toString(),
      username: user.username,
      email: user.email ?? null,
      role: user.role,
      hasPassword: Boolean(user.passwordHash),
      hasGoogle: Boolean(user.googleId),
      createdAt: user.createdAt.toISOString(),
      gifts: wishesByUser.get(user._id.toString()) ?? [],
    }));

    return NextResponse.json({ users: ledger });
  } catch (error) {
    console.error("ledger failed", error);
    return NextResponse.json(
      { error: "The ledger could not be opened just now." },
      { status: 500 },
    );
  }
}
