import bcrypt from "bcryptjs";
import { MongoClient, ObjectId, type Db } from "mongodb";

export type UserDoc = {
  _id: ObjectId;
  username: string;
  usernameKey: string;
  email?: string;
  passwordHash?: string;
  googleId?: string;
  image?: string | null;
  provider: "credentials" | "google";
  role: "user" | "admin";
  createdAt: Date;
};

export type GiftDoc = {
  _id: ObjectId;
  userId: ObjectId;
  gift: string;
  reason: string;
  createdAt: Date;
};

const globalForMongo = globalThis as typeof globalThis & {
  _mongoClientPromise?: Promise<MongoClient>;
};

let readyPromise: Promise<Db> | null = null;

export function getDatabaseName() {
  return process.env.MONGODB_DB || "gifts";
}

export function getClientPromise() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set");

  if (!globalForMongo._mongoClientPromise) {
    const client = new MongoClient(uri, { serverSelectionTimeoutMS: 8000 });
    globalForMongo._mongoClientPromise = client.connect().catch((error: unknown) => {
      globalForMongo._mongoClientPromise = undefined;
      throw error;
    });
  }

  return globalForMongo._mongoClientPromise;
}

export async function getDb() {
  const client = await getClientPromise();
  return client.db(getDatabaseName());
}

async function ensureAdmin(db: Db) {
  const usernameKey = (process.env.ADMIN_USERNAME || "almishev").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "Almishevi2026";
  const username = usernameKey === "almishev" ? "Almishev" : usernameKey;
  const users = db.collection<UserDoc>("users");
  const existing = await users.findOne({ usernameKey });

  if (!existing) {
    await users.insertOne({
      _id: new ObjectId(),
      username,
      usernameKey,
      passwordHash: await bcrypt.hash(password, 10),
      provider: "credentials",
      role: "admin",
      createdAt: new Date(),
    });
    return;
  }

  if (existing.role !== "admin") {
    await users.updateOne({ _id: existing._id }, { $set: { role: "admin" } });
  }
}

export function readyDb() {
  if (!readyPromise) {
    readyPromise = (async () => {
      try {
        const db = await getDb();
        await db.collection("users").createIndex({ usernameKey: 1 }, { unique: true });
        await db.collection("users").createIndex(
          { email: 1 },
          { unique: true, partialFilterExpression: { email: { $type: "string" } } },
        );
        await db.collection("gifts").createIndex({ userId: 1, createdAt: -1 });
        await ensureAdmin(db);
        return db;
      } catch (error) {
        readyPromise = null;
        throw error;
      }
    })();
  }

  return readyPromise;
}

export function isDuplicate(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: number }).code === 11000
  );
}

export function reservedUsername() {
  return (process.env.ADMIN_USERNAME || "almishev").trim().toLowerCase();
}
