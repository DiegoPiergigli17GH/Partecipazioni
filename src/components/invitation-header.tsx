import type { ReactNode } from "react";
import { CalendarDaysIcon, Clock3Icon, MapPinIcon } from "lucide-react";

import { COPY } from "@/lib/copy";
import { formatEventDate, formatTime } from "@/lib/format";
import type { PublicEvent } from "@/lib/types";

export function InvitationHeader({ event }: { event: PublicEvent }) {
  const when = formatEventDate(event.date);
  const time = formatTime(event.time);
  const subtitle = event.subtitle.trim() || `${COPY.hostedBy} ${event.host}`;
  const place = event.place.trim();

  return (
    <header className="space-y-4">
      <div className="glass rounded-[1.6rem] px-5 py-6 text-center sm:px-7">
        {COPY.kicker ? (
          <p className="text-[0.72rem] font-semibold tracking-[0.28em] text-primary uppercase">
            {COPY.kicker}
          </p>
        ) : null}
        <h1 className="font-heading mt-3 text-4xl leading-[1.1] text-balance sm:text-5xl">
          {event.title}
        </h1>
        <p className="mt-3 text-base font-medium text-foreground/90">{subtitle}</p>
        {event.host.trim() ? (
          <p className="mt-2 text-sm text-foreground/75">
            {COPY.hostedBy} {event.host}
          </p>
        ) : null}
      </div>

      <dl className="grid gap-2 text-sm sm:grid-cols-3 sm:items-stretch">
        <InfoBox
          icon={<CalendarDaysIcon className="size-3.5" />}
          label={COPY.whenLabel}
          value={when}
        />
        <InfoBox
          icon={<Clock3Icon className="size-3.5" />}
          label={COPY.timeLabel}
          value={time || "—"}
        />
        <div className="glass flex h-full flex-col items-center justify-center rounded-2xl px-3 py-3 text-center">
          <dt className="flex items-center justify-center gap-1.5 font-medium text-foreground/80">
            <MapPinIcon className="size-3.5" />
            {COPY.whereLabel}
          </dt>
          <dd className="mt-1 font-medium text-balance">
            {event.mapsUrl && place ? (
              <a
                href={event.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="underline-offset-4 hover:underline"
              >
                {place}
              </a>
            ) : (
              place || "—"
            )}
          </dd>
        </div>
      </dl>
    </header>
  );
}

export function EventNote({ note }: { note: string }) {
  const text = note.trim();
  if (!text) {
    return null;
  }

  return (
    <div className="glass rounded-[1.6rem] px-5 py-5 text-center text-[0.95rem] font-medium leading-7 text-foreground sm:px-7">
      <p>{text}</p>
    </div>
  );
}

function InfoBox({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="glass flex h-full flex-col items-center justify-center rounded-2xl px-3 py-3 text-center">
      <dt className="flex items-center justify-center gap-1.5 font-medium text-foreground/80">
        {icon}
        {label}
      </dt>
      <dd className="mt-1 font-medium text-balance">{value}</dd>
    </div>
  );
}
