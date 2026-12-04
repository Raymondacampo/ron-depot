import "server-only";

import { headers } from "next/headers";
import { cache } from "react";

import { auth, type Session } from "@/lib/auth/server";

export const getCurrentSession = cache(async (): Promise<Session | null> => {
  return auth.api.getSession({ headers: await headers() });
});
