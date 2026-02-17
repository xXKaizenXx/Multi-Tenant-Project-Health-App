"use server";

import { createSession, deleteSession } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export async function login(formData: FormData) {
  const email = (formData.get("email") as string)?.trim();
  if (!email) return { error: "Email required" };
  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (!user) return { error: "User not found. Use admin@example.com or editor@example.com" };
  await createSession({
    userId: user.id,
    email: user.email,
    name: user.name,
  });
  return { success: true };
}

export async function logout() {
  await deleteSession();
}
