# Znam... možda!? – dokumentacija kviza

Web-kviz s pitanjima s višestrukim izborom (A/B/C/D). Pitanja se čuvaju u MySQL/MariaDB bazi, a PHP ih poslužuje kao JSON. Cijelo sučelje i logika kviza napisani su u običnom HTML-u, CSS-u i JavaScriptu (bez frameworka).

## Sadržaj

1. [Pregled](#1-pregled)
2. [Struktura projekta](#2-struktura-projekta)
3. [Pokretanje](#3-pokretanje)
4. [Baza podataka](#4-baza-podataka)
5. [Backend (PHP)](#5-backend-php)
6. [Frontend – tijek kviza](#6-frontend--tijek-kviza)
7. [Način rada: kategorija i Opće znanje](#7-način-rada-kategorija-i-opće-znanje)
8. [Ostale funkcije (početna, 3D logo, glazba)](#8-ostale-funkcije)
9. [Kako dodati sadržaj](#9-kako-dodati-sadržaj)
10. [Poznata ograničenja i napomene](#10-poznata-ograničenja-i-napomene)

---

## 1. Pregled

Postoje dva načina igranja:

| | Kviz po kategoriji | Kviz općeg znanja |
|---|---|---|
| Stranica | `matematika.html`, `povijest.html`, ... (11 kategorija) | `opce-znanje.html` |
| Odabir težine | Da (Easy / Medium / Hard) | Ne (sve težine i kategorije) |
| Broj pitanja | do 10 | do 100 u nizu, igra traje do pobjede ili poraza |
| Bodovanje | 1 bod po točnom odgovoru | 100 bodova po točnom odgovoru |
| Završetak | nakon zadnjeg pitanja | 25 točnih (pobjeda), 3 pogreške (poraz) ili kraj pitanja |
| Vrijeme | 60 s po pitanju | 60 s po pitanju |

Kategorije: tehnologija, znanost, geografija, povijest, matematika, biologija, kemija, filmska-industrija, sport, informatika, videoigre.

## 2. Struktura projekta

Aplikacija se nalazi u mapi `quiz/Znam mozda original/`.

```
Znam mozda original/
├── index.html              početna stranica (hero + popis kategorija)
├── <kategorija>.html       11 stranica kviza, po jedna za svaku kategoriju
├── opce-znanje.html        kviz općeg znanja (data-mode="general")
├── style.css               stil za sve stranice
├── js/
│   ├── quiz.js             logika kviza (zajednička za sve kviz-stranice)
│   ├── home.js             animacija gumba ZAPOČNI na početnoj
│   ├── logo3d.js           rotirajući 3D upitnik
│   └── music.js            glazbeni izbornik
├── glazba/popis.js         popis pjesama (MP3 datoteke idu u ovu mapu)
├── php/
│   ├── questions.php       vraća nasumična pitanja kao JSON
│   └── save_attempt.php    sprema rezultat odigranog kviza
├── config/
│   ├── db.example.php      predložak postavki baze
│   └── db.php              stvarne postavke (nije u Gitu, vidi .gitignore)
├── sql/schema.sql          baza, tablice i testni podaci
├── pitanja/matematika_easy.sql   50 pitanja za Matematiku / Easy
└── *.png                   logo i slike za 3D upitnik
```

Ostalo u repozitoriju: `Znamozda/` (bilješke tima, dnevnik rada u `Datumi/`) i `.docx` datoteke s temama, pitanjima i obavezama članova tima. To nije dio aplikacije.

## 3. Pokretanje

Potrebno: PHP i MySQL/MariaDB (npr. XAMPP ili MAMP).

1. Mapu projekta stavi u `htdocs` (npr. `htdocs/znam-mozda/`) i pokreni **Apache** i **MySQL**.
2. U phpMyAdminu (`http://localhost/phpmyadmin`) na kartici *Uvoz* uvezi redom:
   1. `sql/schema.sql`
   2. `pitanja/matematika_easy.sql`
3. Kopiraj `config/db.example.php` u `config/db.php` i po potrebi promijeni korisnika/lozinku (zadano: `root`, prazna lozinka, baza `znam_mozda`).
4. Otvori `http://localhost/znam-mozda/`.

Stranicu **uvijek otvaraj preko poslužitelja** (`http://localhost/...`), ne dvoklikom na HTML datoteku, jer se inače PHP ne izvršava i pitanja se ne učitavaju.

Bez XAMPP-a: u mapi projekta pokreni `php -S localhost:8000` i otvori `http://localhost:8000/`.

> **Pažnja:** `schema.sql` na početku radi `DROP TABLE IF EXISTS questions`, pa ponovni uvoz briše sva pitanja. Nakon njega treba ponovno uvesti datoteke s pitanjima. Tablica `quiz_attempts` se ne briše.

## 4. Baza podataka

Baza: `znam_mozda` (`utf8mb4`, `utf8mb4_unicode_ci`).

### Tablica `questions`

| Stupac | Tip | Opis |
|---|---|---|
| `id` | INT, AUTO_INCREMENT, PK | Identifikator pitanja |
| `category` | VARCHAR(50) | Slug kategorije (npr. `matematika`, `filmska-industrija`) |
| `difficulty` | VARCHAR(20) | `easy`, `medium` ili `hard` |
| `question_text` | VARCHAR(500) | Tekst pitanja |
| `image_url` | VARCHAR(255) | Putanja do slike uz pitanje (prazno ako je nema) |
| `correct_answer` | VARCHAR(255) | Točan odgovor |
| `wrong_1`, `wrong_2`, `wrong_3` | VARCHAR(255) | Tri netočna odgovora |

Indeks `idx_cat_diff (category, difficulty)` ubrzava dohvat po kategoriji i težini.

Točan odgovor je u bazi uvijek u posebnom stupcu. Raspored A/B/C/D određuje PHP prilikom svakog dohvata.

### Tablica `quiz_attempts`

| Stupac | Tip | Opis |
|---|---|---|
| `id` | INT, AUTO_INCREMENT, PK | |
| `category` | VARCHAR(50) | Kategorija (za opće znanje: `opce-znanje`) |
| `difficulty` | VARCHAR(20) | `easy`, `medium`, `hard` ili `mixed` (opće znanje) |
| `score` | INT | Osvojeni rezultat |
| `total_questions` | INT | Najveći mogući rezultat (vidi [odjeljak 7](#7-način-rada-kategorija-i-opće-znanje)) |
| `played_at` | TIMESTAMP | Vrijeme igre (automatski) |

## 5. Backend (PHP)

Oba skripta vraćaju JSON (`Content-Type: application/json; charset=utf-8`) i imaju isključen prikaz grešaka (`display_errors=0`), a greške se pišu u log.

### `php/questions.php` (GET)

Parametri:

| Parametar | Značenje |
|---|---|
| `category` | slug kategorije, samo `a-z`, `0-9` i `-` (do 50 znakova) |
| `difficulty` | `easy`, `medium` ili `hard` |
| `mode=general` | umjesto gornja dva: pitanja iz svih kategorija i težina |

Postupak:

1. Provjeri postoji li `config/db.php`; ako ne, vrati grešku 500.
2. Validira ulaz (osim u `general` modu). Neispravan unos vraća 400.
3. Dohvaća pitanja iz baze preko pripremljenog upita (zaštita od SQL injectiona):
   - kategorija: `WHERE category = ? AND difficulty = ? ORDER BY RAND() LIMIT 10`
   - opće znanje: `ORDER BY RAND() LIMIT 100`
4. Za svako pitanje složi četiri odgovora (jedan točan, tri netočna), **nasumično ih promiješa** (`shuffle`) i zapamti položaj točnog.
5. Vraća polje objekata:

```json
[
  {
    "id": 12,
    "question": "Koliko je 12 · 11?",
    "image": "",
    "answers": ["122", "132", "144", "121"],
    "correct": 1
  }
]
```

`correct` je indeks (0–3) točnog odgovora u polju `answers`. Zaglavlja `Cache-Control: no-store` osiguravaju da preglednik svaki put dobije nova pitanja.

### `php/save_attempt.php` (POST)

Tijelo zahtjeva je JSON:

```json
{ "category": "matematika", "difficulty": "easy", "score": 8, "total": 10 }
```

Skripta prihvaća samo POST (inače 405) i provjerava:

- `category` odgovara obrascu `^[a-z0-9-]{1,50}$`
- `difficulty` je jedno od `easy`, `medium`, `hard`, `mixed`
- `score` i `total` su cijeli brojevi, `1 ≤ total ≤ 2500` i `0 ≤ score ≤ total`

Ako je sve u redu, upisuje redak u `quiz_attempts` i vraća `{"ok": true}`.

### `config/db.php`

Stvara PDO vezu (`mysql`, `utf8mb4`) s načinom greške `ERRMODE_EXCEPTION` i zadanim dohvatom kao asocijativno polje. Datoteka je u `.gitignore`, pa je svatko mora napraviti iz `db.example.php`.

## 6. Frontend – tijek kviza

Sve kviz-stranice dijele isti `js/quiz.js`. Stranice se razlikuju samo po atributu na `<body>`:

- kategorija: `<body data-category="matematika">`
- opće znanje: `<body data-mode="general">`

Svaka stranica ima četiri „ekrana” (`<section>`), a prikazuje se samo jedan (ostali imaju `hidden`):

| Ekran | ID | Sadržaj |
|---|---|---|
| Početni | `start-screen` | pozdrav i gumb ZAPOČNI |
| Odabir težine | `level-screen` | gumbi Easy / Medium / Hard (samo kategorije) |
| Pitanje | `quiz-screen` | napredak, mjerač vremena, pitanje, slika, odgovori A–D |
| Rezultat | `result-screen` | rezultat i povratak na početnu |

```mermaid
flowchart LR
    A[Početni ekran] -->|kategorija| B[Odabir težine]
    A -->|opće znanje| C
    B --> C[Dohvat pitanja<br/>questions.php]
    C --> D[Pitanje]
    D -->|odgovor ili istek vremena| E[Povratna informacija]
    E -->|Dalje| D
    E -->|zadnje pitanje| F[Rezultat]
    F --> G[save_attempt.php]
```

### Korak po korak

1. **Start.** Klik na ZAPOČNI: u kategoriji otvara odabir težine, u općem znanju odmah poziva `begin()`.
2. **`begin()`** šalje `fetch` na `php/questions.php` (uz `&_=<vrijeme>` i `cache: "no-store"` protiv keširanja). Provjerava da je odgovor ispravan JSON i da svako pitanje ima točno 4 odgovora i valjani `correct`. Ako je polje prazno, javlja *„Za ovaj odabir još nema pitanja u bazi.”* Ako dohvat ne uspije, javlja da stranicu treba otvoriti preko PHP poslužitelja. Zaštita `loading` sprječava dvostruko pokretanje.
3. **`showQuestion()`** upisuje tekst pitanja i četiri odgovora u gumbe, po potrebi prikaže sliku (`image`), sakrije povratnu informaciju i pokrene mjerač.
4. **Mjerač.** `TIME_LIMIT = 60` sekundi po pitanju. Traka i tekst „Preostalo vrijeme” osvježavaju se svake sekunde, a ispod 10 s traka dobiva klasu `low` (upozorenje). Kad dođe do 0, pitanje se računa kao netočno (`resolveAnswer(-1, true)`).
5. **`resolveAnswer(chosen, timedOut)`** zaključava pitanje (`locked`), zaustavlja mjerač, označava točan odgovor zeleno (`correct`), a pogrešno odabrani crveno (`wrong`). Prikazuje „Točno!” ili „Netočno! Točan odgovor je: …” (odnosno „Vrijeme je isteklo! …”). Zatim određuje je li to kraj kviza i mijenja tekst gumba u **Dalje** ili **Rezultat**.
6. **`showResult()`** prikazuje rezultat i poziva `saveAttempt()`, koji šalje POST na `php/save_attempt.php`. Zastavica `attemptSaved` osigurava da se rezultat spremi samo jednom. Greška pri spremanju se tiho ignorira (igrač je ne vidi).

### Konstante na vrhu `quiz.js`

| Konstanta | Vrijednost | Značenje |
|---|---|---|
| `TIME_LIMIT` | 60 | sekundi po pitanju |
| `MAX_LIVES` | 3 | životi (opće znanje) |
| `WIN_TARGET` | 25 | točnih odgovora za pobjedu (opće znanje) |
| `POINTS` | 100 | bodova po točnom odgovoru (opće znanje) |

## 7. Način rada: kategorija i Opće znanje

**Kategorija.** Kviz traje koliko je pitanja dohvaćeno (najviše 10). Zaglavlje pokazuje „Pitanje X / Y (težina)”. Svaki točan odgovor daje 1 bod. Na kraju se prikazuje rezultat oblika `score / broj pitanja`, a u bazu se sprema `score` i `total = broj pitanja`.

**Opće znanje.** Zaglavlje pokazuje živote (❤️/🖤), bodove i broj točnih (npr. „Točno: 7/25”). Svaki točan odgovor donosi 100 bodova, svaki netočan (ili istek vremena) oduzima jedan život. Kviz završava kad:

- igrač skupi 25 točnih odgovora (**pobjeda**, naslov „Pobijedio/la si! 🏆”),
- ostane bez života (**poraz**, „Izgubio/la si!”),
- ili ponestane pitanja (od 100 dohvaćenih), „Kviz je završen!”.

U bazu se sprema `category = "opce-znanje"`, `difficulty = "mixed"`, `score` = osvojeni bodovi i `total = WIN_TARGET × POINTS = 2500` (najveći mogući rezultat).

## 8. Ostale funkcije

### Početna stranica (`index.html`)

- Hero dio s rotirajućim 3D upitnikom, uputom „Povuci upitnik da ga zavrtiš” i gumbom **ZAPOČNI**.
- Mreža kartica kategorija; svaka vodi na svoju stranicu. Široka kartica na dnu vodi na kviz općeg znanja.
- `js/home.js`: klik na ZAPOČNI pokreće animaciju „padanja” elemenata (klasa `falling` na `.hero`), nakon 650 ms glatko skroluje do kategorija, a nakon 1,9 s vraća hero u početno stanje. Ako korisnik ima uključeno `prefers-reduced-motion`, animacije nema, samo se odmah skroluje.

### 3D logo (`js/logo3d.js`)

Zlatni upitnik je složen od CSS 3D elemenata: prednja i stražnja strana (`mark-front.png`) te bočne stijenke izgrađene iz polja točaka `OUTLINE` (obris upitnika). Upitnik se sam polako vrti, a povlačenjem mišem ili prstom ga korisnik zavrti; nakon puštanja inercija se smiruje u polaganu vrtnju. Pri promjeni veličine prozora model se ponovno gradi.

### Glazbeni izbornik (`js/music.js`)

- Ikona note gore desno na svim stranicama otvara izbornik: play/pauza, prethodna/sljedeća, nasumični redoslijed, glasnoća i popis pjesama.
- Stanje (pjesma, pozicija, glasnoća, pauza, shuffle) sprema se u `localStorage` pod ključem `znamMozda.glazba`, pa glazba nastavlja gdje je stala i na drugoj stranici.
- Preglednici blokiraju automatsku reprodukciju, pa se glazba pokreće tek nakon prve interakcije (klik, dodir, tipka).
- Ako se datoteka ne može učitati, preskače se na sljedeću.
- Dok je popis prazan, izbornik piše „Pjesme stižu uskoro.” Popis se uređuje u `glazba/popis.js`.

## 9. Kako dodati sadržaj

### Nova pitanja

Uvezi SQL oblika:

```sql
INSERT INTO questions
  (category, difficulty, question_text, image_url, correct_answer, wrong_1, wrong_2, wrong_3)
VALUES
  ('matematika', 'medium', 'Koliko je 15 · 15?', '', '225', '215', '235', '125');
```

- `category` mora biti točno isti slug kao u `data-category` na stranici.
- `difficulty` mora biti `easy`, `medium` ili `hard`.
- Za svaku kombinaciju kategorije i težine preporučljivo je imati **više od 10 pitanja**, jer se svaki put nasumično bira 10.
- Primjer sigurne datoteke za ponovni uvoz je `pitanja/matematika_easy.sql` (prvo briše stara pitanja te kategorije i težine, pa ih ponovno upisuje).

### Pitanje sa slikom

Slika se stavi u mapu projekta, a njezina putanja upiše u `image_url` (npr. `slike/mapa.png`). Prazan `image_url` znači da slike nema.

### Nova kategorija

1. Kopiraj postojeću stranicu (npr. `matematika.html`) u `nova.html`.
2. Promijeni `data-category="nova"`, naslov (`<title>`, `<h1>`) i opis.
3. Na `index.html` dodaj karticu s poveznicom na `nova.html`.
4. Dodaj pitanja u bazu s `category = 'nova'`.

### Glazba

MP3 datoteke stavi u `glazba/`, a u `glazba/popis.js` dodaj redak:

```js
{ naslov: "Naziv u izborniku", datoteka: "glazba/ime-datoteke.mp3" },
```

## 10. Poznata ograničenja i napomene

Stvari koje su uočene pregledom koda i vrijedi imati na umu:

- **Pitanja:** u repozitoriju je pun skup samo za **Matematiku / Easy** (50 pitanja). `schema.sql` dodaje po jedno testno pitanje za ostale kategorije; ostale kombinacije kategorije i težine dok se ne uvezu pitanja prikazuju poruku „Za ovaj odabir još nema pitanja u bazi.” Datoteka `sva_sql_pitanja_1_1200_bez_image_url.docx` sadrži 1200 pitanja koja tim treba provjeriti i uvesti.
- **Provjera odgovora na klijentu:** `questions.php` šalje indeks točnog odgovora (`correct`) u pregledniku, pa ga tko god pogleda mrežni promet može vidjeti. Za školski projekt je to prihvatljivo, ali za natjecateljski kviz bi provjera trebala ići na poslužitelj.
- **Životi u kategorijama:** `quiz.js` smanjuje `lives` i u običnim kvizovima, ali ih tamo ne prikazuje niti oni utječu na kraj kviza (relevantni su samo u općem znanju).
- **Tekst rezultata:** na stranicama kategorija piše „Osvojio/la si X bodova”, a ispisuje se `X / 10`.
- **Poruka o grešci:** `questions.php` u poruci o grešci baze spominje `database/schema.sql`, a datoteka je zapravo u `sql/schema.sql`.
- **`ORDER BY RAND()`** je u redu za nekoliko tisuća pitanja, ali postaje sporo na vrlo velikim tablicama.
- **Spremanje rezultata** nema korisničkih računa: `quiz_attempts` bilježi samo kategoriju, težinu i rezultat, bez imena igrača. Rezultati se u aplikaciji nigdje ne prikazuju (npr. nema ljestvice).
- **Ideja iz dnevnika rada:** nakon točnog ili krivog odgovora odigrati minigru za dodatne bodove ili spašavanje bodova (još nije implementirano).
