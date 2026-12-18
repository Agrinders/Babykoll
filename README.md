# Bäbiskoll

Följ cykeln, försök bli gravid, följ graviditeten vecka för vecka och logga bebisens mat, blöjor och sömn. Allt sparas bara på din enhet: ingen inloggning och ingen server.

- **Android-app:** ladda ner `babiskoll.apk` under [Releases](https://github.com/Agrinders/Babykoll/releases/latest) på telefonen och öppna filen. Appen hämtar själv den senaste versionen härifrån när den startar, så en push uppdaterar appen. Utan uppkoppling används den senast hämtade versionen.
- **Webbapp:** `index.html` fungerar på GitHub Pages och offline efter första besöket.

Prognoser är uppskattningar och fungerar inte som preventivmedel. Bäbiskoll ersätter inte vården.

## Utveckling
Källkoden ligger i `src/` (`head.html`, `styles.css`, `body.html` och `src/js/*.js`, ihopslagna i filnamnsordning). Kör `python3 build.py` efter varje ändring och checka in `index.html`, `sw.js` och `version.json`. `npm test` klickar igenom appen.

Android-projektet ligger i `android/`. När något i `android/` ändras bygger GitHub en ny APK och lägger den under Releases (eller kör arbetsflödet "Build the Android app" för hand). Den signeras med nyckeln i hemligheterna `KEYSTORE_B64` och `KEYSTORE_PASSWORD`. Nyckeln läggs aldrig i repot.

Typsnitt: Montserrat (SIL Open Font License 1.1).
