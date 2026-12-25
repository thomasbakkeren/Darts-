# Darts voor iPhone

Uitgeklede native versie van de webapp in `../index.html`: 501 of 301, met z'n tweeën of tegen Appie.
Wie het eerst 2 legs wint, wint de set. Wie het eerst 3 sets wint, wint de wedstrijd.

## Op je iPhone proberen

1. Installeer [Node.js](https://nodejs.org) op je computer en **Expo Go** uit de App Store op je iPhone.
2. Voer in deze map uit:

   ```
   npm install
   npx expo start
   ```

3. Zorg dat computer en iPhone op hetzelfde wifi-netwerk zitten en scan de QR-code met de camera.

De app gebruikt Expo SDK 58; Expo Go moet die versie ondersteunen.

## Naar TestFlight of de App Store

Hiervoor is een betaald Apple Developer-account nodig. Een Mac hoeft niet.

```
npx eas-cli@latest build --platform ios
npx eas-cli@latest submit --platform ios
```

## Ontwikkelen

- `npm test` test de spelregels, `npm run typecheck` controleert de types.
- `src/game.ts`: spelregels · `src/cpu.ts`: Appie · `src/checkouts.ts`: uitgooiroutes · `src/screens/`: schermen
- `scripts/make-icons.js` tekent het app-icoon.
