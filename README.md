# Partecipazioni

Modulo per raccogliere le conferme di presenza a un evento.

<table>
  <tr>
    <td valign="bottom" align="center" width="320" nowrap><img src="docs/invito.png" alt="Invito" width="320"><br>Invito</td>
    <td valign="bottom" align="center" width="320" nowrap><img src="docs/cinghiale-in-bianco.jpg" alt="L'era del cinghiale in bianco" width="320"><br>L'era del cinghiale in bianco</td>
    <td valign="bottom" align="center" width="320" nowrap><img src="docs/whimsical-canarian-lunch.jpg" alt="Whimsical Canarian Lunch" width="320"><br>Whimsical Canarian Lunch</td>
  </tr>
</table>

Gli invitati aprono il link, dicono se ci sono e lasciano le note. Dalla pagina `/organizza` vedi il riepilogo, scarichi un CSV e aggiorni titolo, data e luogo. Lo stesso modulo può diventare un invito a tema: scorri di lato per vedere i due esempi.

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
