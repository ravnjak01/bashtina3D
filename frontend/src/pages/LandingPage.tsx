// src/pages/LandingPage.tsx
// Fontovi (dodati u index.html):
// <link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600&family=Public+Sans:wght@400;500;600&display=swap" rel="stylesheet">

import { Link } from 'react-router-dom';
import previewVideo from '../assets/videos/BiH_3D_Map.mp4';


const MAP_URL = "/karta"; // promijeniti u rutu karte (ili koristiti <Link> iz react-routera)

const display = "font-['Fraunces',Georgia,serif]";
const images = import.meta.glob('../assets/images/*.{jpg,jpeg,png,webp}', {
  eager: true,
  import: 'default',
}) as Record<string, string>;

function assetImg(filename: string) {
  return images[`../assets/images/${filename}`] ?? '';
}

const categories = [
  { name: "Utvrde i tvrđave", text: "Srednjovjekovni burgovi, osmanske kule i austrougarske fortifikacije." },
  { name: "Mostovi", text: "Kameni lukovi koji su stoljećima spajali obale Neretve, Drine i Une." },
  { name: "Sakralni objekti", text: "Džamije, crkve, manastiri i sinagoge, često na istom prostoru." },
  { name: "Nekropole i stećci", text: "Srednjovjekovni nadgrobni spomenici jedinstveni za ovo područje." },
  { name: "Historijski gradovi", text: "Stare jezgre, čaršije i urbane cjeline s očuvanim historijskim slojevima." },
  { name: "Arheološka nalazišta", text: "Prahistorijske, antičke i rimske lokacije od Butmira do Mogorjela." },
];

const featured = [
  {
    name: "Stari most, Mostar",
    meta: "Osmansko doba, 1566. (obnovljen 2004.)",
    text: "Jedan luk preko Neretve postao je simbol grada i upisan je na UNESCO-ovu listu svjetske baštine.",
    img: assetImg("stari-most.jpg"),
        slug: "stari-most",
  },
  {
    name: "Most Mehmed-paše Sokolovića, Višegrad",
    meta: "Osmansko doba, 1577.",
    text: "Jedanaest lukova preko Drine, djelo arhitekte Mimara Sinana i dio svjetske baštine UNESCO-a.",
    img: assetImg("Most_Mehmed-paše_Sokolovića.jpg"),
    slug: "visegrad",
  },
  {
    name: "Jajce",
    meta: "Srednji vijek",
    text: "Grad s tvrđavom, katakombama i vodopadom u centru, posljednje sjedište bosanskih kraljeva.",
    img: assetImg("Jajce_tvrdjava.jpg")    ,
    slug: "jajce",
  },
  {
    name: "Počitelj",
    meta: "15. stoljeće",
    text: "Utvrđeni grad terasasto spušten prema Neretvi, s kulom, džamijom i kamenim kućama.",
    img: assetImg("Pocitelj.jpg"),
    slug: "pocitelj",
  },
  {
    name: "Nekropola Radimlja, Stolac",
    meta: "Srednjovjekovni stećci",
    text: "Poznata po bogato ukrašenim stećcima, upisana na UNESCO-ovu listu zajedno s drugim nekropolama.",
    img: assetImg("Radimlja.jpg"),
    slug: "necropola-radimlja-stolac",
  },
];

const features = [
  ["Rotirajte i zumirajte", "Pogledajte građevinu sa svih strana, izbliza ili iz daljine."],
  ["Teren i okolina", "Nagnite kartu i vidite kako se lokalitet uklapa u reljef."],
  ["Modeli uz informacije", "Uz svaki 3D model su opis, period, kategorija i izvori."],
  ["Brzo učitavanje", "Modeli se učitavaju tek kada ih odaberete, bez opterećenja za mobitel."],
];

function Photo({ src, className = "" }: { src: string; className?: string }) {
  // Siva pozadina je rezerva dok slika ne postoji ili se učitava.
  return (
    <div className={`bg-[#3b4a4d] ${className}`}>
      <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" onError={(e) => (e.currentTarget.style.display = "none")} />
    </div>
  );
}

