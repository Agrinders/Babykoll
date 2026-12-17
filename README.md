# Bäbiskoll

Följ cykeln, försök bli gravid, följ graviditeten vecka för vecka och logga bebisens mat, blöjor och sömn. Allt sparas bara på din enhet: ingen inloggning och ingen server.

- **Android-app:** ladda ner `babiskoll.apk` under [Releases](../../releases/latest) på telefonen och öppna filen. En ny version installeras över den gamla och din data ligger kvar.
- **Webbapp:** `index.html` fungerar på GitHub Pages och offline efter första besöket.

Prognoser är uppskattningar och fungerar inte som preventivmedel. Bäbiskoll ersätter inte vården.

## Utveckling
Källkoden ligger i `src/` (`head.html`, `styles.css`, `body.html` och `src/js/*.js`, ihopslagna i filnamnsordning). Kör `python3 build.py` efter varje ändring och checka in `index.html`, `sw.js` och `version.json`. `npm test` klickar igenom appen.

Android-projektet ligger i `android/`. Vid varje push till `main` bygger GitHub en APK och lägger den under Releases. Den signeras med nyckeln i hemligheterna `KEYSTORE_B64` och `KEYSTORE_PASSWORD`. Nyckeln läggs aldrig i repot.

Typsnitt: Montserrat (SIL Open Font License 1.1).
