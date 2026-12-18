import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { isDuplicate, readyDb, reservedUsername, type UserDoc } from "@/lib/mongodb";
import { checkRegistration } from "@/lib/validators";

export async function POST(request: Request) {
  let body: { username?: string; email?: string; password?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Send a username, email, and password." }, { status: 400 });
  }

  const checked = checkRegistration({
    username: String(body.username || ""),
    email: String(body.email || ""),
    password: String(body.password || ""),
  });

  if (!checked.ok) {
    return NextResponse.json({ error: checked.error }, { status: 400 });
  }

  if (checked.usernameKey === reservedUsername()) {
    return NextResponse.json(
      { error: "This name is reserved for the household." },
      { status: 400 },
    );
  }

  try {
    const db = await readyDb();
    const users = db.collection<UserDoc>("users");

    if (await users.findOne({ usernameKey: checked.usernameKey })) {
      return NextResponse.json({ error: "That username is already taken." }, { status: 409 });
    }

    if (await users.findOne({ email: checked.email })) {
      return NextResponse.json({ error: "That email is already registered." }, { status: 409 });
    }

    await users.insertOne({
      _id: new ObjectId(),
      username: checked.username,
      usernameKey: checked.usernameKey,
      email: checked.email,
      passwordHash: await bcrypt.hash(checked.password, 10),
      provider: "credentials",
      role: "user",
      createdAt: new Date(),
    });

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    if (isDuplicate(error)) {
      return NextResponse.json(
        { error: "That username or email is already kept here." },
        { status: 409 },
      );
    }
    console.error("register failed");
    return NextResponse.json(
      { error: "The household book could not be opened. Please try again." },
      { status: 500 },
    );
  }
}
