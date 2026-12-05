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
