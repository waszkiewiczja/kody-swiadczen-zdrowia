# Kody świadczeń zdrowia – OpenClaw

Wtyczka OpenClaw do wyszukiwania kodów świadczeń NFZ i specjalności CeZ po kodzie lub nazwie. Zobacz także [terminy leczenia nfz](https://terminy-leczenia-nfz.pl/). Wyszukiwarke terminów zabiegów i badań na NFZ.

## Funkcje

- Narzędzie agenta: `search_nfz_codes` – wyszukiwanie kodu albo nazwy; opcjonalny parametr `limit` określa maksymalną liczbę wyników (1–100, domyślnie 20).
- Komenda tekstowa: `/kod_nfz <kod lub nazwa>`.
- Wyszukiwanie działa lokalnie, bez połączenia z internetem; wielkość liter i polskie znaki nie mają znaczenia.
- Wyniki oznaczają źródło: kod świadczenia NFZ albo kod specjalności CeZ. Są to odrębne systemy kodowania.

Przykłady:

- `Znajdź nazwę specjalności o kodzie 1100`
- `search_nfz_codes query=kardiolog limit=5`
- `/kod_nfz 1100`
- `/kod_nfz poradnia kardiologiczna`

Kod `1100` oznacza poradnię kardiologiczną w katalogu specjalności CeZ.

## Dane

Dołączony katalog jest statyczną migawką par kodów i nazw świadczeń NFZ z danych GSL NFZ oraz specjalności CeZ używanych w projekcie. Nie jest kompletnym słownikiem wszystkich kodów. Brak wyniku nie oznacza, że kod nie istnieje. Aktualizacja danych wymaga wydania nowej wersji wtyczki.

## Instalacja z lokalnego katalogu

Sklonuj repozytorium i wskaż jego katalog w OpenClaw:

```bash
git clone https://github.com/waszkiewiczja/kody-swiadczen-zdrowia.git
openclaw plugins install ./kody-swiadczen-zdrowia
openclaw gateway restart
```

Kod JavaScript i katalog są dołączone do repozytorium – nie wymagają kompilacji przed instalacją. Wtyczka jest zgodna z API OpenClaw od wersji 2026.4.10.

## Przykładowa konfiguracja OpenClaw

```json5
{
  plugins: {
    enabled: true,
    allow: ["kody-nfz"],
    entries: {
      "kody-nfz": {
        enabled: true,
        config: {}
      }
    }
  }
}
```

Jeśli lista `allow` zawiera już inne wtyczki, zachowaj ich identyfikatory i dodaj `kody-nfz`.

## Rozwój

Do uruchomienia testów lokalnej wyszukiwarki potrzebny jest Node.js:

```bash
node --test
```

Do pracy z API wtyczek OpenClaw można zainstalować zależności poleceniem `npm install`. Sam katalog `catalog.js` jest generowany z danych źródłowych projektu Terminy Leczenia NFZ.