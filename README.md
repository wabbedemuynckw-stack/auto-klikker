# AUTO CLICKER PRO

Een bookmarklet met een compact paneel, instelbare kliksnelheid, opstartmodi, Anti-Crash, websitebelastingcontrole en updates die je zelf kunt goedkeuren.

## Installatie
1. Schakel GitHub Pages in via **Settings → Pages → Deploy from a branch → main → /(root)**.
2. Open de gepubliceerde Pages-website.
3. Sleep de groene installatieknop naar de bladwijzerbalk.
4. Open een website waar automatisering is toegestaan en klik op de bladwijzer.

## Bestanden
- `index.html`: installatiepagina.
- `app.js`: paneel, klikfunctie en updatecontrole.
- `bookmarklet.txt`: bookmarkletcode.
- `version.json`: gepubliceerde versie en releasenotities.

## Veiligheidslimieten
De werkelijke uitvoer is begrensd op maximaal 20 CPS (maximaal 10 CPS met Anti-Crash). De teller toont verzonden synthetische klikgebeurtenissen; websites kunnen deze negeren of blokkeren. De tool omzeilt geen CAPTCHA's, beveiligingen of anti-botmaatregelen.

## Updates
De applicatie controleert `version.json`. Een beschikbare update kan worden geaccepteerd of uitgesteld; uitstellen is geen permanente weigering. Via Instellingen kun je later opnieuw controleren. Automatische installatie staat standaard uit.

Updates werken pas nadat GitHub Pages actief is. Sommige websites beperken externe scripts via hun Content Security Policy.
