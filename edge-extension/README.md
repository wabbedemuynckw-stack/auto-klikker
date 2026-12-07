# AUTO KLIKKER WABSKIE — Microsoft Edge

Versie 1.1.0 — lokale testversie.

## Functies
- Paneel op gewone HTTP- en HTTPS-webpagina's.
- Klikdoel kiezen door het element op de pagina aan te klikken.
- Start/stop en 1–20 CPS.
- Normaal, langzaam opstarten en direct.
- Pauzeren wanneer het tabblad niet actief is.
- Sneltoetsen: S (start/stop), I (info), M (modus), A (achtergrondpauze), X (sluiten).
- Updategeschiedenis.

## Lokaal installeren
1. Download of kloon deze repository.
2. Open Edge en ga naar `edge://extensions`.
3. Schakel **Ontwikkelaarsmodus** in.
4. Klik op **Uitgepakte extensie laden**.
5. Selecteer de map `edge-extension`.

## Updates en publicatie
Tijdens ontwikkeling: haal de nieuwste bestanden uit GitHub en klik in `edge://extensions` op **Opnieuw laden**.
Automatische updates voor iedereen vereisen een Microsoft Edge Add-ons ontwikkelaarsaccount, indiening van het extensiepakket en goedkeuring door Microsoft. Dit kan niet automatisch vanuit GitHub worden gepubliceerd.

## Grenzen
De extensie gebruikt gewone DOM `.click()`-acties. Browsers en websites kunnen programmatische klikken herkennen of weigeren. De extensie probeert geen Content Security Policy, anti-cheat of andere websitebeveiliging te omzeilen. Werking op Blooket is niet gegarandeerd en moet volgens de websitevoorwaarden getest worden.
