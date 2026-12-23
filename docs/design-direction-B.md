# Direzione B v2 — "Esploso tecnico notturno"

Brief: landing di Nicolò Florean, sviluppatore di siti/web app/3D. Pubblico: piccole attività, professionisti, founder; arrivano da Instagram, da telefono. Compito: farsi scrivere una mail. Headline scelta: "Il tuo sito, smontato e costruito meglio."

## Idea
Il linguaggio visivo è quello del **disegno esploso** (manuali di montaggio, tavole tecniche): gli oggetti si separano in strati e ogni strato ha una linea di richiamo con il suo nome. Le etichette non decorano: spiegano cosa faccio su ogni strato. Il 3D in pagina fa la stessa cosa dal vivo, con un solo oggetto: un telefono in titanio scuro, senza marchio.

## Cinema da studio (deciso il 2026-12-23)
- Ammessi: luce fotografica, riflessi, ombre, sfocatura di profondità, movimenti di camera e un'unica accensione delle luci all'apertura.
- Vietati: aloni ciano, gradienti decorativi, particelle.

## Colore (v3)
- Notte `#070B14` — fondo (blu inchiostro, non nero neutro)
- Traccia `#2A3A55` — filetti rari (bordo sopra i contatti)
- Carta `#E8F0FF` — testo; fondo del bottone primario (testo Notte, raggio 4)
- Nebbia `#8C9AB3` — testo secondario, numeri dei passi
- Ciano `#5CE1E6` — SOLO segnale: punto e linea di richiamo della parte in primo piano, anello di focus da tastiera. Mai su titoli, email, numeri, bottoni o blocchi.

Tolti: aloni/gradienti, griglia di fondo, blocchi colorati, ciano sui bottoni.

## Tipo (v3)
- Una sola famiglia: **Archivo** (Google Fonts variabile, assi `wdth` 62–100 e `wght` 400–700, `display=swap`).
- Headline principale: Archivo condensato (`font-stretch: 68%`) 700, MAIUSCOLO come lettering tecnico, interlinea 0.94, tracking 0.01em; 44–52px mobile, 96px desktop. È l'unico testo in maiuscolo.
- Titoli di parte/progetto: condensato 700, sentence case.
- Testo e etichette: Archivo larghezza normale 400/500, 16px/1.5 mobile.
- Richiami: nome 600 15px Carta, sotto 13px Nebbia.
- Niente Unbounded, niente Instrument Sans, niente monospace.

## Layout (v3, una sequenza fissata)
- Uno stage a schermo intero resta fermo mentre si scorre (1200svh). Margine 20 (mobile) / 64 (desktop).
- Hero: le luci si accendono; headline in alto, telefono al centro, lead e bottone in basso (mobile); testo a sinistra, telefono a destra (desktop).
- Il telefono gira passando davanti alle lenti, poi si smonta a cascata, viti e bobina di ricarica comprese.
- Una parte alla volta (vetro, schermo, scheda, batteria) sale sul suo "podio", davanti al resto scuro e sfocato, con un solo richiamo: punto e linea ciano fino all'etichetta a destra; la frase sta nel blocco di testo.
- Si rimonta; sullo schermo scorre il sito di Lucio Mior, giro completo, poi scorre il sito di Arcanorda (ruoli in una riga di testo); infine il telefono si inclina indietro.
- Dopo: "Come lavoro" (3 passi) e Contatti, sezioni normali e quiete.

## Rimossi (tell da AI)
Eyebrow in maiuscolo, stringhe con "·", frecce nei bottoni, bottoni tutti pill uguali, aloni sfumati, grigio-box "video loop".
