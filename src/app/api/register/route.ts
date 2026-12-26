import { SHOW_GUEST_LIST } from "@/lib/defaults";
import { listGuestEntries } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  if (!SHOW_GUEST_LIST) {
    return Response.json({ error: "Elenco non disponibile." }, { status: 404 });
  }

  const guests = await listGuestEntries();
  return Response.json({ guests });
}
