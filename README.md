# Partecipazioni

Modulo gratuito per raccogliere le conferme di presenza a un evento.

Gli invitati aprono un link, dicono se ci sono e lasciano le informazioni utili. Tu vedi il riepilogo, scarichi l'elenco e aggiorni titolo, data e luogo.

È un modello neutro: lo personalizzi e lo pubblichi come sito tuo.

## Se vuoi farti aiutare

Apri una conversazione con un assistente e incolla questo messaggio, completando i dati:

```text
Ho trovato questo progetto: https://github.com/DiegoPiergigli17GH/Partecipazioni
Mi serve un sito per raccogliere le conferme di presenza.
Evento: [titolo]
Data: [data]
Orario: [orario]
Luogo: [luogo]
Aiutami a personalizzarlo e a pubblicarlo online, passo passo.
```

## Cosa fa

- Modulo per gli invitati: nome, presenza, note.
- Se ti servono, anche menu e numero di birre.
- Pagina riservata per vedere chi viene, togliere una risposta e scaricare un CSV.
- Dettagli dell'evento modificabili senza rifare il sito.

## Personalizzazione

1. Pagina `/organizza`: titolo, sottotitolo, data, orario, luogo, mappa, messaggio e PIN.
2. `src/lib/defaults.ts`: valori iniziali, PIN, domande facoltative e sfondo.
3. `src/lib/copy.ts`: etichette e messaggi.
4. `src/app/globals.css`: colori.

In `src/lib/defaults.ts` puoi anche spegnere le domande che non ti servono:

- `ASK_MENU`: menu onnivoro o vegetariano
- `ASK_DRINKS`: numero di birre
- `SHOW_GUEST_LIST`: elenco pubblico di chi ha confermato

Per uno sfondo fotografico, metti il file in `public/` e indica il percorso in `BACKGROUND_IMAGE`, per esempio `"/background.jpg"`.

## Pubblicare il tuo sito

Serve un account gratuito su [Vercel](https://vercel.com). Le istruzioni complete sono nella pagina `/pubblica`.

In sintesi:

1. Crea una copia tua di questo progetto, oppure collegalo a Vercel.
2. Pubblica il sito.
3. Collega un archivio Blob su Vercel, così le risposte restano salvate.
4. Apri `/organizza`, entra con il PIN iniziale `1234` e cambialo.
5. Aggiorna i dettagli dell'evento e manda la home agli invitati.

Il PIN iniziale va cambiato prima di condividere il link.

## Avvio in locale

```bash
npm install
npm run dev
```

Apri [http://localhost:43147](http://localhost:43147). Questo indirizzo non si manda agli invitati.

## Dati

In locale le risposte stanno in `data/state.json`. Online stanno nell'archivio Blob di Vercel.

## Licenza

Il codice è sotto licenza MIT.
