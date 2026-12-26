import { GuestRegister } from "@/components/guest-register";
import { RsvpForm } from "@/components/rsvp-form";
import { getOwnRsvp } from "@/lib/auth";
import { getEvent, toPublicEvent } from "@/lib/store";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function Home() {
  const [existing, event] = await Promise.all([getOwnRsvp(), getEvent()]);

  return (
    <main className="flex flex-1 flex-col justify-center py-4">
      <RsvpForm existing={existing} event={toPublicEvent(event)} />
      <GuestRegister />
    </main>
  );
}
