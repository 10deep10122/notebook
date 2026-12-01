# NordNote

En mørk HTML-noteapp med notesbøger, sektioner, sider, Word-lignende formatering, offentlig deling inden for hovedgrupper, private chats, profil og kodeændring, GitHub-backup, OneDrive-failsafe og en cloudbeskyttet Gemini-assistent.

## Lokal start

Kør en statisk webserver i `dist` (service worker og delingslinks virker ikke korrekt via `file://`):

```powershell
cd dist
python -m http.server 4173
```

Du kan nu dobbeltklikke på projektets `index.html` i startmappen. Den åbner automatisk `dist/index.html`.

For automatisk læsning af `data/nordnote.json` kan projektet også startes som lokal webserver:

```powershell
python -m http.server 4174
```

Åbn derefter `http://localhost:4174/index.html`.

Under **Indstillinger → Lokal datamappe** vælger du projektets `data`-mappe. Chrome/Edge husker mappevalget og skriver herefter alle ændringer automatisk til `data/nordnote.json`. Hvis browseren ikke understøtter mappeadgang, bruges knapperne **Importér JSON** og **Download JSON**.

- Demo-login: `alex` / `NORD-2026`
- Admin-login: `sunke` / `1234`

## Git-branches

- `program`: HTML, CSS, JavaScript, logo og deployment-konfiguration.
- `data`: separat branche til `data/nordnote.json`, som oprettes af admin-sync.

Repositoryet skal være **privat**, før data-sync bruges. Ellers kan noter, chats og adgangskoder blive synlige for andre.

## Data og sikkerhed

Noter og chats gemmes automatisk i browserens `localStorage` og kan synkroniseres til den valgte lokale datamappe. GitHub-tokenet gemmes kun i den aktuelle browsersession. Gemini-nøglen ligger som den hemmelige Sites-miljøvariabel `GEMINI_API_KEY`; den sendes aldrig til browseren og skrives aldrig til projektet, localStorage eller GitHub-data.

Hver bruger kan åbne sin profil via avataren nederst til venstre, ændre visningsnavn og personlig adgangskode samt logge ud. Panelerne til notesbøger, sider og AI kan trækkes bredere eller smallere på desktop. I chatvisningen skjules note-paneler og noteværktøjer automatisk.

GitHub-sync er kun tilgængelig for admin og skriver til `data`-branchen. Almindelige brugere kan vælge Privat/Offentlig pr. note, men offentlige noter vises kun til brugere i samme hovedgruppe.

Admin kan slette/arkivere en bruger uden at slette kontoen eller gamle noter. En arkiveret bruger kan fortsat logge ind og læse/redigere eksisterende noter, men kan ikke oprette nye sider, notesbøger eller sektioner. Admin kan genaktivere brugeren og ændre dens gruppemedlemskaber. Hovedgrupper kan omdøbes eller slettes; ved gruppesletning bevares historiske noter og beskeder, mens tilknyttede chats arkiveres.

OneDrive-backup bruger browserens mappevælger til at skrive Word-kompatible `.doc`-filer direkte til en lokalt synkroniseret personlig OneDrive-mappe. Ingen Microsoft-token gemmes. Hvis mappeadgang ikke understøttes, downloades filerne lokalt.

GitHub-sync skriver en enkelt fil til `data/nordnote.json`. Gemini-kald går gennem den hostede Worker på `/api/gemini`, som forsøger den valgte model og reserve-modeller ved midlertidig overbelastning.

## Sites-build

Den hostede udgave pakkes som en Worker med de statiske filer indlejret:

```powershell
node scripts/build-site-worker.mjs
node scripts/validate-site-worker.mjs
```

Build-outputtet ligger i `site-dist/` og versionsstyres ikke.
