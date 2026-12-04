# ProdCalc – kalkulátor výroby pre Factorio

Fanúšikovská webová aplikácia pre hru [Factorio](https://www.factorio.com/). Zvolíš produkt a požadovanú
rýchlosť výroby (napríklad 60 automatizačných vedeckých balíčkov za minútu) a ProdCalc prejde celý strom
receptov a ukáže:

- koľko strojov treba na každý medzikrok,
- spotrebu surovín za minútu,
- koľko pásov treba na prepravu,
- odhad spotreby elektriny a znečistenia,
- odhad nákladov na výstavbu (stroje a pásy rozpísané na suroviny).

Uložené plány sa dajú **porovnať vedľa seba**, napríklad Montážny stroj 2 bez modulov oproti Montážnemu
stroju 3 s modulmi produktivity.

Živá verzia: https://azreyo.github.io/ProdCalc/

## Technológie

| Oblasť | Použité |
| --- | --- |
| Framework | Vue 3, Composition API, `<script setup lang="ts">` |
| Build | Vite |
| Jazyk | TypeScript |
| Routing | Vue Router, hash history, lazy loading stránok |
| Stav | Pinia (setup stores) + `pinia-plugin-persistedstate` (localStorage) |
| UI | Vuetify 3 + vlastné CSS v štýle herného rozhrania, písmo Titillium Web, ikony položiek z hry |
| Preklady | vue-i18n, slovenčina a angličtina |
| Testy | Vitest |

## Inštalácia a spustenie

Potrebuješ Node.js 20.19 alebo novší (odporúčaný je 22).

```sh
npm install        # závislosti
npm run dev        # vývojový server na http://localhost:5173/ProdCalc/
npm run build      # kontrola typov a produkčný build do dist/
npm run preview    # lokálny náhľad produkčného buildu
npm run test:unit  # unit testy
npm run lint       # oxlint + ESLint
```

## Stránky

| Adresa | Stránka |
| --- | --- |
| `#/` | Domov: rýchly štart, časté ciele, posledné plány |
| `#/calculator` | Kalkulátor: produkt, rýchlosť, nastavenia, prispôsobenie, výsledky |
| `#/catalog` | Katalóg receptov s hľadaním a filtrom kategórie |
| `#/item/:id` | Detail položky: recept, kde sa používa, suroviny |
| `#/plans` | Uložené plány: premenovanie, mazanie, porovnanie dvoch plánov |
| `#/settings` | Nastavenia: predvolený stroj, pec, pás, moduly, téma (tmavá v štýle hry alebo svetlá), jazyk |
| čokoľvek iné | Stránka 404 |

## Štruktúra projektu

```
src/
  main.ts              vstupný bod: Pinia, router, i18n, Vuetify
  App.vue              kostra: navigácia, aktuálna stránka, titulok a jazyk dokumentu
  router/              routy, každá stránka sa načíta až pri otvorení
  types/               dátový model (TypeScript interfaces)
  data/                recepty a položky (JSON), stroje, pásy a moduly
  utils/               čisté funkcie: výpočet, porovnanie plánov, formátovanie
  composables/         useCalculator, useDebounce, useFormat
  stores/              Pinia: recipes, plan, settings
  components/          znovupoužiteľné komponenty
  views/               stránky
  locales/             preklady sk.json a en.json
  plugins/             nastavenie Vuetify a vue-i18n
```

## Ako tečú dáta

1. **Stores sú zdroj pravdy.** `useRecipesStore` drží statické dáta hry, `useSettingsStore` predvoľby
   používateľa a `usePlanStore` rozpracovaný plán a zoznam uložených plánov. Predvoľby a plány sa
   ukladajú do localStorage.
2. **Výsledok sa nikde neukladá.** `usePlanStore.result` je `computed`, ktoré volá čistú funkciu
   `calculatePlan()`. Zmena produktu, rýchlosti alebo nastavenia ho prepočíta sama.
3. **Props dole.** Stránka si vezme dáta zo store a pošle ich komponentom cez props
   (`ProductionTable` dostane `steps`, `SummaryPanel` dostane `result`).
4. **Udalosti hore.** Komponent nič nemení sám, len oznámi, čo používateľ spravil
   (`RecipeCard` → `calculate`, `PlanCard` → `open` / `rename` / `delete`, `ConfirmDialog` → `confirm`).
   Stránka potom zavolá akciu v store.
5. **`v-model` tam, kde komponent upravuje jednu hodnotu.** `ItemSelector`, `SearchBar`,
   `PlanSettingsForm`, `ConfirmDialog`, `PlanNameDialog` a výber plánu v `PlanCard` používajú `defineModel`.

## Výpočet

Funkcia `calculatePlan()` v `src/utils/calculator.ts`:

```
výstup receptu za minútu = (množstvo z receptu ÷ čas receptu) × 60
počet strojov            = (požadované množstvo za minútu ÷ výstup receptu za minútu) ÷ rýchlosť stroja
```

- Strom receptov sa prechádza rekurzívne až po suroviny (ruda, uhlie, kameň, voda, ropa).
- Rovnaký medziprodukt z viacerých vetiev sa sčíta do jedného kroku.
- Moduly menia rýchlosť, spotrebu energie, znečistenie a produktivitu stroja.
- Pec sa dá zvoliť: kamenná (rýchlosť 1) a oceľová (rýchlosť 2) spaľujú uhlie, elektrická (rýchlosť 2)
  berie elektrinu a moduly. Každá má iné znečistenie. Palivo sa pripočíta k surovinám.
- Cyklus v receptoch sa zastaví: položka, ktorá sa práve rozpisuje, sa pri druhom stretnutí počíta
  ako surovina a plán na to upozorní.

### Prispôsobenie kalkulátora

- **Dovážané položky.** Ikonou dovozu v tabuľke označíš medziprodukt, ktorý linka nevyrába a dostáva
  hotový. Strom receptov sa pri ňom zastaví a položka sa ukáže medzi vstupmi. Ukladá sa s plánom.
- **Stĺpce tabuľky.** Príkon, znečistenie a pásy sa dajú skryť; voľba sa pamätá.
- **Stroje pre plán.** Montážny stroj, pec, pás a moduly sa dajú zmeniť len pre aktuálny plán,
  bez zmeny predvolených nastavení.

### Zjednodušenia

- Kalkulátor používa pre každú položku jeden hlavný recept; ostatné recepty ukazuje detail položky.
  Vedľajšie produkty (rafinácia ropy, spracovanie uránu, recyklácia šrotu) sa nepočítajú.
- Pece na palivo spaľujú uhlie (4 MJ na kus).
- Moduly sú úrovne 3 a zapĺňajú všetky sloty stroja; produktivita sa uplatní len na recepty, kde ju hra povoľuje.
- Recepty s tekutinou sa pri montážnom stroji 1 počítajú s montážnym strojom 2, lebo stroj 1 nemá prípojky
  na potrubie.
- Štart rakety so satelitom je v klasickej hre zapísaný ako recept: 100 dielov rakety + satelit = 1000
  vesmírnych vedeckých balíčkov.
- Biokomora a zajaté hniezdo sa živia živinami; kalkulátor im nepočíta elektrinu ani palivo.
- Náklady na výstavbu rátajú celé stroje a 20 dielikov pásu na každý potrebný pás.

## Prístupnosť

Cieľom je WCAG 2.0 AA: kontrast textu aspoň 4,5:1 v oboch témach, ovládanie klávesnicou, viditeľný
focus, odkaz „Preskočiť na obsah", titulok a jazyk dokumentu podľa stránky a zvoleného jazyka,
popisy pri poliach a chybách a žiadna informácia len farbou.

## Nasadenie na GitHub Pages

Nasadenie robí workflow `.github/workflows/deploy.yml` pri každom pushi do vetvy `main`.

1. V repozitári otvor **Settings → Pages** a v časti **Build and deployment** nastav **Source** na
   **GitHub Actions**. Stačí to spraviť raz.
2. Pushni do `main`. Workflow skontroluje typy, spustí testy, zostaví aplikáciu a nasadí priečinok `dist`.
3. Aplikácia beží na `https://<používateľ>.github.io/ProdCalc/`.

Dve veci, vďaka ktorým to na Pages funguje:

- `base: '/ProdCalc/'` vo `vite.config.ts`. Pri inom názve repozitára ho treba zmeniť.
- `createWebHashHistory()` v routeri. Adresy majú tvar `#/calculator`, takže obnovenie stránky nekončí chybou 404.

## Zdroj dát a licencia

Recepty, názvy položiek a hodnoty strojov pochádzajú z dát hry Factorio 2.1 (výpis `factorio --dump-data`).
Aplikácia má dve sady dát, medzi ktorými sa prepína v navigácii alebo v nastaveniach:

- **Klasická** – základná hra: 196 položiek, 190 receptov (`src/data/base/`)
- **Space Age** – hra s rozšírením Space Age, ktoré recepty mení a pridáva: 294 položiek, 313 receptov
  (`src/data/space-age/`)

V dátach nie sú recepty na plnenie sudov a recyklácia (okrem recyklácie šrotu). Kvalita a kazenie sa
nepočítajú. Ikony položiek v `public/icons/` sú herné ikony z inštalácie hry, ikona v `public/ui/` je
z [oficiálnej Factorio wiki](https://wiki.factorio.com/).

ProdCalc je neoficiálny, nekomerčný fanúšikovský projekt. Nie je spojený so spoločnosťou Wube Software ani
ňou podporovaný. Factorio, jeho ikony a grafika sú ochranné známky a autorské diela spoločnosti Wube Software.

Kód je pod licenciou uvedenou v súbore [LICENSE](LICENSE). **Táto licencia sa nevzťahuje na herné ikony**,
ich práva patria spoločnosti Wube Software (pozri `public/icons/NOTICE.md`).
