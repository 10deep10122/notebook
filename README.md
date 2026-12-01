# NordNote

En mørk, buildless HTML-prototype til et socialt notesprogram med notesbøger, sektioner, sider, offentlig deling, admin-oprettede adgangskoder, GitHub-backup og Gemini-assistent.

## Lokal start

Kør en statisk webserver i `dist` (service worker og delingslinks virker ikke korrekt via `file://`):

```powershell
cd dist
python -m http.server 4173
```

Åbn `http://localhost:4173`.

- Demo-kode: `NORD-2026`
- Admin-kode: `ADMIN-2026`

## Data og sikkerhed

Noter gemmes automatisk i browserens `localStorage`. GitHub- og Gemini-nøgler gemmes kun i den aktuelle browsersession og skrives aldrig til projektet. Brug et privat GitHub-repository og et begrænset fine-grained token.

GitHub-sync skriver en enkelt fil til `data/nordnote.json`. I en rigtig produktion bør loginvalidering og AI-kald flyttes til en backend, så tokens og adgangskoder aldrig håndteres i browseren.
