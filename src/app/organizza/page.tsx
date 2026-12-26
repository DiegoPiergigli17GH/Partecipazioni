import type { Metadata } from "next";

import { OrganizerApp } from "@/components/organizer-app";
import { COPY } from "@/lib/copy";

export const metadata: Metadata = {
  title: COPY.organizerTitle,
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default function OrganizerPage() {
  return (
    <main className="flex flex-1 flex-col py-2">
      <OrganizerApp />
    </main>
  );
}