export default function LandingPage() {
  return (
    <div className="bg-[#eceeea] font-['Public_Sans',system-ui,sans-serif] text-[#1d2629] antialiased">
      {/* HERO */}
      <header className="relative isolate flex min-h-[100svh] flex-col justify-between overflow-hidden bg-[#1d2629] text-white">
        <Photo src="/images/hero.jpg" className="absolute inset-0 -z-20" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#1d2629] via-[#1d2629]/60 to-[#1d2629]/20" />

        <nav className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6">
      <Link to="/" className={`${display} text-xl font-semibold tracking-tight`}>
  Baština
</Link>
         
<Link to="/karta" className="text-sm font-medium">
  Karta
</Link>
        </nav>

        <div className="mx-auto w-full max-w-6xl px-6 pb-16 sm:pb-24">
          <h1 className={`${display} max-w-4xl text-4xl font-semibold leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl`}>
            Priča o Bosni i Hercegovini ispisana kroz stoljeća.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-white/85 sm:text-lg">
            Od srednjovjekovnih tvrđava i kamenih mostova do stećaka, sakralnih objekata i historijskih gradova – kulturna
            baština Bosne i Hercegovine svjedoči o bogatoj prošlosti i susretu različitih civilizacija. Baština omogućava
            da ovo naslijeđe istražite kroz interaktivnu kartu, detaljne informacije i trodimenzionalne prikaze.
          </p>
          
           <Link
  to="/karta"
  className="mt-9 inline-block rounded-sm bg-[#e9e4d8] px-7 py-3.5 font-semibold text-[#1d2629]"
>
  Istraži kartu
</Link>
        </div>
      </header>

      <main>
        {/* O BAŠTINI */}
        <section className="mx-auto grid max-w-6xl gap-10 px-6 py-24 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
          <h2 className={`${display} text-3xl font-semibold leading-tight sm:text-4xl`}>
            Prostor na kojem su se carstva, vjere i jezici mijenjali, a kamen ostao.
          </h2>
          <div className="space-y-5 text-lg leading-[1.7] text-[#3a464a]">
            <p>
              Na teritoriji današnje Bosne i Hercegovine žive tragovi prahistorijskih naselja, rimskih puteva, bosanske
              srednjovjekovne države, osmanske i austrougarske uprave te modernog doba.
            </p>
            <p>
              Ta raznolikost nije zasebna po dijelovima: džamija, crkva i sinagoga često stoje u istom gradu, a stećak
              pored ceste ima isto mjesto u priči kao tvrđava iznad rijeke. Baština ih okuplja na jednoj karti.
            </p>
          </div>
        </section>

        {/* KATEGORIJE */}
        <section className="bg-[#dde1dc] py-24">
          <div className="mx-auto max-w-6xl px-6">
            <h2 className={`${display} text-3xl font-semibold sm:text-4xl`}>Šta možete pronaći</h2>
            <ul className="mt-12 grid gap-x-16 sm:grid-cols-2">
              {categories.map((c) => (
                <li key={c.name} className="border-t border-[#1d2629]/25 py-7">
                  <h3 className={`${display} text-xl font-semibold`}>{c.name}</h3>
                  <p className="mt-2 max-w-md leading-relaxed text-[#3a464a]">{c.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* IZDVOJENI LOKALITETI */}
        <section className="mx-auto max-w-6xl px-6 py-24">
          <h2 className={`${display} text-3xl font-semibold sm:text-4xl`}>Izdvojeni lokaliteti</h2>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-[#3a464a]">
            Pet mjesta s kojih je dobro početi.
          </p>

          <div className="mt-14 space-y-16">
            {featured.map((s, i) => (
              <article key={s.name} className="grid items-center gap-8 md:grid-cols-2 md:gap-14">
                <Photo src={s.img} className={`aspect-[4/3] overflow-hidden rounded-sm ${i % 2 ? "md:order-2" : ""}`} />
                <div>
                  <p className="text-sm font-medium text-[#2f6f6a]">{s.meta}</p>
                  <h3 className={`${display} mt-2 text-2xl font-semibold sm:text-3xl`}>{s.name}</h3>
                  <p className="mt-4 max-w-md text-lg leading-relaxed text-[#3a464a]">{s.text}</p>
                 <Link
  to={`/karta?site=${encodeURIComponent(s.slug)}`}
  className="mt-5 inline-block font-semibold text-[#2f6f6a] underline underline-offset-4"
>
  Prikaži na karti
</Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 3D ISKUSTVO */}
        <section className="bg-[#1d2629] py-24 text-white">
          <div className="mx-auto grid max-w-6xl items-center gap-14 px-6 lg:grid-cols-2">
            <div>
              <h2 className={`${display} text-3xl font-semibold leading-tight sm:text-5xl`}>
                Obiđite spomenik prije nego što ga posjetite.
              </h2>
              <p className="mt-6 max-w-lg text-lg leading-relaxed text-white/80">
                Odabrani lokaliteti imaju trodimenzionalne modele koje otvarate direktno na karti, u pregledniku, bez
                instalacije.
              </p>
              <dl className="mt-10 space-y-6">
                {features.map(([t, d]) => (
                  <div key={t}>
                    <dt className="font-semibold">{t}</dt>
                    <dd className="mt-1 text-white/70">{d}</dd>
                  </div>
                ))}
              </dl>
              <a
                href={MAP_URL}
                className="mt-10 inline-block rounded-sm bg-[#e9e4d8] px-7 py-3.5 font-semibold text-[#1d2629] transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                Istraži kartu
              </a>
            </div>

            {/* Mjesto za screenshot/video 3D pregleda. Zamijeniti kad bude spremno. */}
           <div className="aspect-square overflow-hidden rounded-sm bg-[#3b4a4d] lg:aspect-[4/5]">
  <video
    src={previewVideo}
    autoPlay
    loop
    muted
    playsInline
    preload="metadata"
    className="h-full w-full object-cover"
  />
</div>

          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="bg-[#141b1d] py-14 text-sm leading-relaxed text-white/70">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 md:grid-cols-[1.2fr_1fr_1fr]">
          <div>
            <p className={`${display} text-xl font-semibold text-white`}>Baština</p>
            <p className="mt-3 max-w-sm">
              Interaktivna 3D karta historijskih lokaliteta i spomenika Bosne i Hercegovine.
            </p>
          </div>
          <div>
            <p className="font-semibold text-white">Izvori podataka</p>
            <ul className="mt-3 space-y-1">
              <li>OpenStreetMap</li>
              <li>Wikidata i Wikipedia</li>
              <li>Javni registri kulturne baštine</li>
              <li>Podaci o reljefu (MapTiler / AWS Terrain)</li>
            </ul>
          </div>
          <div>
            <p className="font-semibold text-white">O projektu</p>
            <p className="mt-3">
              Projekat je u razvoju. Podaci i modeli se dopunjavaju, a greške možete prijaviti putem kontakta.
            </p>
            <p className="mt-3">© {new Date().getFullYear()} Baština</p>
          </div>
        </div>
      </footer>
    </div>
  );
}