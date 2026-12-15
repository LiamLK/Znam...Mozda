# Znam... možda!? – pokretanje (3 koraka)

Potrebno: PHP + MySQL/MariaDB (npr. XAMPP ili MAMP).

1. **Mapu projekta** stavi u `htdocs` (XAMPP), npr. `htdocs/znam-mozda/`. Pokreni **Apache** i **MySQL**.
2. **Baza** – u phpMyAdminu (`http://localhost/phpmyadmin`) otvori karticu *Uvoz* i uvezi redom:
   1. `schema.sql` (napravi bazu `znam_mozda` i tablice – briše staru tablicu `questions`)
   2. `pitanja/matematika_easy.sql` (upisuje 50 pitanja; siguran je za ponovni uvoz)
3. **Spajanje** – `config/db.php` već postoji s XAMPP postavkama (korisnik `root`, prazna lozinka).
   Ako imaš drugu lozinku/korisnika, promijeni ih u toj datoteci.

Otvori: `http://localhost/znam-mozda/` → Matematika → ZAPOČNI → **Easy**.

Važno: stranicu otvaraj preko `http://localhost/...`, **ne** dvoklikom na `index.html` (PHP se tada ne izvršava).

Bez XAMPP-a (samo PHP): u mapi projekta pokreni `php -S localhost:8000`, pa otvori `http://localhost:8000/`.

## Kako radi kviz
- `questions.php` iz 50 pitanja svaki put uzme 10 nasumičnih (`ORDER BY RAND() LIMIT 10`).
- Točan odgovor miješa se nasumično među A, B, C i D.
- Na kraju se rezultat sprema u tablicu `quiz_attempts` (`save_attempt.php`).

## Glazba (izbornik gore desno)
- Ikona note gore desno na svim stranicama otvara izbornik (play/pauza, nasumično, popis pjesama). Pjesma i pozicija pamte se između stranica.
- MP3 datoteke stavi u mapu `glazba/`, a u `glazba/popis.js` upiši jednu pjesmu po retku:
  `{ naslov: "Naziv u izborniku", datoteka: "glazba/ime-datoteke.mp3" },`
- Dok je popis prazan, izbornik piše da pjesme stižu uskoro.
- Kod je u `js/music.js`, a stil na kraju `style.css`.

## Tajna pjesma
- U `glazba/popis.js` pjesma s `tajna: true` je u izborniku zaključana ("🔒 Pronađi me!") i ne svira nasumično.
- Na početnoj stranici je skriveno 6 nota (♪ ♫ ♬). Kad se pronađu sve, pjesma se otključava, odmah počne svirati i dostupna je na svim stranicama. Kod je u `js/tajna.js`.
- Za ponovno testiranje u konzoli preglednika: `localStorage.removeItem("znamMozda.tajna"); localStorage.removeItem("znamMozda.noteNadjene");` pa osvježi stranicu.

## Struktura početne stranice
- Kategorije su u dvije grupe (`<section class="cat-group">`) u `index.html`: **Školski kvizovi** i **Zabavni kvizovi** (uvijek otvorene, naslovi nisu interaktivni).
- Novi kviz: kopiraj stranicu npr. `sport.html`, promijeni `data-category` i naslov, pa u `index.html` kopiraj jednu karticu `cat-slide` u željenu grupu (za nove zabavne kvizove u "Zabavni kvizovi").
- Težine su samo Easy i Hard (opisi su u HTML-u svake stranice kviza).
