import "server-only";
import { headers } from "next/headers";
import { getVisitorIpHeader } from "@/config/server-settings";

/** Longer than any internet address. What a stranger sends must not fill the memory of the counters. */
const MAX_LENGTH = 64;

let isMissingLogged = false;

/** Who is asking, for counting tries and messages. Everyone without an address shares one count. */
export async function visitorAddress(): Promise<string> {
  const header = getVisitorIpHeader();
  const value = (await headers()).get(header) ?? "";
  const address = value.split(",")[0].trim().slice(0, MAX_LENGTH);
  if (address) return address;
  // With a wrong name in the settings, five messages from anyone would close the form for everyone.
  if (!isMissingLogged) {
    console.warn(
      `[visitor] A request came without "${header}". If this host never sends it, correct VISITOR_IP_HEADER.`,
    );
    isMissingLogged = true;
  }
  return "unknown";
}
