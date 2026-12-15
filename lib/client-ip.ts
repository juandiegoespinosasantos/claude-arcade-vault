import "server-only";
import { headers } from "next/headers";

/** The caller's IP, used as a rate limit key. */
export async function clientIp(): Promise<string> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || "unknown";
}
