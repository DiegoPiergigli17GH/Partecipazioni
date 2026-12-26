import type { Metadata } from "next";
import Link from "next/link";

import { COPY } from "@/lib/copy";

export const metadata: Metadata = {
  title: COPY.publishTitle,
  robots: { index: false, follow: false },
};

export default function PublishPage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-8 py-4">
      <header className="text-center">
        <p className="text-[0.72rem] font-semibold tracking-[0.28em] text-primary uppercase">
          {COPY.publishKicker}
        </p>
        <h1 className="font-heading mt-3 text-4xl leading-tight text-balance sm:text-5xl">
          {COPY.publishTitle}
        </h1>
        <p className="mt-4 text-pretty text-[0.95rem] leading-7 text-foreground/80">
          {COPY.publishIntro}
        </p>
      </header>

      <section className="rounded-[1.6rem] bg-card px-5 py-6 ring-1 ring-foreground/8 sm:px-7">
        <h2 className="font-heading text-2xl">{COPY.publishStepsTitle}</h2>
        <ol className="mt-4 space-y-4 text-sm leading-6">
          <li>
            <span className="font-medium text-foreground">1. Account.</span> Vai su{" "}
            <a className="underline underline-offset-4" href="https://vercel.com/signup" target="_blank" rel="noreferrer">
              vercel.com/signup
            </a>{" "}
            e entra con GitHub o Gmail. L&apos;account gratuito basta.
          </li>
          <li>
            <span className="font-medium text-foreground">2. Computer.</span> Installa{" "}
            <a className="underline underline-offset-4" href="https://nodejs.org" target="_blank" rel="noreferrer">
              Node.js
            </a>
            , poi scarica il progetto da GitHub e aprilo.
          </li>
          <li>
            <span className="font-medium text-foreground">3. Pubblica.</span> Nella cartella del progetto:
            <pre className="mt-2 overflow-x-auto rounded-xl bg-foreground/5 px-3 py-3 text-xs">{`npm install
npx vercel login
npx vercel --prod --yes`}</pre>
            Il login apre il browser. Alla fine compare un link <span className="whitespace-nowrap">https://….vercel.app</span>. Quello è il modulo da mandare.
          </li>
          <li>
            <span className="font-medium text-foreground">4. Salva le risposte.</span> Su vercel.com apri il progetto, crea un archivio Blob, collegalo al sito e pubblica di nuovo. Senza questo passaggio le conferme possono sparire.
          </li>
          <li>
            <span className="font-medium text-foreground">5. Prepara l&apos;invito.</span> Apri la pagina /organizza, cambia il PIN e aggiorna titolo, data e luogo. Poi manda la home agli invitati.
          </li>
        </ol>
      </section>

      <section className="rounded-[1.6rem] bg-card px-5 py-6 ring-1 ring-foreground/8 sm:px-7">
        <h2 className="font-heading text-2xl">{COPY.publishAfterTitle}</h2>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          {COPY.publishAfterBody}
        </p>
      </section>

      <p className="text-center text-sm">
        <Link href="/organizza" className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
          {COPY.publishBack}
        </Link>
        {" · "}
        <Link href="/" className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
          {COPY.publishViewForm}
        </Link>
      </p>
    </main>
  );
}
