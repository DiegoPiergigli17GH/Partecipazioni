# Partecipazioni

Modulo gratuito per raccogliere le conferme di presenza a un evento: chi viene, il menu e le birre.

È un modello neutro. Titolo, data, luogo e testi si cambiano senza toccare la logica.

## Personalizzazione

1. `src/lib/defaults.ts` — valori iniziali dell’evento, PIN e sfondo.
2. `src/lib/copy.ts` — etichette e messaggi dell’interfaccia.
3. `src/app/globals.css` — colori.
4. Pagina `/organizza` — titolo, sottotitolo, data, orario, luogo, mappa, messaggio e PIN.

Per uno sfondo fotografico, metti il file in `public/` e indica il percorso in `BACKGROUND_IMAGE`, per esempio `"/background.jpg"`.

## Come si usa, una volta online

1. Manda il link della home agli invitati.
2. Apri `/organizza` e entra con il PIN. All’inizio è quello in `src/lib/defaults.ts`: cambialo subito.
3. Da lì vedi chi c’è, i vegetariani e le birre, copi il link, scarichi un CSV, aggiorni i dettagli dell’evento e cambi il PIN.

Chi ha già risposto può aggiornare dallo stesso telefono. “Rispondi per un’altra persona” serve se più gente usa lo stesso cellulare.

## Avvio in locale

```bash
npm install
npm run dev
```

Apri [http://localhost:43147](http://localhost:43147). Questo indirizzo non si manda agli invitati.

## Pubblicare

Le istruzioni sono sulla pagina `/pubblica`. In sintesi: account Vercel, `npx vercel --prod --yes`, poi collega un Blob Store così le risposte restano.

## Dati

In locale le risposte stanno in `data/state.json`. Online stanno nel Blob Store di Vercel, nel file `rsvp-state.json`.

## Licenza

Il codice è sotto licenza MIT.
