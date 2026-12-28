import "server-only";
import { headers } from "next/headers";
import { getVisitorIpHeader } from "@/config/server-settings";

/** Longer than any internet address. What a stranger sends must not fill the memory of the counters. */
const MAX_LENGTH = 64;

/** Who is asking, for counting tries and messages. Everyone without an address shares one count. */
export async function visitorAddress(): Promise<string> {
  const value = (await headers()).get(getVisitorIpHeader()) ?? "";
  return value.split(",")[0].trim().slice(0, MAX_LENGTH) || "unknown";
}
