import "server-only";
import { headers } from "next/headers";
import { getVisitorIpHeader, sayOnce } from "@/config/server-settings";
import { networkOf } from "@/lib/inquiry/network";

/** Longer than any internet address. What a stranger sends must not fill the memory of the counters. */
const MAX_LENGTH = 64;

/** Who is asking, for counting tries and messages. Everyone without an address shares one count. */
export async function visitorAddress(): Promise<string> {
  const header = getVisitorIpHeader();
  const value = (await headers()).get(header) ?? "";
  const address = value.split(",")[0].trim().slice(0, MAX_LENGTH);
  if (address) return networkOf(address);
  // With a wrong name in the settings, five messages from anyone would close the form for everyone.
  sayOnce(
    `[visitor] A request came without "${header}". If this host never sends it, correct VISITOR_IP_HEADER.`,
  );
  return "unknown";
}
