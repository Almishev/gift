import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { readyDb, type GiftDoc } from "@/lib/mongodb";
import { requireUser } from "@/lib/session";
import type { Wish } from "@/lib/types";
import { checkWish, LIMITS } from "@/lib/validators";

function toWish(doc: GiftDoc): Wish {
  return {
    id: doc._id.toString(),
    gift: doc.gift,
    reason: doc.reason,
    createdAt: doc.createdAt.toISOString(),
  };
}

export async function GET() {
  const session = await requireUser();
  if (!session) return NextResponse.json({ error: "Sign in first." }, { status: 401 });

  try {
    const db = await readyDb();
    const gifts = await db
      .collection<GiftDoc>("gifts")
      .find({ userId: new ObjectId(session.user.id) })
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json({ wishes: gifts.map(toWish) });
  } catch (error) {
    console.error("wish list failed", error);
    return NextResponse.json(
      { error: "Your wishes could not be opened just now." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  const session = await requireUser();
  if (!session) return NextResponse.json({ error: "Sign in first." }, { status: 401 });

  let body: { gift?: string; reason?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Tell us the gift and the reason." }, { status: 400 });
  }

  const checked = checkWish({
    gift: String(body.gift || ""),
    reason: String(body.reason || ""),
  });
  if (!checked.ok) return NextResponse.json({ error: checked.error }, { status: 400 });

  try {
    const db = await readyDb();
    const gifts = db.collection<GiftDoc>("gifts");
    const userId = new ObjectId(session.user.id);
    const count = await gifts.countDocuments({ userId });

    if (count >= LIMITS.wishesPerUser) {
      return NextResponse.json(
        { error: "You have left enough wishes for one season." },
        { status: 400 },
      );
    }

    const doc: GiftDoc = {
      _id: new ObjectId(),
      userId,
      gift: checked.gift,
      reason: checked.reason,
      createdAt: new Date(),
    };
    await gifts.insertOne(doc);
    return NextResponse.json({ wish: toWish(doc) }, { status: 201 });
  } catch (error) {
    console.error("wish create failed", error);
    return NextResponse.json(
      { error: "The wish could not be written down. Please try again." },
      { status: 500 },
    );
  }
}
