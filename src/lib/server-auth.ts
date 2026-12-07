import { NextResponse } from "next/server";
import { getSessionPayload, toPublicProfile } from "./auth";
import { authGetCurrentUser } from "./data";
import { readDb } from "./store";
import type { Profile, PublicProfile, RoleId } from "./types";

async function getLocalCurrentUser(): Promise<Profile | null> {
  const session = await getSessionPayload();
  if (!session) return null;
  const db = readDb();
  const user = db.profiles.find((p) => p.id === session.userId && p.isActive);
  return user || null;
}

export async function getCurrentUser(): Promise<Profile | null> {
  return authGetCurrentUser(getLocalCurrentUser);
}

export async function getCurrentPublicUser(): Promise<PublicProfile | null> {
  const user = await getCurrentUser();
  return user ? toPublicProfile(user) : null;
}

export async function requireRole(
  allowedRoles: RoleId[]
): Promise<{ user: Profile; errorResponse?: never } | { user?: never; errorResponse: NextResponse }> {
  const user = await getCurrentUser();
  if (!user) {
    return {
      errorResponse: NextResponse.json({ error: "Autentikasi diperlukan" }, { status: 401 }),
    };
  }
  if (!allowedRoles.includes(user.roleId)) {
    return {
      errorResponse: NextResponse.json({ error: "Anda tidak memiliki hak akses untuk tindakan ini" }, { status: 403 }),
    };
  }
  return { user };
}
