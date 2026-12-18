import { getServerSession } from "next-auth";
import { ObjectId } from "mongodb";
import { authOptions } from "@/lib/auth";

export function getSession() {
  return getServerSession(authOptions);
}

export async function requireUser() {
  const session = await getSession();
  const id = session?.user?.id;
  if (!session?.user || !id || !ObjectId.isValid(id)) return null;
  return session;
}
