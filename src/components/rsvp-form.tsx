"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2Icon, Loader2Icon } from "lucide-react";

import { ChoiceCards } from "@/components/choice-cards";
import { DrinkStepper } from "@/components/drink-stepper";
import { EventNote, InvitationHeader } from "@/components/invitation-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { COPY } from "@/lib/copy";
import { ASK_DRINKS, ASK_MENU, MAX_NOTES } from "@/lib/defaults";
import { publicError, readJson } from "@/lib/http";
import type { Attendance, PublicEvent, Rsvp } from "@/lib/types";

type Diet = "omni" | "veg";

type FormState = {
  name: string;
  attending: Attendance | "";
  diet: Diet | "";
  beers: number;
  notes: string;
};

function fromRsvp(rsvp: Rsvp | null): FormState {
  return {
    name: rsvp?.name ?? "",
    attending: rsvp?.attending ?? "",
    diet: rsvp ? (rsvp.vegetarian ? "veg" : "omni") : "",
    beers: rsvp?.beers ?? 0,
    notes: rsvp?.notes ?? "",
  };
}

export function RsvpForm({
  existing,
  event,
}: {
  existing: Rsvp | null;
  event: PublicEvent;
}) {
  const [form, setForm] = useState<FormState>(() => fromRsvp(existing));
  const [saved, setSaved] = useState<Rsvp | null>(existing);
  const [editing, setEditing] = useState(!existing);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const seated = form.attending === "yes";

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const name = form.name.trim();
    if (name.length < 2) {
      setError(COPY.nameError);
      return;
    }
    if (!form.attending) {
      setError(COPY.attendanceError);
      return;
    }
    if (form.attending === "yes" && ASK_MENU && !form.diet) {
      setError(COPY.dietError);
      return;
    }

    setPending(true);
    setError(null);

    try {
      const response = await fetch("/api/rsvp", {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          attending: form.attending,
          vegetarian: ASK_MENU ? form.diet === "veg" : false,
          beers: ASK_DRINKS ? form.beers : 0,
          notes: form.notes,
        }),
      });
      const data = await readJson<{ rsvp?: Rsvp; error?: string }>(
        response,
        COPY.submitError,
      );
      if (!response.ok || !data.rsvp) {
        throw new Error(data.error || COPY.submitError);
      }
      setSaved(data.rsvp);
      setEditing(false);
    } catch (err) {
      setError(publicError(err, COPY.submitError));
    } finally {
      setPending(false);
    }
  }

  async function replyForSomeoneElse() {
    setPending(true);
    setError(null);
    try {
      await fetch("/api/rsvp", { method: "DELETE" });
      setSaved(null);
      setForm({
        name: "",
        attending: "",
        diet: "",
        beers: 0,
        notes: "",
      });
      setEditing(true);
    } catch {
      setError(COPY.replyForOtherError);
    } finally {
      setPending(false);
    }
  }

  if (saved && !editing) {
    return (
      <div className="mx-auto flex w-full max-w-xl flex-col gap-8">
        <InvitationHeader event={event} />
        <section className="glass rounded-[1.6rem] px-5 py-6 sm:px-7">
          <div className="flex items-start gap-3">
            <CheckCircle2Icon className="mt-0.5 size-6 text-primary" />
            <div>
              <p className="text-sm leading-6">
                {saved.attending === "yes" ? COPY.savedYes : COPY.savedNo}
              </p>
              <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                <Button type="button" className="h-11 flex-1 rounded-xl" onClick={() => setEditing(true)}>
                  {COPY.editReply}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="h-11 flex-1 rounded-xl bg-white/70"
                  onClick={replyForSomeoneElse}
                  disabled={pending}
                >
                  {COPY.replyForOther}
                </Button>
              </div>
            </div>
          </div>
        </section>
        <EventNote note={event.note} />
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-8">
      <InvitationHeader event={event} />

      <form
        noValidate
        onSubmit={onSubmit}
        className="glass rounded-[1.6rem] px-5 py-6 sm:px-7"
      >
        <div className="mb-6">
          <h2 className="font-heading text-2xl">{COPY.formTitle}</h2>
          <p className="mt-1 text-sm font-medium text-foreground/85">
            {ASK_MENU || ASK_DRINKS ? COPY.formSubtitleMeal : COPY.formSubtitle}
          </p>
        </div>

        <div className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="name">{COPY.nameLabel}</Label>
            <Input
              id="name"
              name="guestName"
              type="text"
              autoComplete="name"
              autoCapitalize="words"
              spellCheck={false}
              value={form.name}
              onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
              className="h-11 rounded-xl bg-white/75 px-3 text-base md:text-base"
              placeholder={COPY.namePlaceholder}
            />
          </div>

          <div className="space-y-2">
            <Label>{COPY.attendanceLabel}</Label>
            <ChoiceCards
              name={COPY.attendanceLabel}
              value={form.attending}
              onChange={(attending) =>
                setForm((current) => ({
                  ...current,
                  attending,
                  diet: attending === "no" ? "" : current.diet,
                  beers: attending === "no" ? 0 : current.beers,
                }))
              }
              options={[
                { value: "yes", label: COPY.attendanceYes },
                { value: "no", label: COPY.attendanceNo },
              ]}
            />
          </div>

          {seated && ASK_MENU ? (
            <div className="space-y-2">
              <Label>{COPY.dietLabel}</Label>
              <ChoiceCards
                name={COPY.dietLabel}
                value={form.diet}
                onChange={(diet) => setForm((current) => ({ ...current, diet }))}
                options={[
                  { value: "omni", label: COPY.dietOmni, hint: COPY.dietOmniHint },
                  { value: "veg", label: COPY.dietVeg, hint: COPY.dietVegHint },
                ]}
              />
            </div>
          ) : null}

          {seated && ASK_DRINKS ? (
            <div className="space-y-2">
              <Label>{COPY.drinksLabel}</Label>
              <DrinkStepper
                value={form.beers}
                onChange={(beers) => setForm((current) => ({ ...current, beers }))}
              />
            </div>
          ) : null}

          <div className="space-y-2">
            <Label htmlFor="notes">{COPY.notesLabel}</Label>
            <Textarea
              id="notes"
              value={form.notes}
              maxLength={MAX_NOTES}
              onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))}
              className="min-h-24 rounded-xl bg-white/75 px-3 text-base md:text-base"
              placeholder={ASK_MENU ? COPY.notesPlaceholder : COPY.notesPlaceholderSimple}
            />
          </div>

          {error ? (
            <p className="rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">
              {error}
            </p>
          ) : null}

          <Button
            type="submit"
            className="h-12 w-full rounded-xl text-base"
            disabled={pending || !form.attending || (seated && ASK_MENU && !form.diet)}
          >
            {pending ? <Loader2Icon className="animate-spin" /> : null}
            {COPY.submit}
          </Button>
        </div>
      </form>

      <EventNote note={event.note} />
    </div>
  );
}
