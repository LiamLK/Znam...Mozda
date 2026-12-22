# Znam... možda!? – dokumentacija i vodič za tim

Dobrodošli! Ovaj dokument objašnjava što je projekt, kako ga pokrenuti, kako radi i kako nastaviti raditi na njemu. Čitajte redom: nakon prva tri poglavlja imat ćete kviz pokrenut na svom računalu.

## Sadržaj

1. [O projektu](#1-o-projektu)
2. [Pokretanje na svom računalu](#2-pokretanje-na-svom-računalu)
3. [Gdje se što nalazi](#3-gdje-se-što-nalazi)
4. [Kako aplikacija radi](#4-kako-aplikacija-radi)
5. [Pravila igre](#5-pravila-igre)
6. [Baza podataka](#6-baza-podataka)
7. [Backend (PHP)](#7-backend-php)
8. [Frontend](#8-frontend)
9. [Česti zadaci](#9-česti-zadaci)
10. [Na što paziti](#10-na-što-paziti)
11. [Trenutno stanje i sljedeći koraci](#11-trenutno-stanje-i-sljedeći-koraci)
12. [Provjera prije predaje izmjena](#12-provjera-prije-predaje-izmjena)
13. [Što još treba dogovoriti](#13-što-još-treba-dogovoriti)

---

## 1. O projektu

**Znam... možda!?** je web-kviz s pitanjima s četiri ponuđena odgovora (A/B/C/D).

| Sloj | Tehnologija |
|---|---|
| Sučelje i logika kviza | HTML, CSS, JavaScript (bez frameworka) |
| Poslužitelj | PHP, vraća JSON |
| Baza | MySQL |

Kviz ima dva načina igranja:

- **Kviz po kategoriji**: igrač bira kategoriju i težinu, dobiva do 10 pitanja.
- **Kviz općeg znanja**: pitanja iz svih kategorija i težina, igra se do pobjede ili poraza.

Kategorija ima 11: `tehnologija`, `znanost`, `geografija`, `povijest`, `matematika`, `biologija`, `kemija`, `filmska-industrija`, `sport`, `informatika`, `videoigre`.

## 2. Pokretanje na svom računalu

**Potrebno:** PHP i MySQL (najjednostavnije XAMPP).

Aplikacija se u projektu nalazi u mapi `quiz/Znam mozda original/`.

1. Sadržaj te mape kopirajte u `htdocs/znam-mozda/`.
2. U XAMPP-u pokrenite **Apache** i **MySQL**.
3. Otvorite `http://localhost/phpmyadmin` i na kartici *Uvoz* uvezite **ovim redom**:
   1. `sql/schema.sql`
   2. `pitanja/matematika_easy.sql`
4. Kopirajte `config/db.example.php` u `config/db.php`. Zadane postavke su korisnik `root`, prazna lozinka i baza `znam_mozda`; promijenite ih ako se vaše razlikuju.
5. Otvorite `http://localhost/znam-mozda/`.

**Provjera da sve radi:** odaberite Matematika → Easy. Trebate dobiti 10 pitanja.

Bez Apachea možete u mapi projekta pokrenuti `php -S localhost:8000` i otvoriti `http://localhost:8000/`. MySQL i dalje mora biti pokrenut.

> **Važno:** stranicu uvijek otvarajte preko `http://localhost...`, nikada dvoklikom na HTML datoteku. Inače se PHP ne izvršava i pitanja se ne učitavaju.

### Ako nešto ne radi

| Simptom | Što provjeriti |
|---|---|
| Poruka da stranicu treba otvoriti preko PHP poslužitelja | Adresa mora počinjati s `http://`; Apache (ili `php -S`) mora raditi |
| Greška 500 | Postoji li `config/db.php`, radi li MySQL, jesu li podaci za prijavu točni |
| „Za ovaj odabir još nema pitanja u bazi.” | Za tu kategoriju i težinu pitanja još nisu uvezena |
| Nema glazbe | Glazba kreće tek nakon prvog klika, dodira ili tipke; popis u `glazba/popis.js` možda je prazan |

PHP ne prikazuje greške na ekranu (`display_errors=0`), nego ih piše u **log**. Kod problema prvo pogledajte log i karticu *Network* u alatima preglednika.

## 3. Gdje se što nalazi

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
│   └── db.php              vaše postavke (nije u Gitu)
├── sql/schema.sql          baza, tablice i testni podaci
├── pitanja/matematika_easy.sql   50 pitanja za Matematiku / Easy
└── *.png                   logo i slike za 3D upitnik
```

### Želim promijeniti...

| Što | Datoteka |
|---|---|
| Pravila igre (vrijeme, životi, bodovi) | `js/quiz.js` (prvo pročitajte [poglavlje 10](#10-na-što-paziti)) |
| Izgled | `style.css` |
| Koja se pitanja i koliko njih dohvaća | `php/questions.php` |
| Spremanje rezultata | `php/save_attempt.php` |
| Kartice kategorija na početnoj | `index.html` |
| Animaciju na početnoj | `js/home.js` |
| 3D upitnik | `js/logo3d.js` |
| Glazbu | `glazba/popis.js`, `js/music.js` |

## 4. Kako aplikacija radi

```
Preglednik (quiz.js)                 PHP                          MySQL
        │                             │                             │
        │── GET questions.php ───────>│── pripremljeni SELECT ─────>│  questions
        │<── JSON s pitanjima ────────│<── nasumični redci ─────────│
        │                             │                             │
        │   igrač odgovara; provjera je u pregledniku               │
        │                             │                             │
        │── POST save_attempt.php ───>│── INSERT ──────────────────>│  quiz_attempts
        │<── {"ok": true} ────────────│                             │
```

Sve kviz-stranice koriste isti `js/quiz.js`. Razlikuju se po atributu na `<body>`:

- kategorija: `<body data-category="matematika">`
- opće znanje: `<body data-mode="general">`

Zato promjena u `quiz.js` utječe na **svih 12 kviz-stranica**.

## 5. Pravila igre

| | Po kategoriji | Opće znanje |
|---|---|---|
| Stranica | `matematika.html`, `povijest.html`, ... (11) | `opce-znanje.html` |
| Odabir težine | Easy / Medium / Hard | nema (sve težine i kategorije) |
| Broj pitanja | do 10 | do 100 dohvaćenih |
| Vrijeme | 60 s po pitanju | 60 s po pitanju |
| Bodovi za točan odgovor | 1 | 100 |
| Životi | ne utječu na igru | 3 |
| Kraj | nakon zadnjeg pitanja | 25 točnih (pobjeda), 3 pogreške (poraz) ili kraj pitanja |

Istek vremena računa se kao netočan odgovor.

### Kviz po kategoriji

- Traje onoliko koliko je pitanja dohvaćeno (najviše 10).
- Zaglavlje pokazuje „Pitanje X / Y (težina)”.
- Na kraju se prikazuje `score / broj pitanja`, a u bazu se sprema `score` i `total = broj pitanja`.

### Opće znanje

- Zaglavlje pokazuje živote, bodove i broj točnih (npr. „Točno: 7/25”).
- Svaki netočan odgovor ili istek vremena oduzima jedan život.
- Naslov na kraju: „Pobijedio/la si!” (25 točnih), „Izgubio/la si!” (bez života) ili „Kviz je završen!” (ponestalo je od 100 dohvaćenih pitanja).
- U bazu se sprema `category = "opce-znanje"`, `difficulty = "mixed"`, `score` = osvojeni bodovi i `total = WIN_TARGET × POINTS = 2500`.

## 6. Baza podataka

Baza: `znam_mozda` (`utf8mb4`, `utf8mb4_unicode_ci`).

### Tablica `questions`

| Stupac | Tip | Opis |
|---|---|---|
| `id` | INT, AUTO_INCREMENT, PK | identifikator |
| `category` | VARCHAR(50) | slug kategorije |
| `difficulty` | VARCHAR(20) | `easy`, `medium` ili `hard` |
| `question_text` | VARCHAR(500) | tekst pitanja |
| `image_url` | VARCHAR(255) | putanja do slike, prazno ako je nema |
| `correct_answer` | VARCHAR(255) | točan odgovor |
| `wrong_1`, `wrong_2`, `wrong_3` | VARCHAR(255) | tri netočna odgovora |

Indeks `idx_cat_diff (category, difficulty)` ubrzava dohvat. Točan odgovor uvijek je u svom stupcu, a raspored A/B/C/D nasumično određuje PHP pri svakom dohvatu.

### Tablica `quiz_attempts`

| Stupac | Tip | Opis |
|---|---|---|
| `id` | INT, AUTO_INCREMENT, PK | identifikator |
| `category` | VARCHAR(50) | kategorija, za opće znanje `opce-znanje` |
| `difficulty` | VARCHAR(20) | `easy`, `medium`, `hard` ili `mixed` |
| `score` | INT | osvojeni rezultat |
| `total_questions` | INT | najveći mogući rezultat (kod općeg znanja 2500, iako naziv govori o broju pitanja) |
| `played_at` | TIMESTAMP | vrijeme igre, automatski |

## 7. Backend (PHP)

Obje skripte vraćaju JSON (`Content-Type: application/json; charset=utf-8`). Prikaz grešaka je isključen (`display_errors=0`), a greške se pišu u log.

### `php/questions.php` (GET)

| Parametar | Značenje |
|---|---|
| `category` | slug: `a-z`, `0-9`, `-`, do 50 znakova |
| `difficulty` | `easy`, `medium` ili `hard` |
| `mode=general` | umjesto gornja dva parametra |

Skripta redom:

1. provjerava postoji li `config/db.php` (ako ne, greška 500)
2. provjerava ulaz (neispravan unos daje grešku 400)
3. pripremljenim upitom dohvaća pitanja (zaštita od SQL injectiona):
   - kategorija: `WHERE category = ? AND difficulty = ? ORDER BY RAND() LIMIT 10`
   - opće znanje: `ORDER BY RAND() LIMIT 100`
4. miješa odgovore i bilježi položaj točnog

Primjer odgovora (`correct` je indeks od 0 do 3):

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

Zaglavlje `Cache-Control: no-store` osigurava da preglednik svaki put dobije nova pitanja.

### `php/save_attempt.php` (POST)

```json
{ "category": "matematika", "difficulty": "easy", "score": 8, "total": 10 }
```

Prihvaća samo POST (inače 405) i provjerava:

- `category` odgovara obrascu `^[a-z0-9-]{1,50}$`
- `difficulty` je `easy`, `medium`, `hard` ili `mixed`
- `score` i `total` su cijeli brojevi, `1 ≤ total ≤ 2500`, `0 ≤ score ≤ total`

Ako je sve u redu, upisuje redak u `quiz_attempts` i vraća `{"ok": true}`.

### `config/db.php`

Stvara PDO vezu (`mysql`, `utf8mb4`) s `ERRMODE_EXCEPTION` i asocijativnim dohvatom. Datoteka je u `.gitignore`, pa svatko radi svoju i **ne šalje je u Git**.

## 8. Frontend

### Ekrani kviza

Svaka kviz-stranica ima četiri `<section>` ekrana, a vidljiv je samo jedan (ostali imaju `hidden`):

| ID | Sadržaj |
|---|---|
| `start-screen` | pozdrav i gumb ZAPOČNI |
| `level-screen` | odabir težine (samo kategorije) |
| `quiz-screen` | napredak, mjerač vremena, pitanje, slika, odgovori |
| `result-screen` | rezultat i povratak na početnu |

### Tijek kviza korak po korak (`quiz.js`)

1. **Start.** Klik na ZAPOČNI u kategoriji otvara odabir težine, a u općem znanju odmah poziva `begin()`.
2. **`begin()`** šalje `fetch` na `php/questions.php` (uz `&_=<vrijeme>` i `cache: "no-store"` protiv keširanja). Provjerava da je odgovor ispravan JSON i da svako pitanje ima točno 4 odgovora i valjan `correct`. Za prazno polje javlja „Za ovaj odabir još nema pitanja u bazi.”, a ako dohvat ne uspije, da stranicu treba otvoriti preko PHP poslužitelja. Zaštita `loading` sprječava dvostruko pokretanje.
3. **`showQuestion()`** upisuje pitanje i odgovore, po potrebi prikaže sliku (`image`), sakrije povratnu informaciju i pokrene mjerač.
4. **Mjerač.** Traka i tekst „Preostalo vrijeme” osvježavaju se svake sekunde. Ispod 10 s traka dobiva klasu `low`, a na 0 se poziva `resolveAnswer(-1, true)`.
5. **`resolveAnswer(chosen, timedOut)`** zaključava pitanje (`locked`), zaustavlja mjerač, točan odgovor označi zeleno (`correct`), a pogrešno odabrani crveno (`wrong`). Prikazuje „Točno!”, „Netočno! Točan odgovor je: …” ili „Vrijeme je isteklo! …”. Zatim određuje je li kraj i na gumb upisuje **Dalje** ili **Rezultat**.
6. **`showResult()`** prikazuje rezultat i poziva `saveAttempt()`.
7. **`saveAttempt()`** šalje POST na `php/save_attempt.php`. Zastavica `attemptSaved` osigurava spremanje samo jednom. Greška pri spremanju tiho se ignorira.

### Konstante na vrhu `quiz.js`

| Konstanta | Vrijednost | Značenje |
|---|---|---|
| `TIME_LIMIT` | 60 | sekundi po pitanju |
| `MAX_LIVES` | 3 | životi |
| `WIN_TARGET` | 25 | točnih odgovora za pobjedu |
| `POINTS` | 100 | bodova po točnom odgovoru u općem znanju |

### Početna stranica (`index.html`, `js/home.js`)

- Hero dio s rotirajućim 3D upitnikom, uputom „Povuci upitnik da ga zavrtiš” i gumbom **ZAPOČNI**.
- Mreža kartica kategorija, svaka vodi na svoju stranicu. Široka kartica na dnu vodi na opće znanje.
- Klik na ZAPOČNI pokreće animaciju „padanja” elemenata (klasa `falling` na `.hero`), nakon 650 ms glatko skrola do kategorija, a nakon 1,9 s vraća hero u početno stanje. Uz `prefers-reduced-motion` nema animacije, samo odmah skrola.

### 3D logo (`js/logo3d.js`)

Zlatni upitnik složen je od CSS 3D elemenata: prednja i stražnja strana (`mark-front.png`) te bočne stijenke izgrađene iz polja točaka `OUTLINE` (obris upitnika). Sam se polako vrti, a korisnik ga može zavrtjeti mišem ili prstom, nakon čega se inercija smiruje u polaganu vrtnju. Pri promjeni veličine prozora model se ponovno gradi.

### Glazbeni izbornik (`js/music.js`)

- Ikona note gore desno na svim stranicama otvara izbornik: play/pauza, prethodna/sljedeća, nasumični redoslijed, glasnoća i popis pjesama.
- Stanje (pjesma, pozicija, glasnoća, pauza, shuffle) sprema se u `localStorage` pod ključem `znamMozda.glazba`, pa glazba nastavlja gdje je stala i na drugoj stranici.
- Zbog pravila preglednika glazba kreće tek nakon prve interakcije (klik, dodir, tipka).
- Datoteka koja se ne može učitati preskače se.
- Dok je popis prazan, izbornik piše „Pjesme stižu uskoro.” Popis se uređuje u `glazba/popis.js`.

## 9. Česti zadaci

### Dodavanje pitanja

Napravite datoteku u `pitanja/`, npr. `matematika_medium.sql`, i uvezite je u phpMyAdminu. Uzor je `pitanja/matematika_easy.sql`, koja je sigurna za ponovni uvoz:

```sql
-- briše samo ovu kategoriju i težinu, pa se datoteka smije ponovno uvesti
DELETE FROM questions WHERE category = 'matematika' AND difficulty = 'medium';

INSERT INTO questions
  (category, difficulty, question_text, image_url, correct_answer, wrong_1, wrong_2, wrong_3)
VALUES
  ('matematika', 'medium', 'Koliko je 15 · 15?', '', '225', '215', '235', '125');
```

- `category` mora biti isti slug kao u `data-category` na stranici.
- `difficulty` mora biti `easy`, `medium` ili `hard`.
- Po kombinaciji kategorije i težine stavite **više od 10 pitanja**, inače se uvijek pojavljuju ista.

### Pitanje sa slikom

Sliku stavite u mapu projekta, a putanju upišite u `image_url` (npr. `slike/mapa.png`). Prazan `image_url` znači da slike nema.

### Nova kategorija

1. Kopirajte `matematika.html` u `nova.html`.
2. Promijenite `data-category="nova"`, `<title>`, `<h1>` i opis.
3. Na `index.html` dodajte karticu s poveznicom na `nova.html`.
4. Dodajte pitanja s `category = 'nova'`.

Opće znanje automatski uzima i pitanja nove kategorije.

### Nova pjesma

MP3 stavite u `glazba/`, a u `glazba/popis.js` dodajte:

```js
{ naslov: "Naziv u izborniku", datoteka: "glazba/ime-datoteke.mp3" },
```

## 10. Na što paziti

1. **`schema.sql` briše sva pitanja.** Na početku ima `DROP TABLE IF EXISTS questions`. Nakon ponovnog uvoza treba ponovno uvesti sve datoteke s pitanjima. Tablica `quiz_attempts` se ne briše.
2. **Pitanja dodana ručno postoje samo u vašoj lokalnoj bazi.** Da ih dobiju i ostali, spremite ih kao SQL datoteku u `pitanja/`.
3. **Bodovanje je povezano s poslužiteljem.** Opće znanje šalje `total = WIN_TARGET × POINTS = 2500`, a `save_attempt.php` ne prihvaća više od 2500. Ako povećate `WIN_TARGET` ili `POINTS`, povećajte i tu granicu. Inače se rezultati neće spremati, a igrač neće vidjeti nikakvu grešku.
4. **Greške pri spremanju se tiho ignoriraju.** Nakon izmjena provjerite dolazi li novi redak u `quiz_attempts`.
5. **Točan odgovor vidljiv je u pregledniku**, jer ga `questions.php` šalje u polju `correct`. Rezultat također računa preglednik, pa ga poslužitelj ne može provjeriti. Za školski projekt je to prihvatljivo, za natjecateljski kviz nije.

## 11. Trenutno stanje i sljedeći koraci

### Što radi

- oba načina igranja i spremanje rezultata
- početna stranica, 3D upitnik i glazbeni izbornik

### Što nedostaje ili treba popraviti

- Pun skup pitanja postoji samo za **Matematiku / Easy** (50). `schema.sql` dodaje po jedno testno pitanje za ostale kategorije, a za ostale težine bez uvezenih pitanja kviz javlja da ih nema.
- Datoteka `sva_sql_pitanja_1_1200_bez_image_url.docx` sadrži 1200 pitanja koja treba provjeriti i uvesti.
- Na stranicama kategorija piše „Osvojio/la si X bodova”, a ispisuje se `X / 10`.
- Poruka o grešci u `questions.php` spominje `database/schema.sql`, a ispravna putanja je `sql/schema.sql`.
- `quiz.js` smanjuje `lives` i u kategorijama, gdje se životi ne koriste.
- Spremljeni rezultati nigdje se ne prikazuju i nema imena igrača.

### Predloženi redoslijed rada

Ovo je prijedlog, tim ga može promijeniti.

| Redoslijed | Zadatak | Težina |
|---|---|---|
| 1 | Provjeriti i uvesti pitanja (može se podijeliti po kategorijama) | lako, ali dugotrajno |
| 2 | Popraviti tekst rezultata i putanju u poruci o grešci | lako |
| 3 | Urediti `lives` u kategorijama | lako |
| 4 | Ljestvica rezultata (traži imena igrača, izmjenu tablice i novu PHP skriptu) | srednje |
| 5 | Minigra nakon točnog ili krivog odgovora za dodatne bodove ili spašavanje bodova (ideja iz dnevnika rada) | složenije |
| 6 | Provjera odgovora na poslužitelju, ako kviz postane natjecateljski | složenije |

**Prijedlog za dva nova člana:** oboje prvo pokrenu projekt i podijele si provjeru pitanja po kategorijama. Nakon toga jedan preuzima popravke i ljestvicu, a drugi minigru.

Kasnije, ako tablica pitanja jako naraste, `ORDER BY RAND()` treba zamijeniti bržim načinom. Za nekoliko tisuća pitanja je u redu.

## 12. Provjera prije predaje izmjena

- [ ] Kviz po kategoriji može se odigrati do kraja.
- [ ] Opće znanje ispravno završava porazom nakon 3 pogreške (i pobjedom, ako ste dirali bodovanje).
- [ ] Istek vremena računa se kao netočan odgovor.
- [ ] U `quiz_attempts` pojavio se novi redak.
- [ ] U konzoli preglednika nema grešaka.
- [ ] `config/db.php` nije dodan u Git.

## 13. Što još treba dogovoriti

Ovo nije zapisano u dosadašnjoj dokumentaciji. Dopunite:

- Adresa Git repozitorija: _______
- Način rada s Gitom (grane, pregled izmjena): _______
- Potrebne verzije PHP-a i MySQL-a: _______
- Gdje se nalazi `.docx` s 1200 pitanja: _______
- Tko je za što zadužen i kome se javiti: _______

---

*Uređeno uz pomoć AI-a.*
