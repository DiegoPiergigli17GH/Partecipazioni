import type { EventInfo } from "@/lib/types";

/**
 * Valori iniziali dell'evento.
 * Si possono cambiare qui, oppure dopo l'avvio dalla pagina /organizza.
 */
export const DEFAULT_EVENT: EventInfo = {
  title: "Nome dell'evento",
  subtitle: "Conferma la tua presenza",
  host: "Organizzatore",
  date: "2027-06-12",
  time: "13:00",
  place: "Luogo dell'evento",
  mapsUrl: "",
  note: "",
  pin: "1234",
};

/** Percorso di un'immagine in `public/`. Lascia vuoto per lo sfondo neutro. */
export const BACKGROUND_IMAGE = "";

export const RSVP_COOKIE = "rsvp_id";
export const ORGANIZER_COOKIE = "organizer_session";
export const MAX_BEERS = 10;
export const MAX_NAME = 80;
export const MAX_NOTES = 400;
export const BLOB_PATH = "rsvp-state.json";
export const CSV_FILENAME = "partecipazioni.csv";
