// Smarowanie płóz, miejsce siedzenia i pogoda. Same liczby, bez przeglądarki: z tego korzysta fizyka, warsztat i test.
// tarcie na śniegu = tarcie z gry × pogoda × smar × miejsce. Mniej znaczy szybciej.
export const POGODY = {
  mroz: { n: 'Mróz', st: '−12°', baza: 1.00, snieg: .30, o: 'Suchy śnieg skrzypi pod butami. Drobne kryształki trą o płozy jak papier ścierny.' },
  puch: { n: 'Świeży puch', st: '−3°', baza: 1.10, snieg: 1.25, o: 'Miękko i głęboko. Płozy zapadają się, a śnieg lepi się do wszystkiego.' },
  odwilz: { n: 'Odwilż', st: '+1°', baza: 1.12, snieg: .02, o: 'Mokro i ciężko. Woda pod płozami trzyma sanki jak przyssawka.' },
};
export const SMARY = {
  nic: { n: 'Bez smaru', o: 'Goła, trochę zardzewiała blacha.', kol: null, mroz: 1, puch: 1, odwilz: 1 },
  swieczka: { n: 'Świeczka', o: 'Twarda stearyna. Nie ściera się, ale w wodzie nic nie daje.', kol: '#f3efe2', mroz: .74, puch: .93, odwilz: 1.12 },
  mydlo: { n: 'Szare mydło', o: 'Śliskie, śnieg się do niego nie klei. Mróz robi z niego kamień, a woda je zmywa.', kol: '#c9b27a', mroz: 1.08, puch: .72, odwilz: .94 },
  smalec: { n: 'Smalec', o: 'Babcia nie patrzyła. Wody się nie boi, za to na mrozie gęstnieje jak klej.', kol: '#fff6dc', mroz: 1.25, puch: 1.04, odwilz: .70 },
};
export const MIEJSCA = {
  przod: { n: 'Z przodu', o: 'Skręca ostro, ale dzioby wbijają się w miękki śnieg.', skret: 1.25, oczy: -.10, mroz: .95, puch: 1.14, odwilz: 1.06 },
  srodek: { n: 'Na środku', o: 'Po równo na całe płozy. Sanki idą równo i słuchają.', skret: 1, oczy: 0, mroz: 1, puch: 1, odwilz: .95 },
  tyl: { n: 'Z tyłu', o: 'Dzioby idą do góry i płyną po puchu, ale sanki słabo słuchają.', skret: .68, oczy: .11, mroz: 1.07, puch: .87, odwilz: 1.05 },
};
/** Co teraz obowiązuje. pokrycie: 0..1, jaka część płóz jest posmarowana. */
export const TU = { pogoda: 'mroz', smar: 'nic', miejsce: 'srodek', pokrycie: 0, mu: 1, skret: 1, oczy: 0 };
export const mnoznik = (pogoda, smar, miejsce, pokrycie = 1) => POGODY[pogoda].baza * (1 + (SMARY[smar][pogoda] - 1) * pokrycie) * MIEJSCA[miejsce][pogoda];
export function ustaw(o = {}) {
  Object.assign(TU, o); if (!POGODY[TU.pogoda]) TU.pogoda = 'mroz'; if (!SMARY[TU.smar]) TU.smar = 'nic'; if (!MIEJSCA[TU.miejsce]) TU.miejsce = 'srodek'; TU.pokrycie = TU.smar === 'nic' ? 0 : Math.max(0, Math.min(1, +TU.pokrycie || 0));
  TU.mu = mnoznik(TU.pogoda, TU.smar, TU.miejsce, TU.pokrycie); TU.skret = MIEJSCA[TU.miejsce].skret; TU.oczy = MIEJSCA[TU.miejsce].oczy; return TU;
}
/** Pogoda dnia: ta sama dla wszystkich, zmienia się o północy czasu lokalnego. Trzy dni z rzędu to zawsze trzy różne pogody. */
export function pogodaDnia(d = new Date()) {
  const n = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5), K = Object.keys(POGODY), t = Math.floor(n / 3), P = [[0, 1, 2], [1, 2, 0], [2, 0, 1]][((t * 7) % 3 + 3) % 3]; return K[P[((n % 3) + 3) % 3]];
}
ustaw();
