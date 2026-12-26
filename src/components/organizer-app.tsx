"use client";

import { useEffect, useMemo, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import {
  BeerIcon,
  CopyIcon,
  DownloadIcon,
  LeafIcon,
  Loader2Icon,
  LogOutIcon,
  UsersIcon,
  UserXIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { COPY } from "@/lib/copy";
import { ASK_DRINKS, ASK_MENU, CSV_FILENAME, eventNeedsSetup } from "@/lib/defaults";
import { beerLabel, formatDateTime } from "@/lib/format";
import type { PublicEvent, Rsvp, Totals } from "@/lib/types";

function subscribeShareable() {
  return () => undefined;
}

function shareableSnapshot() {
  const host = window.location.hostname;
  return host !== "localhost" && host !== "127.0.0.1";
}

function shareableServerSnapshot() {
  return true;
}

type Dashboard = {
  event: PublicEvent;
  rsvps: Rsvp[];
  totals: Totals;
};

export function OrganizerApp() {
  const [ready, setReady] = useState(false);
  const [authed, setAuthed] = useState(false);
  const [pin, setPin] = useState("");
  const [data, setData] = useState<Dashboard | null>(null);
  const [eventForm, setEventForm] = useState<PublicEvent | null>(null);
  const [newPin, setNewPin] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const shareable = useSyncExternalStore(subscribeShareable, shareableSnapshot, shareableServerSnapshot);
  const [copied, setCopied] = useState(false);
  const [persistence, setPersistence] = useState<string | null>(null);
  const [blobConfigured, setBlobConfigured] = useState<boolean | null>(null);

  async function loadDashboard() {
    const response = await fetch("/api/organizer/rsvps");
    if (response.status === 401) {
      setAuthed(false);
      setData(null);
      return false;
    }
    const json = (await response.json()) as Dashboard & { error?: string };
    if (!response.ok) {
      throw new Error(json.error || COPY.organizerReadError);
    }
    setAuthed(true);
    setData(json);
    setEventForm(json.event);
    return true;
  }

  useEffect(() => {
    void fetch("/api/status")
      .then((response) => response.json())
      .then((json: { persistence?: string; blobConfigured?: boolean }) => {
        if (json.persistence) {
          setPersistence(json.persistence);
        }
        if (typeof json.blobConfigured === "boolean") {
          setBlobConfigured(json.blobConfigured);
        }
      })
      .catch(() => undefined);

    let cancelled = false;
    (async () => {
      try {
        await loadDashboard();
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : COPY.organizerLoadError);
        }
      } finally {
        if (!cancelled) {
          setReady(true);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function login(e: FormEvent) {
    e.preventDefault();
    setPending(true);
    setError(null);
    try {
      const response = await fetch("/api/organizer/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });
      const json = (await response.json()) as { error?: string };
      if (!response.ok) {
        throw new Error(json.error || COPY.organizerWrongPin);
      }
      setPin("");
      await loadDashboard();
    } catch (err) {
      setError(err instanceof Error ? err.message : COPY.organizerLoginError);
    } finally {
      setPending(false);
    }
  }

  async function logout() {
    await fetch("/api/organizer/session", { method: "DELETE" });
    setAuthed(false);
    setData(null);
  }

  async function saveEvent(e: FormEvent) {
    e.preventDefault();
    if (!eventForm) {
      return;
    }
    setPending(true);
    setError(null);
    setNotice(null);
    try {
      const response = await fetch("/api/organizer/event", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...eventForm,
          pin: newPin.trim() ? newPin.trim() : undefined,
        }),
      });
      const json = (await response.json()) as { event?: PublicEvent; error?: string };
      if (!response.ok || !json.event) {
        throw new Error(json.error || COPY.organizerSaveError);
      }
      setEventForm(json.event);
      setNewPin("");
      setNotice(newPin.trim() ? COPY.organizerSavedPin : COPY.organizerSaved);
      await loadDashboard();
    } catch (err) {
      setError(err instanceof Error ? err.message : COPY.organizerSaveError);
    } finally {
      setPending(false);
    }
  }

  async function removeRsvp(id: string, name: string) {
    if (!window.confirm(`${COPY.organizerRemoveConfirm} ${name}?`)) {
      return;
    }
    setError(null);
    const response = await fetch(`/api/organizer/rsvps/${id}`, { method: "DELETE" });
    if (!response.ok) {
      const json = (await response.json()) as { error?: string };
      setError(json.error || COPY.organizerDeleteError);
      return;
    }
    await loadDashboard();
  }

  async function copyLink() {
    if (!shareable) {
      setError(COPY.organizerLocalLink);
      return;
    }
    await navigator.clipboard.writeText(window.location.origin);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  const csv = useMemo(() => {
    if (!data) {
      return "";
    }
    const header = [
      "Nome",
      "Presenza",
      ...(ASK_MENU ? ["Vegetariano"] : []),
      ...(ASK_DRINKS ? ["Birre"] : []),
      "Note",
      "Aggiornato",
    ];
    const rows = data.rsvps.map((row) => [
      row.name,
      row.attending === "yes" ? COPY.attendanceYes : COPY.attendanceNo,
      ...(ASK_MENU ? [row.attending === "yes" && row.vegetarian ? "Sì" : "No"] : []),
      ...(ASK_DRINKS ? [String(row.attending === "yes" ? row.beers : 0)] : []),
      row.notes,
      formatDateTime(row.updatedAt),
    ]);
    return [header, ...rows]
      .map((line) => line.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(","))
      .join("\n");
  }, [data]);

  function downloadCsv() {
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = CSV_FILENAME;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  if (!ready) {
    return (
      <div className="flex flex-1 items-center justify-center gap-2 text-muted-foreground">
        <Loader2Icon className="size-4 animate-spin" />
        {COPY.organizerLoading}
      </div>
    );
  }

  if (!authed) {
    return (
      <div className="mx-auto flex w-full max-w-md flex-col gap-6">
        <div className="text-center">
          <p className="text-[0.72rem] font-semibold tracking-[0.28em] text-primary uppercase">{COPY.organizerKicker}</p>
          <h1 className="font-heading mt-3 text-4xl">{COPY.organizerTitle}</h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            {COPY.organizerIntro}
          </p>
        </div>
        {!shareable ? (
          <div className="rounded-2xl bg-primary/10 px-4 py-3 text-sm leading-6 text-foreground">
            {COPY.organizerLocalBanner}{" "}
            <Link href="/pubblica" className="font-medium underline underline-offset-4">
              {COPY.organizerPublishLink}
            </Link>
          </div>
        ) : null}
        <form
          onSubmit={login}
          className="rounded-[1.6rem] bg-card px-5 py-6 shadow-[0_18px_50px_-28px_rgba(40,50,70,0.35)] ring-1 ring-foreground/8"
        >
          <Label htmlFor="pin">{COPY.organizerPinLabel}</Label>
          <Input
            id="pin"
            type="password"
            inputMode="numeric"
            autoComplete="current-password"
            value={pin}
            onChange={(event) => setPin(event.target.value)}
            className="mt-2 h-11 rounded-xl px-3 text-base md:text-base"
          />
          {error ? (
            <p className="mt-3 text-sm text-destructive" role="alert">
              {error}
            </p>
          ) : null}
          <Button type="submit" className="mt-4 h-11 w-full rounded-xl" disabled={pending || pin.trim().length < 4}>
            {pending ? <Loader2Icon className="animate-spin" /> : null}
            {COPY.organizerEnter}
          </Button>
        </form>
        <p className="text-center text-sm">
          <Link href="/pubblica" className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
            {COPY.organizerShareHelp}
          </Link>
          {" · "}
          <Link href="/" className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
            {COPY.organizerBackToForm}
          </Link>
        </p>
      </div>
    );
  }

  if (!data || !eventForm) {
    return (
      <p className="text-center text-destructive" role="alert">
        {error || COPY.organizerLoadError}
      </p>
    );
  }

  const coming = data.rsvps.filter((row) => row.attending === "yes");
  const declined = data.rsvps.filter((row) => row.attending === "no");

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[0.72rem] font-semibold tracking-[0.28em] text-primary uppercase">{COPY.organizerKicker}</p>
          <h1 className="font-heading mt-2 text-4xl text-balance">{eventForm.title}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{COPY.organizerCountHint}</p>
          {eventNeedsSetup(eventForm) ? (
            <p className="mt-2 text-sm text-destructive">{COPY.organizerSetupBanner}</p>
          ) : null}
          {!shareable ? (
            <p className="mt-2 text-sm text-destructive">
              {COPY.organizerLocalWarning}{" "}
              <Link href="/pubblica" className="underline underline-offset-4">
                {COPY.organizerPublishSite}
              </Link>{" "}
              e poi copia il link .vercel.app.
            </p>
          ) : null}
          {shareable && persistence === "ephemeral" ? (
            <p className="mt-2 text-sm text-destructive">
              {blobConfigured === false
                ? COPY.organizerBlobMissing
                : COPY.organizerBlobWriteFail}
            </p>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" className="h-10 rounded-xl" onClick={() => void loadDashboard()}>
            {COPY.organizerRefresh}
          </Button>
          <Button type="button" variant="outline" className="h-10 rounded-xl" onClick={copyLink}>
            <CopyIcon />
            {copied ? COPY.organizerCopied : shareable ? COPY.organizerCopyLink : COPY.organizerLocalCopy}
          </Button>
          <Button type="button" variant="outline" className="h-10 rounded-xl" onClick={downloadCsv} disabled={data.rsvps.length === 0}>
            <DownloadIcon />
            CSV
          </Button>
          <Button type="button" variant="ghost" className="h-10 rounded-xl" nativeButton={false} render={<Link href="/" />}>
            {COPY.organizerViewForm}
          </Button>
          <Button type="button" variant="ghost" className="h-10 rounded-xl" onClick={logout}>
            <LogOutIcon />
            {COPY.organizerLogout}
          </Button>
        </div>
      </div>

      <section className={`grid gap-3 sm:grid-cols-2 ${ASK_MENU || ASK_DRINKS ? "lg:grid-cols-4" : ""}`}>
        <Stat icon={<UsersIcon className="size-4" />} label={COPY.organizerComing} value={String(data.totals.coming)} hint={`${data.totals.replies} ${data.totals.replies === 1 ? "risposta" : "risposte"} in tutto`} />
        <Stat icon={<UserXIcon className="size-4" />} label={COPY.organizerDeclined} value={String(data.totals.declined)} hint={COPY.organizerDeclinedHint} />
        {ASK_MENU ? (
          <Stat icon={<LeafIcon className="size-4" />} label={COPY.organizerVegetarian} value={String(data.totals.vegetarian)} hint={COPY.organizerVegetarianHint} />
        ) : null}
        {ASK_DRINKS ? (
          <Stat icon={<BeerIcon className="size-4" />} label={COPY.organizerDrinks} value={String(data.totals.beers)} hint={COPY.organizerDrinksHint} />
        ) : null}
      </section>

      {data.rsvps.length === 0 ? (
        <section className="rounded-[1.6rem] bg-card px-6 py-12 text-center ring-1 ring-foreground/8">
          <h2 className="font-heading text-2xl">{COPY.organizerEmptyTitle}</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
            {COPY.organizerEmptyBody}
          </p>
        </section>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">
          <GuestList title={COPY.organizerComingList} empty={COPY.organizerComingEmpty} rows={coming} onRemove={removeRsvp} coming />
          <GuestList title={COPY.organizerDeclinedList} empty={COPY.organizerDeclinedEmpty} rows={declined} onRemove={removeRsvp} coming={false} />
        </div>
      )}

      <form
        onSubmit={saveEvent}
        className="rounded-[1.6rem] bg-card px-5 py-6 ring-1 ring-foreground/8 sm:px-7"
      >
        <h2 className="font-heading text-2xl">{COPY.organizerDetailsTitle}</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {COPY.organizerDetailsHint}
        </p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label={COPY.organizerTitleField} id="title">
            <Input
              id="title"
              value={eventForm.title}
              onChange={(event) => setEventForm({ ...eventForm, title: event.target.value })}
              className="h-11 rounded-xl"
            />
          </Field>
          <Field label={COPY.organizerSubtitleField} id="subtitle">
            <Input
              id="subtitle"
              value={eventForm.subtitle}
              onChange={(event) => setEventForm({ ...eventForm, subtitle: event.target.value })}
              className="h-11 rounded-xl"
            />
          </Field>
          <Field label={COPY.organizerHostField} id="host">
            <Input
              id="host"
              value={eventForm.host}
              onChange={(event) => setEventForm({ ...eventForm, host: event.target.value })}
              className="h-11 rounded-xl"
            />
          </Field>
          <Field label={COPY.organizerDateField} id="date">
            <Input
              id="date"
              type="date"
              value={eventForm.date}
              onChange={(event) => setEventForm({ ...eventForm, date: event.target.value })}
              className="h-11 rounded-xl"
            />
          </Field>
          <Field label={COPY.organizerTimeField} id="time">
            <Input
              id="time"
              type="time"
              value={eventForm.time}
              onChange={(event) => setEventForm({ ...eventForm, time: event.target.value })}
              className="h-11 rounded-xl"
            />
          </Field>
          <div className="sm:col-span-2">
            <Field label={COPY.organizerPlaceField} id="place">
              <Input
                id="place"
                value={eventForm.place}
                onChange={(event) => setEventForm({ ...eventForm, place: event.target.value })}
                className="h-11 rounded-xl"
                placeholder={COPY.organizerPlacePlaceholder}
              />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Field label={COPY.organizerMapsField} id="mapsUrl">
              <Input
                id="mapsUrl"
                type="url"
                value={eventForm.mapsUrl}
                onChange={(event) => setEventForm({ ...eventForm, mapsUrl: event.target.value })}
                className="h-11 rounded-xl"
                placeholder={COPY.organizerMapsPlaceholder}
              />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Field label={COPY.organizerNoteField} id="note">
              <Textarea
                id="note"
                value={eventForm.note}
                onChange={(event) => setEventForm({ ...eventForm, note: event.target.value })}
                className="min-h-24 rounded-xl"
              />
            </Field>
          </div>
          <Field label={COPY.organizerPinField} id="new-pin">
            <Input
              id="new-pin"
              type="password"
              value={newPin}
              onChange={(event) => setNewPin(event.target.value)}
              className="h-11 rounded-xl"
              placeholder={COPY.organizerPinPlaceholder}
            />
          </Field>
        </div>
        {error ? (
          <p className="mt-4 text-sm text-destructive" role="alert">
            {error}
          </p>
        ) : null}
        {notice ? <p className="mt-4 text-sm text-primary">{notice}</p> : null}
        <Button type="submit" className="mt-5 h-11 rounded-xl" disabled={pending}>
          {pending ? <Loader2Icon className="animate-spin" /> : null}
          {COPY.organizerSave}
        </Button>
      </form>
    </div>
  );
}

function Stat({
  icon,
  label,
  value,
  hint,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="rounded-2xl bg-card px-4 py-4 ring-1 ring-foreground/8">
      <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
        {icon}
        {label}
      </p>
      <p className="font-heading mt-2 text-3xl">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}

function GuestList({
  title,
  empty,
  rows,
  coming,
  onRemove,
}: {
  title: string;
  empty: string;
  rows: Rsvp[];
  coming: boolean;
  onRemove: (id: string, name: string) => void;
}) {
  return (
    <section className="rounded-[1.6rem] bg-card px-5 py-5 ring-1 ring-foreground/8">
      <h2 className="font-heading text-xl">
        {title} <span className="text-muted-foreground">({rows.length})</span>
      </h2>
      {rows.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">{empty}</p>
      ) : (
        <ul className="mt-4 divide-y divide-border/70">
          {rows.map((row) => (
            <li key={row.id} className="flex items-start justify-between gap-3 py-3">
              <div>
                <p className="font-medium">{row.name}</p>
                {coming && (ASK_MENU || ASK_DRINKS) ? (
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    {[
                      ASK_MENU ? (row.vegetarian ? COPY.dietVegetarian : COPY.dietOmnivore) : null,
                      ASK_DRINKS ? beerLabel(row.beers) : null,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                ) : null}
                {row.notes ? <p className="mt-1 text-sm text-foreground/80">{row.notes}</p> : null}
                <p className="mt-1 text-xs text-muted-foreground">{formatDateTime(row.updatedAt)}</p>
              </div>
              <Button type="button" variant="ghost" size="sm" onClick={() => onRemove(row.id, row.name)}>
                {COPY.organizerRemove}
              </Button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Field({
  label,
  id,
  children,
}: {
  label: string;
  id: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  );
}
