import { listGuestEntries } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const guests = await listGuestEntries();
  return Response.json({ guests });
}
