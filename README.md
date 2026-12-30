# Smaruj i jedź

Gra 3D w przeglądarce: zjazd na sankach na osiedlu z lat 90. Zanim ruszysz, trzeba sprawdzić śnieg, dobrać smar i wetrzeć go palcem w płozy.

Po włączeniu GitHub Pages z folderu `docs` gra działa pod adresem https://adgr3.github.io/smaruj-i-jedz/ (pierwsze wczytanie to ok. 35 MB).

## Druga gra: Kulig

Adres: https://adgr3.github.io/smaruj-i-jedz/kulig/ (ok. 3 MB). Jedziesz na sankach za maluchem, za ciągnikiem albo za końmi. Trzymasz palec po lewej lub prawej stronie ekranu, żeby się wychylić, a oba palce naraz hamują nogami. Zbierasz mandarynki (seria mnoży punkty), skaczesz przez zaspy, omijasz bele, zguby z zaprzęgu, dziki, lód i śnieżki, a po trzeciej wywrotce kulig się kończy. Kto cały czas hamuje, zrywa linę. Są dwa poziomy, łatwy i trudny, z osobnymi rekordami. Żółte pocztówki odkrywają 15 ciekawostek (`Kulig/src/fakty.js`, przy każdej źródło). Na komputerze: strzałki i spacja.

Tylko w grze. Ciąganie sanek za autem lub ciągnikiem jest niebezpieczne, a na drogach publicznych zabronione.

## Smaruj i jedź: jak grać

1. Sprawdź śnieg: mróz, świeży puch albo odwilż. Pogoda dnia jest taka sama dla wszystkich.
2. Wybierz świeczkę, szare mydło albo smalec i posmaruj obie płozy.
3. Usiądź z przodu, na środku albo z tyłu.
4. Zjedź jak najdalej. „Pochwal się wynikiem” kopiuje tekst dla znajomych i nie zdradza, czym było posmarowane.

Każda pogoda ma osobne rekordy. Zostają w przeglądarce gracza, gra niczego nie wysyła na serwer.

## Budowanie

```
cd Osiedle && npm ci
cd ../Gra && node pakuj.mjs
python narzedzia/podziel.py smaruj_i_jedz.html ../docs
```

Kulig buduje się osobno: `cd Kulig && node pakuj.mjs`, a `node test.mjs` puszcza trasę automatycznym graczom i pokazuje, czy gra nie jest za łatwa albo za trudna.

`pakuj.mjs` w folderze `Gra` tworzy jeden plik `Gra/smaruj_i_jedz.html`, który działa po dwukliku. `podziel.py` dzieli go na mniejsze pliki dla strony w `docs`.

## Gdzie co jest

- `Gra/src/tuning.js`: liczby, czyli jak śnieg, smar i miejsce zmieniają tarcie i skręt
- `Gra/src/warsztat.js`: ekran warsztatu, podpowiedzi i „Pochwal się wynikiem”
- `Gra/src/fizyka.js`, `Gra/src/gra.js`: jazda i przebieg gry
- `Kulig/src/fizyka.js`, `Kulig/src/trasa.js`: lina, wywrotki, trasa i przeszkody w kuligu
- `docs`: gotowa strona, `docs/kulig`: kulig

## Pochodzenie i licencje

To przeróbka gry [„Sanki ’90”](https://github.com/wyzga/sanki90-public), której autorem jest wyzga. Stamtąd pochodzą osiedle, sanki, fizyka zjazdu i dźwięki. Tutaj doszły warsztat, smary, pogoda, miejsce na sankach, osobne rekordy i dzielenie się wynikiem, a druga górka, wybór innych sprzętów i wspólna tabela rekordów są wyłączone. W kuligu z oryginału pochodzą model auta, pies i dźwięki, a reszta powstała od nowa. Ta przeróbka nie jest oficjalną wersją oryginału, a jego logo nie jest tu użyte.

- Kod: [MIT](LICENSE)
- Modele, tekstury i dźwięki: [CC BY 4.0](LICENSE-ASSETS), „Sanki ’90, wyzga”, zmienione. Pliki źródłowe Blendera są w repozytorium oryginału.
- Cudze składniki, w tym three.js i Montserrat: [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md)
