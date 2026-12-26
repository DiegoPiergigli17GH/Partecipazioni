"use client";

import { useEffect, useId, useState } from "react";
import { ClipboardListIcon, XIcon } from "lucide-react";

import { COPY } from "@/lib/copy";
import { beerLabel } from "@/lib/format";
import { publicError, readJson } from "@/lib/http";
import type { GuestEntry } from "@/lib/types";

export function GuestRegister() {
  const titleId = useId();
  const [open, setOpen] = useState(false);
  const [guests, setGuests] = useState<GuestEntry[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      return;
    }

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);

    let cancelled = false;
    void fetch("/api/register", { headers: { Accept: "application/json" } })
      .then(async (response) => {
        const data = await readJson<{ guests?: GuestEntry[]; error?: string }>(
          response,
          COPY.registerError,
        );
        if (!response.ok || !data.guests) {
          throw new Error(data.error || COPY.registerError);
        }
        return data.guests;
      })
      .then((rows) => {
        if (!cancelled) {
          setGuests(rows);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(publicError(err, COPY.registerError));
        }
      });

    return () => {
      cancelled = true;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={open ? titleId : undefined}
        aria-label={COPY.registerOpen}
        onClick={() => {
          setError(null);
          setGuests(null);
          setOpen(true);
        }}
        className="glass fixed right-3 bottom-3 z-20 flex items-center gap-2 rounded-2xl px-3 py-2 text-sm font-medium transition hover:scale-105 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:right-5 sm:bottom-5"
      >
        <ClipboardListIcon className="size-4" />
        {COPY.registerTitle}
      </button>

      {open ? (
        <div className="fixed inset-0 z-40 flex items-center justify-center px-4 py-8">
          <button
            type="button"
            aria-label={COPY.registerClose}
            className="absolute inset-0 bg-black/25"
            onClick={() => setOpen(false)}
          />
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="glass relative z-10 w-full max-w-xl rounded-[1.6rem] px-5 py-6 sm:px-7"
          >
            <div className="mb-5 flex items-start justify-between gap-3">
              <h2 id={titleId} className="font-heading text-2xl">
                {COPY.registerTitle}
              </h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg p-1 text-foreground/70 transition hover:bg-white/50 hover:text-foreground"
                aria-label={COPY.registerClose}
              >
                <XIcon className="size-4" />
              </button>
            </div>

            {error ? (
              <p className="rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">
                {error}
              </p>
            ) : guests === null ? (
              <p className="text-sm font-medium text-foreground/80">{COPY.registerLoading}</p>
            ) : guests.length === 0 ? (
              <p className="text-sm font-medium text-foreground/80">{COPY.registerEmpty}</p>
            ) : (
              <ul className="max-h-[min(24rem,60vh)] space-y-2 overflow-y-auto">
                {guests.map((guest, index) => (
                  <li
                    key={`${guest.name}-${index}`}
                    className="flex items-center justify-between gap-3 rounded-2xl bg-white/40 px-3 py-2.5"
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <span
                        aria-hidden
                        className={
                          guest.vegetarian
                            ? "size-2.5 shrink-0 rounded-full bg-emerald-600"
                            : "size-2.5 shrink-0 rounded-full bg-red-600"
                        }
                      />
                      <span className="truncate font-medium">{guest.name}</span>
                      <span className="sr-only">
                        {guest.vegetarian ? COPY.dietVegetarian : COPY.dietOmnivore}
                      </span>
                    </span>
                    <span className="shrink-0 text-sm font-medium text-foreground/80">
                      {beerLabel(guest.beers)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      ) : null}
    </>
  );
}
