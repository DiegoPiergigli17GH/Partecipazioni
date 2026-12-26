import type { EventInfo } from "@/lib/types";

/**
 * Valori iniziali dell'evento.
 * Cambiali qui, oppure dopo l'avvio dalla pagina /organizza.
 */
export const DEFAULT_EVENT: EventInfo = {
  title: "Invito",
  subtitle: "Conferma la tua presenza",
  host: "Organizzatore",
  date: "2027-06-12",
  time: "13:00",
  place: "Da definire",
  mapsUrl: "",
  note: "",
  pin: "1234",
};

/**
 * Domande facoltative del modulo.
 * Metti false se per il tuo evento non servono.
 */
export const ASK_MENU = true;
export const ASK_DRINKS = true;

/** Se true, gli invitati vedono l'elenco di chi ha confermato. */
export const SHOW_GUEST_LIST = false;

/** Percorso di un'immagine in `public/`. Lascia vuoto per lo sfondo neutro. */
export const BACKGROUND_IMAGE = "";

export const RSVP_COOKIE = "rsvp_id";
export const ORGANIZER_COOKIE = "organizer_session";
export const MAX_BEERS = 10;
export const MAX_NAME = 80;
export const MAX_NOTES = 400;
export const BLOB_PATH = "rsvp-state.json";
export const CSV_FILENAME = "partecipazioni.csv";

export function eventNeedsSetup(event: Pick<EventInfo, "title" | "place">): boolean {
  return event.title === DEFAULT_EVENT.title || event.place === DEFAULT_EVENT.place;
}
