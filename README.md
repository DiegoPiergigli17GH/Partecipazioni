# Partecipazioni

Modulo per raccogliere le conferme di presenza a un evento.

![Invito](docs/invito.png)

Gli invitati aprono il link, dicono se ci sono e lasciano le note. Dalla pagina `/organizza` vedi il riepilogo, scarichi un CSV e aggiorni titolo, data e luogo.

## Esempi

Lo stesso modulo può diventare un invito a tema.

![L'era del cinghiale in bianco](docs/cinghiale-in-bianco.jpg)

![Whimsical Canarian Lunch](docs/whimsical-canarian-lunch.jpg)

## Uso

1. Apri `/organizza` e entra con il PIN iniziale `1234`. Cambialo subito.
2. Aggiorna i dettagli dell'evento.
3. Manda il link della home agli invitati.

Menu, birre ed elenco pubblico si accendono o si spengono in `src/lib/defaults.ts`. Le etichette stanno in `src/lib/copy.ts`. I colori stanno in `src/app/globals.css`.

## Locale

```bash
npm install
npm run dev
```

Apri [http://localhost:43147](http://localhost:43147).

## Dati

In locale le risposte stanno in `data/state.json`. Online serve un archivio Blob su Vercel.

## Licenza

MIT
