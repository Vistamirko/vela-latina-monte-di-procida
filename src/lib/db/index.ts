import { neon } from "@neondatabase/serverless";
import fs from "fs";
import path from "path";
import {
  EventItem,
  BlogPost,
  CourseSession,
  AdminUser,
  ProjectItem,
  BookingRequest,
  SocioItem,
  AnagraficaAssociazione,
  DocumentoIstituzionale,
  BarcaItem,
  ManutenzioneItem,
  AttivitaPortfolioItem,
  TaskOperativoItem,
  InventarioItem,
  AcquistoItem,
  AccountDigitaleItem,
  GruppoWhatsAppItem,
  FundraisingItem,
  CruscottoKPI,
  PartnerItem,
} from "./types";
import { hashPassword } from "../auth";

const DB_URL = process.env.POSTGRES_URL || process.env.DATABASE_URL;

// Cartella fallback locale quando Postgres non è ancora configurato
const LOCAL_DATA_DIR = path.join(process.cwd(), "data", "content");
const TMP_DATA_DIR = path.join("/tmp", "vela-latina-data");

const MEMORY_CACHE: Record<string, any> = {};

function ensureDir(dir: string) {
  try {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  } catch {}
}

function readLocalJson<T>(filename: string, defaultValue: T): T {
  if (MEMORY_CACHE[filename]) {
    return MEMORY_CACHE[filename] as T;
  }

  // 1. Prova da TMP se modificato in ambiente serverless
  const tmpPath = path.join(TMP_DATA_DIR, filename);
  if (fs.existsSync(tmpPath)) {
    try {
      const raw = fs.readFileSync(tmpPath, "utf-8");
      const parsed = JSON.parse(raw) as T;
      MEMORY_CACHE[filename] = parsed;
      return parsed;
    } catch {}
  }

  // 2. Prova dalla cartella locale di progetto
  const localPath = path.join(LOCAL_DATA_DIR, filename);
  if (fs.existsSync(localPath)) {
    try {
      const raw = fs.readFileSync(localPath, "utf-8");
      const parsed = JSON.parse(raw) as T;
      MEMORY_CACHE[filename] = parsed;
      return parsed;
    } catch {}
  }

  return defaultValue;
}

function writeLocalJson<T>(filename: string, data: T): void {
  MEMORY_CACHE[filename] = data;

  // Prova a scrivere in LOCAL_DATA_DIR (sviluppo locale)
  try {
    ensureDir(LOCAL_DATA_DIR);
    const filePath = path.join(LOCAL_DATA_DIR, filename);
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
    return;
  } catch {
    // In ambienti serverless (es. Vercel) con filesystem read-only, salva in /tmp
    try {
      ensureDir(TMP_DATA_DIR);
      const tmpPath = path.join(TMP_DATA_DIR, filename);
      fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), "utf-8");
    } catch (err) {
      console.warn("Impossibile salvare su disco locale/tmp:", err);
    }
  }
}

/* ==============================================================
   DATI INIZIALI PRECARICATI (SEED)
============================================================== */

const DEFAULT_EVENTS: EventItem[] = [
  {
    id: "evt-assemblea-soci-chiar-di-luna-2026",
    title: "Assemblea Annuale dei Soci & Progetti 2027",
    date: "13 Dicembre 2026 · ore 10:30",
    location: "Al Chiar di Luna · Monte di Procida",
    category: "manifestazione",
    badge: "Aperto a Soci e Ospiti",
    description:
      "Incontro aperto a soci, sostenitori, sponsor e a chi vuole conoscere Vela Latina Monte di Procida: bilancio del 2026, programmi e grandi rotte del 2027, presentazione del nuovo sito, rinnovo tessere, visite al Piccolo Museo del Mare e pranzo conviviale.",
    imageUrl: "/images/attivita/voga-in-piedi-tramonto.jpg",
    result: "Prenotazioni entro il 9 Dicembre",
    articleSlug: "assemblea-soci-13-dicembre-al-chiar-di-luna-progetti-2027",
    published: true,
    createdAt: "2026-12-03T10:30:00.000Z",
    updatedAt: "2026-12-03T10:30:00.000Z",
  },
  {
    id: "evt-ischia-porto-167-anniversario-2021",
    title: "167° Anniversario dell'Apertura del Porto di Ischia · Janara a Vela",
    date: "17–18 Settembre 2021",
    location: "Porto di Ischia (NA)",
    category: "manifestazione",
    badge: "Ingresso Storico a Vela",
    description:
      "Partita da Monte di Procida il 17 settembre a vele spiegate, Janara inaugura il 167° anniversario del Porto di Ischia: prima barca a vela dopo innumerevoli anni a compiere interamente a vela atterraggio, ingresso e ormeggio, dando avvio all'amicizia con la comunità ischitana e la Lega Navale locale.",
    imageUrl: "/images/ischia-porto-2021/janara-ingresso-canale-porto-ischia.jpg",
    result: "Ingresso a Vela & Gemellaggio",
    articleSlug: "18-settembre-2021-janara-167-anniversario-apertura-porto-di-ischia",
    published: true,
    createdAt: "2026-12-08T18:00:00.000Z",
    updatedAt: "2026-12-08T18:00:00.000Z",
  },
  {
    id: "evt-varo-san-michele-2018",
    title: "Varo del Gozzo San Michele Arcangelo al Nabilah",
    date: "11 Novembre 2018",
    location: "Nabilah · Spiaggia Romana, Campi Flegrei",
    category: "cultura",
    badge: "Varo Storico · Con Pino Aprile",
    description:
      "Ritorno in mare dopo il restauro del gozzo costruito negli anni '60 dal Maestro d'ascia Della Ragione a Cappella, con la testa di lupo sul bompresso, l'incontro culturale con Pino Aprile e il «viaggio» in ramo d'ulivo con scheggia benedetta del Monte San Michele.",
    imageUrl: "/images/san-michele/varo-san-michele-battesimo.jpg",
    result: "Varo & Incontro Culturale",
    articleSlug: "varo-gozzo-san-michele-nabilah-storia-viaggio",
    published: true,
    createdAt: "2026-12-01T10:00:00.000Z",
    updatedAt: "2026-12-01T10:00:00.000Z",
  },
  {
    id: "evt-st-tropez-2024",
    title: "Les Voiles Latines de Saint-Tropez 2024",
    date: "Maggio 2024",
    location: "Saint-Tropez, Costa Azzurra (Francia)",
    category: "regata",
    badge: "1° Posto Assoluto",
    description:
      "Vittoria storica di Janara tra oltre 60 scafi tradizionali provenienti da tutto il Mediterraneo. La marineria montese sul gradino più alto del podio.",
    imageUrl: "/images/attivita/saint-tropez-regatta.jpeg",
    result: "1° Classificato Assoluto",
    articleSlug: "anima-di-legno-il-segreto-del-gozzo-flegreo",
    published: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "evt-procida-cup-2025",
    title: "Procida Cup 2025",
    date: "Giugno 2025",
    location: "Canale di Procida, Campi Flegrei",
    category: "regata",
    badge: "1° Posto Janara",
    description:
      "Trionfo di Janara nelle acque di casa: perfetta conduzione tattica nelle correnti e nei salti di brezza tra Monte di Procida e Vivara.",
    imageUrl: "/images/attivita/janara-regatta-procida.jpg",
    result: "1° Posto",
    articleSlug: "leggere-il-vento-di-maestro-nel-canale-di-procida",
    published: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "evt-barcolana-2026",
    title: "Barcolana 58 · Quandel sulla Linea di Partenza",
    date: "Ottobre 2026",
    location: "Golfo di Trieste",
    category: "manifestazione",
    badge: "Roadmap 2026",
    description:
      "La maestosa lancia in legno Quandel del 1968, ex Amerigo Vespucci, rappresenterà la vela tradizionale campana alla regata più affollata al mondo.",
    imageUrl: "/images/attivita/vele-illuminate-notte.jpeg",
    result: "Iscrizione Ufficiale",
    published: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "evt-americas-cup-2027",
    title: "Cerimonia America's Cup Napoli 2027",
    date: "Primavera 2027",
    location: "Golfo di Napoli · Lungomare Caracciolo",
    category: "cultura",
    badge: "Orizzonti 2027",
    description:
      "Janara e la flotta storica montese sfileranno accanto ai foil moderni dell'America's Cup, celebrando la continuità tra la maestria d'ascia millenaria e la tecnologia d'avanguardia.",
    imageUrl: "/images/attivita/janara-notturna-ormeggio.jpeg",
    result: "Presenza Ufficiale",
    published: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const DEFAULT_BLOG_POSTS: BlogPost[] = [
  {
    id: "post-assemblea-soci-chiar-di-luna-2026",
    slug: "assemblea-soci-13-dicembre-al-chiar-di-luna-progetti-2027",
    title: "Domenica 13 Dicembre Al Chiar di Luna: un anno di mare, il Piccolo Museo e le rotte del 2027",
    excerpt:
      "Soci, amici, sponsor e curiosi sono invitati domenica 13 dicembre alle 10:30 Al Chiar di Luna per l'Assemblea annuale di Vela Latina Monte di Procida: bilancio del 2026, progetti e rassegne 2027, visite al Piccolo Museo del Mare e pranzo conviviale.",
    content: `C'è un momento dell'anno in cui si ammainano le vele, si tirano le somme del cammino percorso e si traccia insieme la rotta dei mesi a venire. **Domenica 13 dicembre 2026, a partire dalle ore 10:30**, l'**Associazione Vela Latina Monte di Procida** vi aspetta nella splendida cornice di **«Al Chiar di Luna»** per l'annuale **Assemblea dei Soci** e la presentazione dei progetti e degli eventi 2027.

È un appuntamento pensato per i nostri **soci, sostenitori, simpatizzanti e sponsor**, ma con le porte spalancate anche a **chi ancora non ci conosce**: cittadini flegrei, famiglie, curiosi, amanti del mare e realtà del territorio che desiderano scoprire da vicino chi siamo, come custodiamo la tradizione del gozzo a vela latina e come nascano, grazie alla passione collettiva, le iniziative che animano Acquamorta e il Canale di Procida.

![Locandina ufficiale dell'Assemblea dei Soci di domenica 13 dicembre 2026 Al Chiar di Luna](/images/assemblea-2026/locandina-assemblea-13-dicembre-2026.jpg)

## Perché esserci: anche se è la prima volta che ci incontri

Dopo l'inaugurazione, nel **dicembre 2025**, della nostra sede **«Il Piccolo Museo del Mare»** — ricavata in un tipico *monazeno* a due passi dal porticciolo di Acquamorta (Via Marconi n. 80) — il 2026 è stato un anno straordinario per partecipazione, incontri e apprezzamenti ricevuti. Un risultato reso possibile dal sostegno e dalla presenza viva della comunità, che ci spinge a proseguire con ancora maggiore determinazione nel solco tracciato.

Se ami il mare, le barche in legno, la storia dei Campi Flegrei o la cultura marinaresca — riconosciuta dalla Regione Campania nell'Inventario del Patrimonio Culturale Immateriale — la mattina del 13 dicembre sarà l'occasione ideale per conoscerci dal vivo, ascoltare i protagonisti delle nostre attività e scoprire come salire a bordo del 2027, come socio, volontario o partner sostenitore.

## La scaletta dell'Assemblea (dalle ore 10:30)

La mattinata seguirà una scaletta chiara e partecipata, in linea con lo statuto associativo e aperta al contributo dei presenti:

1. **Saluti istituzionali e apertura dei lavori** — introduzione della Presidenza e del coordinamento associativo per accogliere soci, ospiti e sponsor.
2. **Il racconto del 2026** — illustrazione delle attività nautiche, culturali e sociali svolte durante l'anno appena trascorso, con gli interventi diretti dei soci che le hanno curate.
3. **Programmazione, eventi e obiettivi 2027** — presentazione e condivisione delle iniziative in mare, dei restauri e del calendario culturale del Piccolo Museo del Mare, con la parola ai referenti di ciascun progetto.
4. **Presentazione del nuovo sito web e dei servizi digitali** — uno spazio dedicato alla nuova casa online di Vela Latina Monte di Procida, al Giornale di Bordo e agli strumenti semplificati per iscrizioni e rinnovi.
5. **Rendiconto e previsione di spesa** — presentazione e approvazione del bilancio corrente e della previsione di spesa per il 2027, esposti dal Tesoriere **Claudio Fasano**.
6. **Tesseramento 2027 e dialogo con gli Sponsor** — spazio dedicato al rinnovo della **Tessera 2027**, alle nuove iscrizioni e al confronto sia con gli **Sponsor consolidati** sia con nuovi sostenitori interessati ad affiancare le nostre iniziative.

## Un 2026 da ricordare: dieci incontri nel Piccolo Museo del Mare e tanto mare vivo

Dal giorno dell'apertura del Piccolo Museo del Mare, la sede di Acquamorta si è trasformata in un laboratorio vivo di storie, arte, libri e mare. Nel corso del **2026** abbiamo realizzato e ospitato **dieci appuntamenti culturali** di grande partecipazione, affiancati dalle uscite in mare, dai corsi e dalla cura costante dei nostri gozzi storici:

- **24 gennaio** — Presentazione del libro di **Padre Girolamo**, a cura di Mara Chiocca.
- **13 febbraio** — Proiezione del documentario e incontro con il dott. **Pino Centomani**.
- **28 febbraio – 7 marzo** — Mostra fotografica *«Notte della Lampara»*, a cura di Sonia Gervasio.
- **28 marzo** — Presentazione del libro *«Disabilità Controcorrente»* di **Salvatore Cimmino**.
- **8 maggio** — Presentazione del libro *«Io Respiro Mare»* con **Mirko Vista** e il Laboratorio Cumano.
- **23 maggio** — Presentazione del libro *«Il Moto e la Quiete»* di **Luigi Antonio Coppola**, a cura di Valeria Spinelli.
- **Incontro d'autore** — Evento con **Franco Lillini** dedicato a *«Cora e Zefera»*.
- **Storia e mare** — Presentazione del libro *«Caracciolo»* di **Sylvie Mollard**, a cura di Valeria Spinelli.
- **23 ottobre** — Giornata dedicata ai bambini con *«Blu, in Viaggio con lo Squalo»*, a cura di Maria Cianniello.
- **21 e 28 novembre** — Rassegna *«Donne a bordo – L'eredità delle donne 2026»*, a cura di Maria Cianniello.

## Le grandi rotte e i progetti del 2027

Guardando al nuovo anno, il vento soffia verso traguardi ambiziosi che uniscono tradizione marinaresca, grandi manifestazioni veliche, scuola, ricerca e territorio:

- **Riarmo e varo della lancia «Ludovico Quandel»** — completamento del restauro e ritorno in mare della nostra imbarcazione storica, fiore all'occhiello della flotta insieme a *Janara* e *San Michele Arcangelo*.
- **Les Voiles Latines de Saint-Tropez (maggio 2027)** — il ritorno della marineria montese e del nostro equipaggio nella più prestigiosa vetrina internazionale della vela latina.
- **Operazione Quandel (luglio 2027) e recupero della Spada Quandel** — la storica traversata tra Monte di Procida e Gaeta, affiancata dalle iniziative per il **120° Anniversario dell'Autonomia del Comune di Monte di Procida**.
- **Palio Marinaro dell'Assunta e Trofeo delle Nereidi (agosto 2027)** — la grande festa della voga e della vela tradizionale nelle acque di casa.
- **Barcolana di Trieste (ottobre 2027)** — portare i colori e l'armo tradizionale di Monte di Procida sulla linea di partenza della regata più affollata del mondo.
- **Scuole, territorio e ricerca** — corsi di vela e voga per ragazzi in collaborazione con gli istituti scolastici, iniziative con i gozzi *Janara* e *San Michele* anche sul **Lago Fusaro** presso la Casina Vanvitelliana, presenza agli eventi dei **Beni Immateriali della Campania** e collaborazione con il **Parco Regionale dei Campi Flegrei** per la scansione del Lago d'Averno.
- **Il Piccolo Museo del Mare sempre più aperto** — nuovi turni di apertura, racconti delle ancore, laboratori di nodologia e percorsi didattici pensati per scuole, famiglie e visitatori.

## La stagione culturale 2027 al «Piccolo Museo del Mare»

Anche sul fronte culturale il calendario in costruzione per il 2027 è ricchissimo e mette in dialogo arte, fotografia, scienza, storia navale e letteratura del mare. Ecco le iniziative in programma nella nostra sede di Acquamorta:

### Mostre, fotografia ed esposizioni

- **Personale di Assunta (Susy) Schiappapietra** — *«Fotografia e scultura, un viaggio intimo, la relazione con il mare e le sue profondità, l'abisso del mare e dell'anima»*.
- **Mostra fotografica del Cap. Giovanni Schiano**, a cura di Lucia Scotto.
- **Mostra fotografica di Maurizio Silva**, a cura di Susy Schiappapietra.
- **Mostra mineralogica del Cap. Mauro Marchelli**, a cura di Domenico Spinelli.
- **Esposizione di bandiere di Luca Marchelli**, a cura del Dir. Claudio Fasano.
- **«Mostra delle Sirene» di Barbara Melcarne – SpazioArte**, a cura di Susy Schiappapietra.
- **Rassegne d'arte** dedicate a **Salvatore Mavaro**, **Michele Masticella** e **Giusy Ercole**, a cura di Michela Vasselli.

### Libri, documentari e incontri d'autore

- **«Sulla Rotta dei Leudi»** con il Prof. **Giuseppe Piccioli Resta**, a cura di Mirko Vista.
- **«L'Arte Marinaresca»**, presentazione del volume a cura del Dir. Claudio Fasano e Michele Petrone.
- **«L'Inaffondabile»** di **Attilio D'Arielli e Giuseppe Tecce**, a cura di Domenico Spinelli.
- **«Evolvere – Un modello per sopravvivere all'Estinzione»** del Prof. Ing. **Luigi Gallo**.
- **«Procida non deve Morire»** di **Bruno Linardo**, a cura di Mirko Vista.
- **«Estasi Totale»**, libro e poesie di **Biagio Impesi**, a cura di Michele Petrone e Antonio Mancino.
- **Incontro con Lidia Sella**, a cura di Maria Cianniello.
- **Proiezione del documentario di Pino Cannas**, a cura di Domenico Spinelli.
- **Presentazioni e dialoghi d'autore** con **Pasquale Mancino** (a cura di Romi Scotto), **Francesco Escalona** (a cura di Valeria Spinelli), **Mimmo Grasso** presso il Laboratorio delle Arti (Antonio Mancino e Valeria Spinelli), **Giovanni Ajmonte CAT – Andrea Cafà** (a cura di Michela Vasselli e Piro), *«Ditirambo»* di **Antonio Scarpa** (a cura di Franco Iannuzzi) e il libro dell'**Avv. Parascandola** (a cura di Michele Petrone e Antonio Pugliese).

## Visite al «Piccolo Museo del Mare» e pranzo conviviale

La giornata del 13 dicembre non sarà soltanto un momento di assemblea, ma una vera festa di comunità. Chi desidera scoprire dal vivo i cimeli, i modelli di ancore, le vele in cotone e gli strumenti d'epoca della nostra sede in **Via Marconi 80 (loc. Acquamorta)** potrà prenotare la **visita guidata al Piccolo Museo del Mare** in due fasce orarie dedicate:

- **Mattina**: dalle ore **9:30 alle 10:30** (prima dell'inizio dell'Assemblea)
- **Pomeriggio**: dalle ore **16:00 alle 18:00**

Alle **ore 13:00**, conclusi i lavori dell'Assemblea, il *convivium* proseguirà a tavola presso il ristorante panoramico **Novilunio Miramare** di **Al Chiar di Luna**, con un **menù cortesia dedicato a € 30,00** (entrée dello chef, selezione di antipasti di mare, mezzi paccheri con ragù di crostacei, dolcetto delle feste, soft drink e vini Falanghina e Aglianico della *Tenuta Matilde Zasso*).

![Menù del pranzo conviviale di domenica 13 dicembre 2026 presso il ristorante Novilunio Miramare Al Chiar di Luna](/images/assemblea-2026/menu-pranzo-13-dicembre-2026.jpg)

## Come partecipare, prenotazioni e Tessera 2027

> «Senza il vostro prezioso sostegno e la vostra presenza, le nostre attività non potrebbero avere i risultati conseguiti. Vi aspettiamo domenica 13 dicembre Al Chiar di Luna per scrivere insieme il 2027 di Vela Latina Monte di Procida.»

- **Quando**: Domenica **13 dicembre 2026**, ore **10:30** (pranzo dalle ore **13:00**; visite al Museo **9:30–10:30** e **16:00–18:00**).
- **Dove**: **Al Chiar di Luna** (Ristorante Novilunio Miramare), Monte di Procida · Visite al *Piccolo Museo del Mare* in Via Marconi 80, Acquamorta.
- **Prenotazione obbligatoria entro mercoledì 9 dicembre**: sia per il **pranzo conviviale** sia per la **visita al Piccolo Museo del Mare**, contattare la socia **Rosaria Lucci** al numero [333 162 2716](tel:+393331622716) (anche su WhatsApp).
- **Coordinate IBAN per rinnovo/iscrizione 2027 e prenotazione pranzo**: intestato a **APS Vela Latina Monte di Procida** — IBAN **IT61P0306909606100000405783**.
- **Online sul nostro sito**: puoi già scoprire [i nostri progetti strategici](/progetti), conoscere [la flotta storica](/associazione), compilare il modulo [Diventa Socio](/diventa-socio) o procedere al [Rinnovo Tessera 2027](/rinnovo-tessera).`,
    coverImage: "/images/attivita/voga-in-piedi-tramonto.jpg",
    author: "Vela Latina Monte di Procida",
    category: "Eventi & Comunità",
    published: true,
    publishedAt: "2026-12-03T10:30:00Z",
    createdAt: "2026-12-03T10:30:00.000Z",
    updatedAt: "2026-12-03T10:30:00.000Z",
  },
  {
    id: "post-ischia-porto-167-anniversario-2021",
    slug: "18-settembre-2021-janara-167-anniversario-apertura-porto-di-ischia",
    title: "18 Settembre 2021: Janara inaugura a vela il 167° anniversario del Porto di Ischia",
    excerpt:
      "Partita a vele spiegate da Monte di Procida il 17 settembre 2021, Janara è stata dopo innumerevoli anni la prima barca a vela a compiere interamente a vela atterraggio, ingresso e ormeggio nel Porto di Ischia per il 167° anniversario dell'approdo borbonico.",
    content: `Il **18 settembre 2021** segna una pagina memorabile nel diario di bordo di **Vela Latina Monte di Procida**: la nostra ammiraglia **Janara** è stata invitata a inaugurare i festeggiamenti per il **167° anniversario dell'apertura al traffico marittimo del Porto di Ischia**, aperto ufficialmente nel 1854 per volere di Ferdinando II di Borbone.

## Da Monte di Procida a Ischia a vele spiegate

La navigazione verso l'isola verde è iniziata il giorno precedente, il **17 settembre 2021**: partita dal porticciolo di **Monte di Procida**, Janara ha solcato il Canale di Procida e raggiunto le acque di Ischia con le **vele spiegate**, preparandosi ad aprire ufficialmente le celebrazioni della giornata successiva.

![La prora di Janara in avvicinamento tra i fanali rosso e verde all'ingresso del Porto di Ischia](/images/ischia-porto-2021/janara-ingresso-canale-porto-ischia.jpg)

## Un ingresso storico interamente a vela

Il momento più suggestivo ed emozionante dell'intera partecipazione si è compiuto all'imboccatura dello storico bacino borbonico: **dopo innumerevoli anni**, e con le dovute autorizzazioni delle autorità marittime, **Janara è stata la prima barca a vela a eseguire interamente a vela tutte le manovre di atterraggio, ingresso e ormeggio all'interno del Porto di Ischia**.

![Janara ormeggiata alla banchina del Porto di Ischia con l'antenna issata e il tricolore al picco](/images/ischia-porto-2021/janara-ormeggio-porto-ischia.jpg)

Una manovra di grande precisione e sensibilità marinaresca, compiuta silenziosamente grazie al solo vento e all'armo tradizionale a vela latina, che ha incantato le **autorità presenti** e i tanti **cittadini ischitani** affacciati lungo la banchina.

![Janara lungo la Riva Destra del Porto di Ischia, ammirata dalle autorità marittime e dai cittadini locali](/images/ischia-porto-2021/janara-riva-destra-autorita-ischia.jpg)

## L'inizio di un'amicizia duratura con Ischia e la Lega Navale

Quella del settembre 2021 non è rimasta un'impresa isolata: a quell'inaugurazione si sono poi succedute **numerose altre partecipazioni** agli appuntamenti del calendario marittimo ischitano, consolidando un legame sincero e duraturo tra Monte di Procida e Ischia.

> La traversata e l'ingresso a vela nel Porto di Ischia del 18 settembre 2021 hanno permesso all'Associazione Vela Latina Monte di Procida di instaurare rapporti cordiali con la comunità ischitana e di stringere un'autentica amicizia e collaborazione con la **Lega Navale** locale.

---

- **Data dell'impresa**: 17–18 settembre 2021 (167° anniversario dell'apertura del Porto di Ischia)
- **Imbarcazione protagonista**: Gozzo tradizionale a vela latina **Janara** — [Scopri la scheda della flotta](/associazione)
- **Archivio e testimonianza**: Documentazione e fotografie a cura del Direttore **Claudio Fasano** (Archivio Storico Vela Latina Monte di Procida)`,
    coverImage: "/images/ischia-porto-2021/janara-equipaggio-costumi-porto-ischia.jpg",
    author: "Archivio Storico Vela Latina",
    category: "Storia & Imprese",
    published: true,
    publishedAt: "2026-12-02T18:00:00Z",
    createdAt: "2026-12-08T18:00:00.000Z",
    updatedAt: "2026-12-08T18:00:00.000Z",
  },
  {
    id: "post-tesori-sommersi-canale-procida-2019",
    slug: "nuovi-tesori-sommersi-nel-canale-di-procida-relitto-colonne",
    title: "Nuovi tesori sommersi nel Canale di Procida: il relitto carico di colonne romane",
    excerpt:
      "Un sopralluogo subacqueo di Vela Latina Monte di Procida riporta all'attenzione un relitto lungo circa venti metri con rocchi di colonne e trabeazioni in marmo d'epoca romana nei fondali del Canale di Procida.",
    content: `Una scoperta affascinante nei fondali dei Campi Flegrei apre uno squarcio sulla storia del mare tra fine Settecento e Ottocento, legandola a doppio filo all'eredità monumentale dell'antica Roma.

Un nuovo sopralluogo condotto dall'**Associazione Vela Latina Monte di Procida** ha consentito di delineare con maggiore precisione un rinvenimento sottomarino già individuato negli anni precedenti nel **Canale di Procida**, rivelando una vicenda ben più complessa di quanto apparisse a un primo sguardo.

## Una nave non romana, ma carica di marmi antichi

In un primo momento, l'osservazione del carico disperso sul fondale — dominato da imponenti elementi architettonici e **colonne in marmo** — aveva fatto ipotizzare che si trattasse di una nave oneraria di età romana.

Analisi più accurate dello scafo, lungo **circa venti metri** e in gran parte ancora insabbiato, hanno invece permesso di attribuire l'imbarcazione a un'epoca più recente: un natante che trasportava materiali antichi di spoglio, probabilmente prelevati da strutture romane dell'area flegrea o già reimpiegati in ville storiche.

> «Nel corso di alcune ricerche che stiamo conducendo sull'individuazione dei relitti di cannoniere affondate nella battaglia del Canale di Procida del 1806, ci siamo imbattuti nuovamente nei resti di una nave che nulla aveva a che fare con le vicende belliche di quel periodo. Il natante affondato, di cui al momento ignoriamo il nome, molto probabilmente depredava il territorio flegreo in cerca di strutture marmoree d'epoca romana di pregio da rivendere come ornamento, forse per arricchire ville nobiliari del sud della Francia, o più semplicemente per ricavare calce per le costruzioni edilizie.» — **Antonio Pugliese**, Presidente di Vela Latina Monte di Procida (dichiarazione al *National Geographic*)

## Il video del sopralluogo subacqueo

Le immagini subacquee dei reperti marmorei ancora adagiati sul relitto — tutti regolarmente segnalati alla competente **Soprintendenza** — sono state documentate nel video girato durante uno dei sopralluoghi dal sub **Franco Lillini** insieme all'archeologo **Gennaro Di Fraia**.

[Colonne nel Canale di Procida — riprese subacquee di Franco Lillini (Archivio Vela Latina Monte di Procida)](https://www.youtube.com/watch?v=udkBhHbNbRA)

Così descrive il sito lo stesso **Franco Lillini**:

> «Si tratta di un'imbarcazione che in un primo tempo si pensava fosse d'età romana; poi successivamente l'analisi dello scafo, lungo circa venti metri e in gran parte ancora insabbiato, ha consentito di datarlo approssimativamente — e non ufficialmente — a un periodo compreso tra la fine del XVIII e l'inizio del XIX secolo. Tra i materiali di spoglio che rappresentavano il carico al momento del naufragio si annoverano due grossi rocchi di colonne e tre trabeazioni in marmo. È molto probabile che fossero destinate a diventare calce per costruzioni o ornamento per abitazioni nobiliari.»

## L'ipotesi del Macellum di Pozzuoli

Tra le ipotesi più suggestive avanzate sul carico sommerso — da sottoporre a rigorose verifiche scientifiche e archeologiche — vi è la possibilità che i **due grandi rocchi di colonne** possano provenire addirittura dal **Macellum di Pozzuoli**.

L'Associazione Vela Latina Monte di Procida ha avviato lo studio di un progetto dedicato alla tutela e all'eventuale recupero dei reperti: un passo che, se dovesse confermare il legame con il celebre monumento puteolano, aprirebbe nuove e preziose prospettive di ricerca sulla storia archeologica dei Campi Flegrei.

---

- **Fonti archivio stampa**: *National Geographic* e [Grande Napoli (16 maggio 2019)](https://grandenapoli.it/nuovi-tesori-sommersi-dal-canale-di-procida-video/)
- **Riprese subacquee**: [Guarda il video su YouTube](https://www.youtube.com/watch?v=udkBhHbNbRA)`,
    coverImage: "/images/tesori-canale-procida/relitto-canale-procida-colonne.png",
    author: "Archivio Storico Vela Latina",
    category: "Archeologia & Mare",
    published: true,
    publishedAt: "2026-12-01T11:00:00Z",
    createdAt: "2026-12-01T11:00:00.000Z",
    updatedAt: "2026-12-01T11:00:00.000Z",
  },
  {
    id: "post-greci-san-montano-2019",
    slug: "greci-a-san-montano-impresa-janara-rai1-paesi-che-vai",
    title: "Greci a San Montano: la traversata di Janara fino a Ischia per Rai 1 «Paesi che vai»",
    excerpt:
      "Il 17 settembre 2019 Janara ha navigato per quasi 6 ore e 32 km da Monte di Procida alla Baia di San Montano a Ischia per raccontare su Rai 1 l'arrivo dei Greci all'Oracolo di Pithecusa.",
    content: `Un'altra impresa memorabile per **Vela Latina Monte di Procida**: il **17 settembre 2019** l'ammiraglia **Janara** ha compiuto la traversata da **Monte di Procida** fino alla splendida **Baia di San Montano**, sull'isola di **Ischia**, lungo una rotta di **quasi 6 ore di navigazione e 32 chilometri** per partecipare alle riprese del programma di **Rai 1 «Paesi che vai»**, condotto da **Livio Leonardi**.

## La rotta di 32 km e l'equipaggio di Janara

A condurre il gozzo tradizionale attraverso il Canale di Procida e fino alla costa nord-occidentale d'Ischia è stato l'equipaggio composto da **Antonio Pugliese** e **Antonio Ramaglia**, con la speciale partecipazione del **Capitano Ciro Spinelli**.

![Il gozzo Janara ormeggiato a vela spiegata nelle acque cristalline della Baia di San Montano a Ischia](/images/greci-san-montano/janara-baia-san-montano.jpg)

Il Capitano Spinelli ha guidato la navigazione per molte ore, tenendo costantemente alto il livello di attenzione e di allegria a bordo grazie a una serie continua di racconti tratti dalla sua lunga, variegata e appassionante carriera sul mare.

## L'arrivo dei Greci all'Oracolo di Pithecusa

Ospiti a bordo di **Janara** e autentiche protagoniste della puntata televisiva — in onda con l'avvio della nuova stagione di *Paesi che vai* — sono state **Cyntia Passeggio**, **Teresa Romeo**, **Simona Scotto Di Carlo** e **Francesca Sincero**.

![Le protagoniste e l'equipaggio in abiti greci antichi per la rievocazione dell'arrivo dei Greci presso l'Oracolo di Pithecusa](/images/greci-san-montano/protagonisti-oracolo-pithecusa.jpg)

Indossando abiti in stile greco antico, le protagoniste hanno interpretato diversi ruoli nella rievocazione scenica dell'**arrivo dei Greci presso l'Oracolo di Pithecusa**, trasformando la cornice naturale della Baia di San Montano e la vela bianca di Janara in un quadro vivo tra storia, mito e tradizione marinara.

## Lavoro di squadra e magia in mare aperto

Dal punto di vista strettamente tecnico-nautico si è trattato di una vera impresa, vista la distanza percorsa in mare aperto. Oltre ai tre uomini di equipaggio in navigazione, è stato fondamentale il supporto logistico a terra assicurato dal **Direttore Claudio Fasano**, da **Michele Amodio** e da **Antonio Gerardo Mancino**.

![Momenti di navigazione e allegria a bordo di Janara durante la traversata di 32 km verso Ischia](/images/greci-san-montano/traversata-a-bordo-janara.jpg)

Durante la traversata il mare ha regalato anche un incontro suggestivo: diversi **pesci rondine** avvistati mentre si libravano sulla superficie dell'acqua lungo la scia del gozzo.

> Una giornata piena di emozione, allegria e amicizia che ricorda come, dietro ogni grande avventura in mare, ci sia tanto lavoro dietro le quinte — spesso invisibile, ma indispensabile. È sempre una squadra a vincere.

---

- **Galleria fotografica completa dell'evento**: [Guarda l'album su Google Foto](https://photos.app.goo.gl/gFyWiAMvhAF4DkT79)
- **Fonte archivio stampa**: [Monte di Procida (18 settembre 2019)](https://www.montediprocida.com/wp/2019/09/greci-a-san-montano-ennesima-impresa-di-vela-latina-monte-di-procida/)`,
    coverImage: "/images/greci-san-montano/gruppo-abiti-greci-baia-san-montano.jpg",
    author: "Archivio Storico Vela Latina",
    category: "Cinema, TV & Imprese",
    published: true,
    publishedAt: "2026-12-01T10:30:00Z",
    createdAt: "2026-12-01T10:30:00.000Z",
    updatedAt: "2026-12-01T10:30:00.000Z",
  },
  {
    id: "post-varo-san-michele-2018",
    slug: "varo-gozzo-san-michele-nabilah-storia-viaggio",
    title: "11 Novembre 2018: il varo del San Michele Arcangelo, la testa del lupo e il «viaggio» d'ulivo",
    excerpt:
      "Costruito negli anni '60 dal Maestro d'ascia Della Ragione a Cappella e riportato all'armo a vela latina: la storia del varo al Nabilah con Pino Aprile e della barra del timone diventata simbolo dell'Associazione.",
    content: `L'**11 novembre 2018** rappresenta una pagina indimenticabile nella storia dell'Associazione Vela Latina Monte di Procida: il ritorno in mare, dopo il restauro, del gozzo tradizionale **San Michele Arcangelo**.

Costruito negli **anni '60** dal **Maestro d'ascia Della Ragione** a **Cappella**, frazione di Monte di Procida, lo scafo è stato sottoposto a un attento lavoro di restauro che ha consentito non solo di salvarne le linee d'acqua originarie, ma anche di **recuperare l'armo tradizionale a vela latina**.

## La testa del lupo: un omaggio alla memoria marinara

Sulla coperta prodiera del San Michele Arcangelo spicca un dettaglio scultoreo unico: una **testa di lupo intagliata nel legno** che funge da fermo al bompresso.

![La testa di lupo intagliata sulla coperta prodiera come fermo al bompresso](/images/san-michele/testa-di-lupo-bompresso.jpg)

Non si tratta di un semplice ornamento, ma di un tributo affettuoso alla storia viva della comunità montese: la testa di lupo è stata scelta per onorare un **vecchio e noto pescatore**, antico proprietario del gozzo, conosciuto da tutti proprio con questo soprannome.

## Il varo al Nabilah e l'incontro culturale con Pino Aprile

Il varo del San Michele Arcangelo, celebrato l'11 novembre 2018 presso la spiaggia del **Nabilah**, non è stato soltanto una festa di mare, ma un vero momento di comunità e di riflessione sulle radici del territorio flegreo e del Mezzogiorno.

![Il battesimo e il varo del gozzo San Michele Arcangelo sulla spiaggia del Nabilah](/images/san-michele/varo-san-michele-battesimo.jpg)

L'appuntamento ha infatti offerto l'occasione per un partecipato **incontro culturale** con la presenza del giornalista e scrittore meridionalista **Pino Aprile**, con il quale da quel giorno è rimasta viva un'intensa e duratura collaborazione.

![L'incontro culturale al Nabilah con lo scrittore e giornalista Pino Aprile](/images/san-michele/incontro-pino-aprile-nabilah.jpg)

## Il «viaggio» in ramo d'ulivo: il simbolo dei neo iscritti

Proprio in occasione del varo è stata presentata la particolare **barra del timone** del San Michele Arcangelo, ricavata da un **ramo di ulivo** nel quale è stata incastonata una **scheggia del Monte San Michele**, luogo in cui la barra fu anche **benedetta**.

> Nel linguaggio marinaro di Monte di Procida la barra del timone prende il nome di *viaggio*: quella del San Michele Arcangelo è diventata il simbolo identitario di Vela Latina Monte di Procida, con cui l'Associazione accoglie in foto tutti i neo iscritti.

![La barra del timone («viaggio») ricavata da un ramo d'ulivo con incastonata la scheggia benedetta del Monte San Michele](/images/san-michele/barra-timone-viaggio-ulivo.jpg)

## Caratteristiche costruttive ufficiali

Le misure originali del gozzo restaurato sono custodite sulla targa incisa su legno che accompagna l'imbarcazione:

![Targa costruttiva incisa su legno del gozzo San Michele Arcangelo](/images/san-michele/targa-caratteristiche-san-michele.jpg)

- **Costruzione**: Anni '60 · Maestro d'ascia Della Ragione (Cappella, Monte di Procida)
- **Lunghezza fuori tutto (F.T.)**: 5,10 m
- **Lunghezza fra perpendicolari (Fra pp.)**: 5,08 m
- **Larghezza baglio massimo (B.M.)**: 1,68 m
- **Altezza albero**: 5,00 m
- **Lunghezza antenna**: 7,30 m

Oggi il **San Michele Arcangelo** continua a navigare nelle acque di Monte di Procida e del Canale di Procida, unendo memoria storica, formazione alla voga tradizionale e percorsi di inclusione sociale. Puoi scoprire la scheda completa dell'imbarcazione nella sezione [La Flotta Storica](/associazione).`,
    coverImage: "/images/san-michele/varo-san-michele-nabilah.jpg",
    author: "Archivio Storico Vela Latina",
    category: "Storia & Flotta",
    published: true,
    publishedAt: "2026-12-01T10:00:00Z",
    createdAt: "2026-12-01T10:00:00.000Z",
    updatedAt: "2026-12-01T10:00:00.000Z",
  },
  {
    id: "post-anima-legno",
    slug: "anima-di-legno-il-segreto-del-gozzo-flegreo",
    title: "L'anima di legno: i segreti costruttivi del gozzo flegreo",
    excerpt:
      "Come i maestri d'ascia montesi intagliavano le ordinate nel rovere e il fasciame nel pino, creando scafi capaci di domare il mare aperto.",
    content: `Nel porticciolo di Acquamorta, il profumo di resina e stoppa di canapa impregnata di pece calda è il profumo della nostra identità.

Il gozzo napoletano-flegreo non nasceva da un disegno al computer, ma dal "garbo", la dima curva in legno che il maestro d'ascia custodiva gelosamente e trasmetteva di padre in figlio. Ogni ordinata di rovere veniva scelta nel bosco seguendo la naturale curvatura del ramo, per garantire una fibra ininterrotta e una robustezza indistruttibile.

Oggi, l'Associazione Vela Latina Monte di Procida custodisce questi saperi orali e li tramanda quotidianamente: ogni restauro a bordo di Janara, San Michele Arcangelo o Quandel è una lezione viva di calafateria e carpenteria navale.`,
    coverImage: "/images/janara-crew.jpeg",
    author: "Antonio Pugliese",
    category: "Cultura & Maestranze",
    published: true,
    publishedAt: "2026-03-15T10:00:00Z",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "post-vento-di-maestro",
    slug: "leggere-il-vento-di-maestro-nel-canale-di-procida",
    title: "Leggere il vento di Maestro nel canale di Procida",
    excerpt:
      "Tra la scogliera di Monte di Procida e la punta di Vivara si genera un corridoio di brezze unico nel Mediterraneo. Ecco come governarlo all'antenna.",
    content: `La vela latina triangolare ha una particolarità unica: non ha boma inferiore orizzontale, ma un'antenna inclinata issata a mezza altezza sull'albero a calcese.

Questo armo arcaico, perfezionato nei secoli dai pescatori e dai mercanti del Mediterraneo, consente di stringere il vento in modo sorprendente se si sa interpretare il gradiente termico tra il canale e la terraferma.

Nel canale di Procida, il vento termico pomeridiano da Maestro si incanala tra le falesie vulcaniche: chi impara a virare coordinando carnao, osti e scotta a Monte di Procida, può governare qualsiasi mare del mondo.`,
    coverImage: "/images/janara-regatta.jpeg",
    author: "Direzione Tecnica Vela Latina",
    category: "Navigazione Tradizionale",
    published: true,
    publishedAt: "2026-04-02T09:30:00Z",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const DEFAULT_COURSES: CourseSession[] = [
  {
    id: "course-voga-primavera-2026",
    courseKey: "voga",
    courseTitle: "Scuola di Voga Tradizionale Flegrea (In Piedi)",
    imageUrl: "/images/museo/museo-3.jpeg",
    startDate: "2026-05-02",
    endDate: "2026-05-30",
    schedule: "Ogni Sabato mattina ore 09:30 – 12:30",
    totalSeats: 12,
    availableSeats: 4,
    status: "in-esaurimento",
    instructor: "Maestri Vogatori Montesi",
    notes: "Uscite a bordo di San Michele Arcangelo e Quandel al porticciolo di Acquamorta.",
    price: "Incluso con tesseramento socio",
    published: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "course-vela-estate-2026",
    courseKey: "vela",
    courseTitle: "Corso di Conduzione & Manovre a Vela Latina",
    imageUrl: "/images/janara-regatta.jpeg",
    startDate: "2026-06-06",
    endDate: "2026-06-27",
    schedule: "Sabato e Domenica ore 15:00 – 19:00",
    totalSeats: 10,
    availableSeats: 7,
    status: "aperte",
    instructor: "Equipaggio Janara",
    notes: "Teoria armo antenna, bordeggio nel canale di Procida e ormeggio tradizionale.",
    price: "Contributo formativo soci",
    published: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "course-rosa-2027",
    courseKey: "rosa",
    courseTitle: "Progetto ROSA · Selezioni Equipaggio Femminile 2027",
    imageUrl: "/images/attivita/equipaggio-rosa.jpeg",
    startDate: "2026-05-16",
    schedule: "Weekend quindicinali",
    totalSeats: 16,
    availableSeats: 5,
    status: "aperte",
    instructor: "Staff Tecnico Nazionale",
    notes: "Preparazione atletica e manovre per Les Voiles Latines di Saint-Tropez 2027.",
    price: "Accesso con candidatura",
    published: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "course-inclusione-continuo",
    courseKey: "inclusione",
    courseTitle: "Inclusione Mare · Laboratorio Voga e Sensi (Centro Serapide)",
    imageUrl: "/images/gozzo-san-michele.jpeg",
    startDate: "2026-05-10",
    schedule: "Giovedì e Sabato mattina su prenotazione",
    totalSeats: 20,
    availableSeats: 12,
    status: "aperte",
    instructor: "Educatori Specializzati & Timonieri",
    notes: "Attività gratuita e solidale per ragazzi con bisogni speciali.",
    price: "Gratuito (Progetto Sociale)",
    published: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const DEFAULT_PROJECTS: ProjectItem[] = [
  {
    id: "proj-01-rosa",
    slug: "progetto-rosa-saint-tropez-2027",
    number: "01",
    title: "Progetto ROSA",
    highlight: "Saint-Tropez 2027 · Equipaggio Femminile",
    category: "Regata Internazionale",
    badge: "Equipaggio Femminile",
    partner: "Campi Flegrei · Rete Partner",
    status: "In Corso",
    timeline: "2026 – 2027",
    location: "Acquamorta & Saint-Tropez (Francia)",
    imageUrl: "/images/attivita/equipaggio-rosa.jpeg",
    description:
      "Formazione del primo equipaggio stabile interamente femminile dell'Associazione. Un percorso intensivo di voga, conduzione di vela latina, manovre d'altura e sicurezza marittima con traguardo fissato a Les Voiles Latines di Saint-Tropez 2027.",
    content: `Il Progetto ROSA rappresenta una delle sfide sportive, umane e culturali più ambiziose intraprese dall'Associazione Vela Latina Monte di Procida. Nato dalla volontà di superare secoli di tradizioni marinare a prevalenza maschile, il cantiere mira a formare il primo equipaggio stabile interamente femminile capace di condurre in sicurezza e con ambizioni di vertice un gozzo a vela latina in mare aperto.

### Il Percorso Tecnico e Atletico
La conduzione di una barca armata a vela latina richiede forza, sincronismo e profonda sensibilità marina. A differenza delle moderne imbarcazioni provviste di verricelli e boma orizzontali, la vela triangolare si governa con l'antenna inclinata sull'albero a calcese, manovrando carnao, osti e scotta a forza di braccia. Il programma del Progetto ROSA include:
- Addestramento alla voga tradizionale in piedi sul gozzo a remi nel porto di Acquamorta, per sviluppare stabilità del baricentro, potenza dorsale e sincronismo di voga.
- Manovre complesse di bordo: issata e ammainata dell'antenna, virata di bordo con passaggio dell'antenna da un lato all'altro dell'albero (imbroglio e cambio mura).
- Navigazione tattica e lettura delle brezze termiche nel Canale di Procida e tra le secche dei Campi Flegrei.
- Sicurezza marittima, nodi tradizionali, primo soccorso e carteggio nautico cartografico.

### L'Obiettivo: Les Voiles Latines di Saint-Tropez 2027
Il traguardo fissato per l'equipaggio è la partecipazione ufficiale a Les Voiles Latines di Saint-Tropez nel maggio 2027, la più prestigiosa rassegna del Mediterraneo. L'equipaggio femminile montese gareggerà a bordo dell'ammiraglia Janara, già vincitrice assoluta dell'edizione 2024, portando in Costa Azzurra il valore della determinazione e della marineria campana.

### Impatto Comunitario e Borse di Studio
Il progetto non si esaurisce nell'agonismo: l'Associazione ha istituito borse formative per giovani ragazze del territorio flegreo e dell'area metropolitana di Napoli, garantendo l'accesso gratuito ai corsi di vela e voga, sostenuto da sponsor etici e dalla rete dei partner territoriali.`,
    published: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "proj-02-americas-cup",
    slug: "americas-cup-napoli-2027",
    number: "02",
    title: "America's Cup Napoli",
    highlight: "Cerimonia d'Apertura · Janara e la Tradizione Flegrea",
    category: "Regata Internazionale",
    badge: "Evento Mondiale",
    partner: "Golfo di Napoli · Regione Campania",
    status: "In Programmazione",
    timeline: "Primavera 2027",
    location: "Golfo di Napoli · Lungomare Caracciolo",
    imageUrl: "/images/attivita/janara-regatta-procida.jpg",
    description:
      "Partecipazione ufficiale programmata con l'ammiraglia Janara alla cerimonia inaugurale dell'America's Cup nel Golfo di Napoli, portando le radici della vela tradizionale tra i colossi della vela moderna.",
    content: `La presenza della vela latina montese nel contesto dell'America's Cup a Napoli rappresenta un ponte simbolico e visivo tra le radici millenarie della marineria mediterranea e l'apice della tecnologia velica contemporanea.

### Il Dialogo tra Legno e Carbonio
Mentre gli AC75 solcano le acque del Golfo volando su foil in fibra di carbonio a oltre 50 nodi di velocità, l'ammiraglia Janara e la flotta storica montese sfileranno con le loro vele triangolari bianche e le carene in legno massello intagliate a mano dai maestri d'ascia di Monte di Procida. È il tributo che la modernità deve alle origini: senza la vela triangolare che permise ai navigatori flegrei e mediterranei di risalire il vento, l'evoluzione della nautica mondiale non sarebbe mai esistita.

### La Parata d'Onore sul Lungomare Caracciolo
In accordo con le istituzioni regionali e il comitato organizzatore, l'Associazione curerà una parata speciale lungo il litorale tra Castel dell'Ovo, Mergellina e Posillipo. L'equipaggio di Janara effettuerà manovre tradizionali a ridosso della costa, offrendo a migliaia di appassionati e delegazioni internazionali una cartolina vivente del Patrimonio Culturale Immateriale della Campania (D.D. n. 239/2020).

### Workshop e Mostra del Mare Aperto
Durante le giornate di regata, presso il Villaggio dell'America's Cup verrà allestito uno spazio divulgativo dedicato alla carpenteria navale campana, con dimostrazioni pratiche di calafateria, nodi storici e modelli in scala del gozzo flegreo.`,
    published: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "proj-03-barcolana",
    slug: "barcolana-lancia-quandel-trieste",
    number: "03",
    title: "Barcolana di Trieste",
    highlight: "La Lancia Quandel al via nel Golfo di Trieste",
    category: "Regata Internazionale",
    badge: "Golfo di Trieste",
    partner: "Società Velica di Barcola e Grignano",
    status: "In Programmazione",
    timeline: "Ottobre 2026",
    location: "Golfo di Trieste",
    imageUrl: "/images/attivita/vele-illuminate-notte.jpeg",
    description:
      "La grande lancia Ludovico Quandel, ex Amerigo Vespucci, sarà schierata sulla linea di partenza del Golfo di Trieste per testimoniare la potenza dell'armo a filucone e della marineria flegrea.",
    content: `La Barcolana di Trieste è la regata con il maggior numero di imbarcazioni iscritte al mondo: oltre 2.000 vele che trasformano il golfo giuliano in una distesa bianca spettacolare. Nel 2026, l'Associazione Vela Latina Monte di Procida porterà sulla linea di partenza la sua barca più imponente: la lancia storica Ludovico Quandel.

### La Lancia Ludovico Quandel del 1968
Lunga oltre 8,5 metri e costruita originariamente nei cantieri dell'Arsenale della Marina Militare per l'addestramento della nave scuola Amerigo Vespucci, la lancia Quandel è stata salvata e armata con una monumentale vela a filucone dall'Associazione. Una barca pesante, potente e marina, concepita sia per la navigazione a vela sia per dieci remi al banco.

### La Sfida nelle Acque dell'Alto Adriatico
Partecipare alla Barcolana richiede una complessa operazione logistica di trasporto stradale eccezionale da Monte di Procida a Trieste e un meticoloso piano di allestimento sul molo Audace. In mare, l'equipaggio montese affronterà le imprevedibili condizioni del Golfo di Trieste, preparandosi sia alle brezze leggere sia ai colpi di Bora, dimostrando la tenuta marina e l'efficacia dell'armo tradizionale di fronte a una platea velica internazionale.

### Fratellanza tra Tirreno e Adriatico
L'iniziativa consolida i legami storici e culturali con i circoli dell'Alto Adriatico, celebrando la marineria d'epoca come bene comune della nazione.`,
    published: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "proj-04-quandel-gaeta",
    slug: "operazione-quandel-monte-di-procida-gaeta",
    number: "04",
    title: "Operazione Quandel",
    highlight: "Monte di Procida ↔ Gaeta · 8ª Edizione",
    category: "Rotte Storiche",
    badge: "8ª Edizione",
    partner: "Marinerie Flegree & Pontine",
    status: "In Corso",
    timeline: "Settembre 2026",
    location: "Tirreno Centrale · Canale di Procida & Golfo di Gaeta",
    imageUrl: "/images/attivita/operazione-quandel-equipaggio.jpg",
    description:
      "Traversata a vela latina in mare aperto che unisce Monte di Procida e Gaeta. Giunta all'8ª edizione, rinnova i secolari scambi commerciali, culturali e nautici tra le due storiche marinerie tirreniche.",
    content: `L'Operazione Quandel è la tradizionale traversata d'altura a vela latina che unisce annualmente il porticciolo di Acquamorta a Monte di Procida con la città marinara di Gaeta. Giunta alla sua ottava edizione, la navigazione rinnova una rotta commerciale e culturale attiva da oltre tre secoli tra le due comunità tirreniche.

### 42 Miglia di Mare Aperto Senza Motore
La rotta attraversa l'intero Golfo di Gaeta e la costa domiziana per una distanza di oltre 42 miglia nautiche. L'equipaggio naviga rigorosamente senza ausilio del motore entrobordo: la barca risponde solo alle manovre delle scotte, alle virate all'antenna e alla saggezza dei marinai nel leggere i cambi di vento tra terra e mare aperto. In caso di bonaccia improvvisa, si armano i lunghi remi di faggio per mantenere l'avanzamento a colpi di voga cadenzata.

### Il Legame Storico con la Famiglia Quandel
L'operazione è intitolata alla memoria di Ludovico Quandel, nobile ufficiale borbonico, parlamentare e figura legata sia alla storia militare di Gaeta sia alle terre di Monte di Procida. La traversata diventa così un atto di rievocazione storiografica viva, in cui la barca in legno diventa archivio galleggiante.

### Gemellaggio e Cerimonia a Gaeta Medievale
All'arrivo nelle acque della base nautica di Gaeta, la flotta viene accolta dalle autorità locali, dalle marinerie pontine e dagli appassionati di nautica d'epoca, suggellando una festa dell'amicizia marittima con scambi enogastronomici flegrei e pontini.`,
    published: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "proj-05-breccia-museo",
    slug: "breccia-museo-itinerario-vulcanico",
    number: "05",
    title: "Breccia Museo",
    highlight: "Itinerario dal Mare · Geologia & Falesie di Tufo",
    category: "Cultura & Scienza",
    badge: "Vulcanologia & Mare",
    partner: "Campi Flegrei · Rete Culturale & Parco Regionale",
    status: "In Corso",
    timeline: "Itinerario Permanente",
    location: "Falesia di Monte di Procida & Acquamorta",
    imageUrl: "/images/attivita/janara-falesia-procida.jpg",
    description:
      "Percorso turistico e scientifico fruibile via mare lungo la costa di Monte di Procida, dedicato alla formazione vulcanica della Breccia Museo e alla geologia millenaria dei Campi Flegrei.",
    content: `La costa di Monte di Procida è uno dei siti vulcanologici e geomorfologici più importanti e spettacolari d'Europa. La cosiddetta 'Breccia Museo' è una straordinaria formazione rocciosa a falesia, generata dal deposito vulcanico dell'Ignimbrite Campana circa 39.000 anni fa, che racchiude al suo interno blocchi di tufo, lave e pomici provenienti da tutte le formazioni geologiche precedenti dei Campi Flegrei.

### La Prospettiva Esclusiva dalla Barca a Vela
La grandiosità di questa parete rocciosa a picco sul mare non è apprezzabile da terra: solo scivolando sull'acqua silenziosamente, senza il rumore e i gas di scarico di un motore a scoppio, è possibile contemplare la policromia degli strati tufacei, le colate piroclastiche e gli anfratti naturali intagliati dal moto ondoso millenario.

### Un Progetto di Turismo Scientifico ed Eco-Sostenibile
In sinergia con vulcanologi, geologi e guide ambientali della Campania, l'Associazione ha strutturato un percorso tematico via mare accessibile a studenti, ricercatori universitari e viaggiatori consapevoli. A bordo dei gozzi storici, i partecipanti imparano contemporaneamente i rudimenti della vela latina e la storia dell'evoluzione tettonica del Mediterraneo.

### Monitoraggio e Tutela della Costa
Durante le uscite scientifiche, gli equipaggi eseguono rilievi fotografici periodici dello stato della falesia per monitorare i fenomeni di erosione costiera e l'impatto del moto ondoso, collaborando attivamente con gli enti di tutela del paesaggio flegreo.`,
    published: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "proj-06-quandel-lab",
    slug: "quandel-lab-archeologia-navale-ricerca",
    number: "06",
    title: "Quandel Lab & Ricerca",
    highlight: "Federico II & Suor Orsola · Studi Idrodinamici",
    category: "Cultura & Scienza",
    badge: "Ricerca Scientifica",
    partner: "Università Federico II & Suor Orsola Benincasa",
    status: "In Corso",
    timeline: "2025 – 2028",
    location: "Laboratori Accademici & Cantiere di Acquamorta",
    imageUrl: "/images/attivita/operazione-quandel-navigazione.jpg",
    description:
      "Sperimentazioni idrodinamiche, archeologia navale e rilievi costieri in collaborazione con l'Università degli Studi di Napoli Federico II, l'Università Suor Orsola Benincasa e il Museo Nazionale di Haifa.",
    content: `Il Quandel Lab è il polo di ricerca scientifica e archeologia navale istituito dall'Associazione Vela Latina Monte di Procida in stretta collaborazione con l'Università degli Studi di Napoli Federico II (Dipartimento di Ingegneria Industriale e Navale), l'Università Suor Orsola Benincasa e il Museo Nazionale Marittimo di Haifa.

### Scansioni Laser 3D e Digital Twin delle Carene
Gli scafi tradizionali in legno flegrei sono stati costruiti per secoli senza piani cartacei formali, affidandosi esclusivamente al 'garbo' (la dima ricurva) e all'occhio esperto del maestro d'ascia. Attraverso rilievi fotogrammetrici ad altissima risoluzione e scansioni laser 3D, il progetto sta digitalizzando le carene di Janara, San Giuda Taddeo, San Michele Arcangelo e Ludovico Quandel, creando i loro 'gemelli digitali' per preservarne le linee d'acqua per i secoli futuri.

### Simulazioni Idrodinamiche CFD
I ricercatori universitari applicano la fluidodinamica computazionale (CFD) per analizzare la resistenza all'avanzamento, l'angolo di scarroccio e la portanza aerodinamica dell'armo a vela latina rispetto alle moderne vele bermudiane. I risultati confermano l'eccezionale efficienza energetica del profilo alare triangolare nelle andature portanti e di bolina larga con brezze costiere.

### Archivio Orale e Formazione delle Nuove Maestranze
Il laboratorio raccoglie inoltre testimonianze video, interviste orali e glossari dialettali marinari dei vecchi maestri d'ascia e calafati montesi, organizzando tirocini formativi per giovani studenti di architettura navale e beni culturali.`,
    published: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "proj-07-inclusione",
    slug: "inclusione-mare-centro-serapide",
    number: "07",
    title: "Inclusione Mare",
    highlight: "Centro Serapide · Voga e Terapia del Mare",
    category: "Inclusione",
    badge: "Impatto Sociale",
    partner: "Centro Serapide & Terzo Settore",
    status: "In Corso",
    timeline: "Iniziativa Permanente",
    location: "Banchina di Acquamorta & Canale di Procida",
    imageUrl: "/images/gozzo-san-michele.jpeg",
    description:
      "Il mare come spazio educativo e terapeutico per bambini e ragazzi con disabilità o bisogni speciali. Attraverso la voga assistita a bordo del San Michele Arcangelo, promuoviamo l'accessibilità reale e il benessere.",
    content: `Il mare è uno straordinario maestro di uguaglianza: a bordo di una barca a remi e a vela, le differenze svaniscono per lasciare spazio alla collaborazione, alla fiducia reciproca e alla gioia della condivisione. 'Inclusione Mare' è il progetto a forte impatto sociale sviluppato dall'Associazione Vela Latina Monte di Procida in collaborazione stabile con il Centro Serapide e le associazioni del Terzo Settore flegreo.

### La Terapia del Mare e del Ritmo
Il progetto offre percorsi continui di voga tradizionale e uscite in mare dedicate a bambini, adolescenti e adulti con disturbi dello spettro autistico, disabilità cognitive e motorie. A bordo della lancia San Michele Arcangelo, appositamente attrezzata per garantire la massima stabilità e sicurezza, i ragazzi impugnano i remi insieme agli istruttori: il ritmo cadenzato della remata stimola la concentrazione, favorisce la regolazione sensoriale e rafforza l'autostima personale.

### Un'Esperienza Multi-Sensoriale Unica
Il contatto diretto con l'acqua salmastra, il suono del vento tra le sartie di canapa, il profumo del legno stagionato e la luce naturale del Canale di Procida offrono stimoli terapeutici profondi, documentati dai neuropsicomotricisti del Centro Serapide che accompagnano costantemente i gruppi durante le uscite.

### Attività Totalmente Gratuita per le Famiglie
Fedele ai propri principi fondativi, l'Associazione garantisce la totale gratuità di tutte le sessioni di Inclusione Mare. Il progetto è finanziato attraverso donazioni private, quote solidali dei soci e il supporto di aziende etiche del territorio campano.`,
    published: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "proj-08-stintino",
    slug: "raduno-nazionale-stintino-pisciotta",
    number: "08",
    title: "Raduno Nazionale Stintino",
    highlight: "Meeting Vela Latina · Sardegna & Cilento",
    category: "Regata Internazionale",
    badge: "Sardegna & Cilento",
    partner: "Comitato Vela Latina Stintino & Circoli Velici",
    status: "Completato",
    timeline: "Edizioni Storiche & Prossimi Raduni",
    location: "Stintino (Sardegna) & Marina di Pisciotta (Cilento)",
    imageUrl: "/images/attivita/premiazione-trofeo-tre-torri.jpeg",
    description:
      "Partecipazione ai raduni della vela latina a Stintino e al Trofeo Tre Torri di Marina di Pisciotta (dove l'equipaggio ha conquistato il prestigioso Trofeo Fair Play e podio di classe).",
    content: `I raduni nazionali della vela latina rappresentano i momenti cardine in cui armatori, marinai e maestri d'ascia di tutta Italia si ritrovano per confrontarsi sul piano sportivo e celebrare l'identità marinara comune. Monte di Procida è da anni protagonista attiva e stimata nei due principali teatri storici del Tirreno: Stintino in Sardegna e Marina di Pisciotta nel Cilento.

### Il Legame con Stintino, Capitale della Vela Latina
Nel mare limpido delle Pelose e dell'Asinara, la flotta flegrea si confronta con le 'lance stintinesi' e i 'gozzi carlofortini'. La partecipazione ai meeting sardi ha permesso di affinare le regolazioni dell'antenna e di condividere le tecniche di taglio e cucitura delle vele in cotone d'Egitto, creando legami indissolubili tra marinai campani e sardi.

### Il Trofeo Fair Play a Marina di Pisciotta
Nel corso delle edizioni del celebre 'Trofeo Tre Torri' nelle acque del Parco Nazionale del Cilento, l'equipaggio di Monte di Procida ha ottenuto non solo piazzamenti sul podio di categoria, ma soprattutto il prestigioso 'Trofeo Fair Play'. Questo riconoscimento speciale premia l'etica della marineria: la disponibilità ad assistere imbarcazioni in difficoltà, la lealtà sul campo di regata e la generosità nel trasmettere le manovre ai più giovani.

### Una Tradizione Viva che Guarda al Futuro
I raduni nazionali non sono sfilate statiche, ma vere competizioni ad armi pari dove la vela latina dimostra la propria vitalità. L'Associazione continua a programmare le proprie trasferte per portare il vessillo di Monte di Procida nei porti storici d'Italia.`,
    published: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export const DEFAULT_ADMIN_USERS: AdminUser[] = [
  {
    id: "user-superadmin",
    email: "admin@velalatinamontediprocida.it",
    passwordHash: "583769397ad37efa4d18e6b876f45b13:2fce22972a7e115a3c67b539a0852ebc12a499f03f13ad1fa9ad2087ed37716b1b8e1a9e13c90abd0c8dd7d8692a2f03643e70f32a345d39eee255944dc4d667",
    name: "Antonio Pugliese (Presidente)",
    role: "superadmin",
    createdAt: "2026-10-07T10:32:32.491Z",
  },
  {
    id: "user-superadmin-maria",
    email: "mariacianniello@gmail.com",
    passwordHash: "80fbdf4a0b5159767733bda5cca23401:624ff493f22a07cef0e8a84ba5c8235cf34e663b6ad453773354f2231f40fe25494d1de03d7e3fc59328cda45d6088e67893ee6f5067d81d038ac4539acf7415",
    name: "Maria Cianniello",
    role: "superadmin",
    createdAt: "2026-11-25T19:12:00.000Z",
  },
  {
    id: "user-segreteria",
    email: "segreteria@velalatinamontediprocida.it",
    passwordHash: "e6db716998c1efa8557abe40bad7f8d1:4ee3c9ab00790d65ee2faa681a62a50c1822d30d866f4eaaa4d6803a19144a009c7ffeb71fbc78375dc27f7f31df1ec264326957fed3d225f3de123058ea381d",
    name: "Segreteria Operativa & Soci",
    role: "segreteria",
    createdAt: "2026-10-14T10:00:00.000Z",
  },
  {
    id: "user-editor",
    email: "comunicazione@velalatinamontediprocida.it",
    passwordHash: "1aac4369ebda5aac16286128b95ab5d8:ed40f9559069d06a2679804a9bf1195aeb70695431c5d163e6e25c7978423e56953584e74372c8688ad1c72919785a81f7958641c468278e25afeb332241072e",
    name: "Ufficio Stampa & Media",
    role: "editor",
    createdAt: "2026-10-14T10:00:00.000Z",
  },
  {
    id: "user-istruttori",
    email: "istruttori@velalatinamontediprocida.it",
    passwordHash: "e9741ec21c78985e7dfd2927ff91666c:ba7fd8a5fb6b864400a156bcdeaf0c04d0d466bf7da41579d2e4eaaea98d90b404cdf41a582c8c336861e476e49bcf9dc6c388c8fc4d34f7d0a80fd1db058789",
    name: "Staff Istruttori & Capibarca",
    role: "istruttore",
    createdAt: "2026-10-14T10:00:00.000Z",
  },
];

/* ==============================================================
   INIZIALIZZAZIONE SCHEMA TABELLE POSTGRESQL (NEON / VERCEL)
============================================================== */

let dbInitPromise: Promise<void> | null = null;

export async function initDb(): Promise<void> {
  if (dbInitPromise) return dbInitPromise;

  dbInitPromise = (async () => {
    if (!DB_URL) {
      // Inizializza file locali di default
      readLocalJson<EventItem[]>("eventi.json", DEFAULT_EVENTS);
      readLocalJson<BlogPost[]>("blog.json", DEFAULT_BLOG_POSTS);
      readLocalJson<CourseSession[]>("corsi.json", DEFAULT_COURSES);
      
      // Sincronizza progetti con dati ricchi e slug
      const existingProjects = readLocalJson<ProjectItem[]>("progetti.json", DEFAULT_PROJECTS);
      const mergedProjects = DEFAULT_PROJECTS.map((def) => {
        const found = existingProjects.find((e) => e.id === def.id);
        if (!found) return def;
        return {
          ...def,
          ...found,
          slug: found.slug || def.slug,
          content: found.content || def.content,
          imageUrl: found.imageUrl || def.imageUrl,
          location: found.location || def.location,
          timeline: found.timeline || def.timeline,
          anagrafica: found.anagrafica || def.anagrafica,
          referente: found.referente || def.referente,
        };
      });
      writeLocalJson<ProjectItem[]>("progetti.json", mergedProjects);

      const users = readLocalJson<AdminUser[]>("users.json", []);
      const updatedUsers = [...users];
      let changed = false;
      for (const defUser of DEFAULT_ADMIN_USERS) {
        if (!updatedUsers.some((u) => u.email.toLowerCase() === defUser.email.toLowerCase())) {
          updatedUsers.push(defUser);
          changed = true;
        }
      }
      if (changed || users.length === 0) {
        writeLocalJson<AdminUser[]>("users.json", updatedUsers.length > 0 ? updatedUsers : DEFAULT_ADMIN_USERS);
      }
      return;
    }

    try {
      const sql = neon(DB_URL);

      // Tabella Utenti Admin
      await sql`
        CREATE TABLE IF NOT EXISTS admin_users (
          id VARCHAR(64) PRIMARY KEY,
          email VARCHAR(255) UNIQUE NOT NULL,
          password_hash TEXT NOT NULL,
          name VARCHAR(255) NOT NULL,
          role VARCHAR(32) NOT NULL DEFAULT 'admin',
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
      `;

      // Tabella Eventi & Palmarès
      await sql`
        CREATE TABLE IF NOT EXISTS eventi (
          id VARCHAR(64) PRIMARY KEY,
          title VARCHAR(255) NOT NULL,
          date VARCHAR(100) NOT NULL,
          location VARCHAR(255) NOT NULL,
          category VARCHAR(64) NOT NULL DEFAULT 'regata',
          badge VARCHAR(100),
          description TEXT NOT NULL,
          image_url TEXT,
          result VARCHAR(100),
          article_slug VARCHAR(255),
          published BOOLEAN NOT NULL DEFAULT true,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
      `;

      // Retrocompatibilità colonna article_slug su tabelle già esistenti
      try {
        await sql`ALTER TABLE eventi ADD COLUMN IF NOT EXISTS article_slug VARCHAR(255);`;
      } catch {
        // Ignora se la colonna esiste già
      }

      // Tabella Articoli Blog / News
      await sql`
        CREATE TABLE IF NOT EXISTS blog_posts (
          id VARCHAR(64) PRIMARY KEY,
          slug VARCHAR(255) UNIQUE NOT NULL,
          title VARCHAR(255) NOT NULL,
          excerpt TEXT NOT NULL,
          content TEXT NOT NULL,
          cover_image TEXT,
          author VARCHAR(255) NOT NULL,
          category VARCHAR(100) NOT NULL DEFAULT 'Cultura & Mare',
          published BOOLEAN NOT NULL DEFAULT true,
          published_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
      `;

      // Tabella Calendario Corsi
      await sql`
        CREATE TABLE IF NOT EXISTS corsi_calendar (
          id VARCHAR(64) PRIMARY KEY,
          course_key VARCHAR(64) NOT NULL,
          course_title VARCHAR(255) NOT NULL,
          start_date VARCHAR(64) NOT NULL,
          end_date VARCHAR(64),
          schedule VARCHAR(255) NOT NULL,
          total_seats INT NOT NULL DEFAULT 10,
          available_seats INT NOT NULL DEFAULT 10,
          status VARCHAR(64) NOT NULL DEFAULT 'aperte',
          instructor VARCHAR(255) NOT NULL,
          notes TEXT,
          price VARCHAR(100),
          image_url TEXT,
          published BOOLEAN NOT NULL DEFAULT true,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
      `;

      try {
        await sql`ALTER TABLE corsi_calendar ADD COLUMN IF NOT EXISTS image_url TEXT;`;
      } catch {}

      // Tabella Progetti Strategici & Cantieri
      await sql`
        CREATE TABLE IF NOT EXISTS progetti (
          id VARCHAR(64) PRIMARY KEY,
          slug VARCHAR(255) UNIQUE,
          number VARCHAR(32) NOT NULL,
          title VARCHAR(255) NOT NULL,
          highlight VARCHAR(255) NOT NULL,
          category VARCHAR(64) NOT NULL DEFAULT 'Regata Internazionale',
          badge VARCHAR(100),
          partner VARCHAR(255) DEFAULT 'Campi Flegrei · Rete Partner',
          status VARCHAR(64) NOT NULL DEFAULT 'In Corso',
          description TEXT NOT NULL,
          content TEXT,
          image_url TEXT,
          location VARCHAR(255),
          timeline VARCHAR(100),
          published BOOLEAN NOT NULL DEFAULT true,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
      `;

      // Retrocompatibilità colonne progetti su tabelle già esistenti
      try {
        await sql`ALTER TABLE progetti ADD COLUMN IF NOT EXISTS slug VARCHAR(255);`;
        await sql`ALTER TABLE progetti ADD COLUMN IF NOT EXISTS content TEXT;`;
        await sql`ALTER TABLE progetti ADD COLUMN IF NOT EXISTS image_url TEXT;`;
        await sql`ALTER TABLE progetti ADD COLUMN IF NOT EXISTS location VARCHAR(255);`;
        await sql`ALTER TABLE progetti ADD COLUMN IF NOT EXISTS timeline VARCHAR(100);`;
        await sql`ALTER TABLE progetti ADD COLUMN IF NOT EXISTS anagrafica JSONB;`;
        await sql`ALTER TABLE progetti ADD COLUMN IF NOT EXISTS referente JSONB;`;
      } catch {
        // Ignora se le colonne esistono già
      }

      // Tabella Iscrizioni e Richieste di Partecipazione
      await sql`
        CREATE TABLE IF NOT EXISTS iscrizioni_richieste (
          id VARCHAR(64) PRIMARY KEY,
          type VARCHAR(32) NOT NULL DEFAULT 'corso',
          name VARCHAR(255) NOT NULL,
          email VARCHAR(255) NOT NULL,
          phone VARCHAR(64),
          item_title VARCHAR(255) NOT NULL,
          experience VARCHAR(100),
          message TEXT,
          data_luogo_nascita VARCHAR(255),
          codice_fiscale VARCHAR(64),
          status VARCHAR(32) NOT NULL DEFAULT 'nuova',
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
      `;

      try {
        await sql`ALTER TABLE iscrizioni_richieste ADD COLUMN IF NOT EXISTS data_luogo_nascita VARCHAR(255);`;
        await sql`ALTER TABLE iscrizioni_richieste ADD COLUMN IF NOT EXISTS codice_fiscale VARCHAR(64);`;
      } catch {}

      // Tabella Soci / Libro Soci Ufficiale
      await sql`
        CREATE TABLE IF NOT EXISTS soci (
          id VARCHAR(64) PRIMARY KEY,
          anno INT NOT NULL,
          progressivo INT,
          nome VARCHAR(255) NOT NULL,
          data_luogo_nascita VARCHAR(255),
          codice_fiscale VARCHAR(64),
          numero_tessera VARCHAR(64),
          quota_contanti VARCHAR(32),
          quota_bonifico VARCHAR(32),
          socio_onorario BOOLEAN DEFAULT false,
          tipologia VARCHAR(100),
          email VARCHAR(255),
          telefono VARCHAR(64),
          data_iscrizione VARCHAR(64),
          metodo_pagamento VARCHAR(32),
          importo_pagato NUMERIC(10, 2),
          note TEXT,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
      `;

      // Allineamento automatico stagione soci: la seconda lista excel corrisponde alla stagione 2026 (non 2024)
      // e rimozione eventuali righe intestazione importate per errore ("Cognome Nome")
      try {
        await sql`DELETE FROM soci WHERE LOWER(TRIM(nome)) = 'cognome nome';`;
        await sql`UPDATE soci SET anno = 2026 WHERE anno = 2024;`;
        await sql`UPDATE soci SET id = REPLACE(id, 'socio-2024-', 'socio-2026-') WHERE id LIKE 'socio-2024-%';`;
      } catch (errMigrate) {
        console.warn("[initDb] Avviso migrazione soci 2024 -> 2026:", errMigrate);
      }

      // Seed & sincronizzazione incrementale Soci da file seed locale (soci.json)
      try {
        const seedSoci = readLocalJson<SocioItem[]>("soci.json", []);
        const statsSoci = await sql`
          SELECT
            count(*) FILTER (WHERE anno = 2026) AS total_2026,
            count(*) FILTER (WHERE anno = 2026 AND NULLIF(TRIM(codice_fiscale), '') IS NOT NULL) AS with_cf_2026,
            count(*) AS total_all
          FROM soci;
        `;
        const totalAll = parseInt(statsSoci[0]?.total_all || "0", 10);
        const total2026 = parseInt(statsSoci[0]?.total_2026 || "0", 10);
        const withCf2026 = parseInt(statsSoci[0]?.with_cf_2026 || "0", 10);

        if (totalAll === 0) {
          for (const s of seedSoci) {
            await sql`
              INSERT INTO soci (id, anno, progressivo, nome, data_luogo_nascita, codice_fiscale, numero_tessera, quota_contanti, quota_bonifico, socio_onorario, tipologia, email, telefono, data_iscrizione, metodo_pagamento, importo_pagato, note, created_at, updated_at)
              VALUES (${s.id}, ${s.anno}, ${s.progressivo || null}, ${s.nome}, ${s.dataLuogoNascita || null}, ${s.codiceFiscale || null}, ${s.numeroTessera ? String(s.numeroTessera) : null}, ${s.quotaContanti ? String(s.quotaContanti) : null}, ${s.quotaBonifico ? String(s.quotaBonifico) : null}, ${Boolean(s.socioOnorario)}, ${s.tipologia || 'Socio Ordinario'}, ${s.email || null}, ${s.telefono || null}, ${s.dataIscrizione || null}, ${s.metodoPagamento || null}, ${s.importoPagato ?? null}, ${s.note || null}, ${s.createdAt || new Date().toISOString()}, ${s.updatedAt || new Date().toISOString()})
              ON CONFLICT (id) DO NOTHING;
            `;
          }
        } else if (total2026 < 92 || withCf2026 < 22) {
          // Sincronizza solo record mancanti o arricchiti dalle schede PDF 2026 (preservando eventuali modifiche manuali)
          const toSync =
            total2026 < 92
              ? seedSoci.filter((s) => s.anno === 2026 || s.id === "socio-2023-72")
              : seedSoci.filter(
                  (s) =>
                    Boolean(s.codiceFiscale || s.email || s.telefono || s.note) ||
                    s.id === "socio-2026-72" ||
                    s.id === "socio-2026-69" ||
                    s.id === "socio-2023-72"
                );
          // Esegui in batch paralleli da 10 per minimizzare la latenza su cold start serverless
          for (let i = 0; i < toSync.length; i += 10) {
            const batch = toSync.slice(i, i + 10);
            await Promise.all(
              batch.map(
                (s) => sql`
                  INSERT INTO soci (id, anno, progressivo, nome, data_luogo_nascita, codice_fiscale, numero_tessera, quota_contanti, quota_bonifico, socio_onorario, tipologia, email, telefono, data_iscrizione, metodo_pagamento, importo_pagato, note, created_at, updated_at)
                  VALUES (${s.id}, ${s.anno}, ${s.progressivo || null}, ${s.nome}, ${s.dataLuogoNascita || null}, ${s.codiceFiscale || null}, ${s.numeroTessera ? String(s.numeroTessera) : null}, ${s.quotaContanti ? String(s.quotaContanti) : null}, ${s.quotaBonifico ? String(s.quotaBonifico) : null}, ${Boolean(s.socioOnorario)}, ${s.tipologia || 'Socio Ordinario'}, ${s.email || null}, ${s.telefono || null}, ${s.dataIscrizione || null}, ${s.metodoPagamento || null}, ${s.importoPagato ?? null}, ${s.note || null}, ${s.createdAt || new Date().toISOString()}, ${s.updatedAt || new Date().toISOString()})
                  ON CONFLICT (id) DO UPDATE SET
                    nome = CASE
                      WHEN soci.nome IN ('Liardo Ciro Bruno', 'Scotto di Fasano Caludio', 'Massa  Michele Pio') THEN EXCLUDED.nome
                      ELSE soci.nome
                    END,
                    data_luogo_nascita = CASE
                      WHEN NULLIF(TRIM(soci.data_luogo_nascita), '') IS NULL
                        OR soci.data_luogo_nascita IN ('24530', '12.3.1956')
                        OR (EXCLUDED.codice_fiscale IS NOT NULL AND NULLIF(TRIM(soci.codice_fiscale), '') IS NULL)
                      THEN COALESCE(EXCLUDED.data_luogo_nascita, soci.data_luogo_nascita)
                      ELSE soci.data_luogo_nascita
                    END,
                    codice_fiscale = COALESCE(NULLIF(TRIM(soci.codice_fiscale), ''), EXCLUDED.codice_fiscale),
                    email = COALESCE(NULLIF(TRIM(soci.email), ''), EXCLUDED.email),
                    telefono = COALESCE(NULLIF(TRIM(soci.telefono), ''), EXCLUDED.telefono),
                    note = COALESCE(NULLIF(TRIM(soci.note), ''), EXCLUDED.note),
                    importo_pagato = COALESCE(soci.importo_pagato, EXCLUDED.importo_pagato),
                    data_iscrizione = CASE
                      WHEN NULLIF(TRIM(soci.data_iscrizione), '') IS NULL OR soci.data_iscrizione = '2026-01-01'
                      THEN COALESCE(EXCLUDED.data_iscrizione, soci.data_iscrizione)
                      ELSE soci.data_iscrizione
                    END;
                `
              )
            );
          }
        }
      } catch (errSoci) {
        console.warn("[initDb] Avviso seed/sync soci:", errSoci);
      }

      // Assicura la presenza degli utenti per ciascun ruolo
      for (const u of DEFAULT_ADMIN_USERS) {
        const found = await sql`SELECT id FROM admin_users WHERE LOWER(email) = LOWER(${u.email}) LIMIT 1;`;
        if (found.length === 0) {
          await sql`
            INSERT INTO admin_users (id, email, password_hash, name, role)
            VALUES (${u.id}, ${u.email}, ${u.passwordHash}, ${u.name}, ${u.role});
          `;
        }
      }

      // Seed Eventi se vuota + sincronizzazione idempotente eventi editoriali aggiunti
      const existingEvents = await sql`SELECT count(*) FROM eventi;`;
      if (parseInt(existingEvents[0].count) === 0) {
        for (const evt of DEFAULT_EVENTS) {
          await sql`
            INSERT INTO eventi (id, title, date, location, category, badge, description, image_url, result, article_slug, published)
            VALUES (${evt.id}, ${evt.title}, ${evt.date}, ${evt.location}, ${evt.category}, ${evt.badge || null}, ${evt.description}, ${evt.imageUrl || null}, ${evt.result || null}, ${evt.articleSlug || null}, ${evt.published})
            ON CONFLICT (id) DO NOTHING;
          `;
        }
      } else {
        const editorialEventIds = [
          "evt-varo-san-michele-2018",
          "evt-assemblea-soci-chiar-di-luna-2026",
          "evt-ischia-porto-167-anniversario-2021",
        ];
        for (const eventId of editorialEventIds) {
          const evt = DEFAULT_EVENTS.find((e) => e.id === eventId);
          if (evt) {
            await sql`
              INSERT INTO eventi (id, title, date, location, category, badge, description, image_url, result, article_slug, published)
              VALUES (${evt.id}, ${evt.title}, ${evt.date}, ${evt.location}, ${evt.category}, ${evt.badge || null}, ${evt.description}, ${evt.imageUrl || null}, ${evt.result || null}, ${evt.articleSlug || null}, ${evt.published})
              ON CONFLICT (id) DO NOTHING;
            `;
          }
        }
      }

      // Seed Blog se vuota + sincronizzazione idempotente articoli storici aggiunti
      const existingPosts = await sql`SELECT count(*) FROM blog_posts;`;
      if (parseInt(existingPosts[0].count) === 0) {
        for (const p of DEFAULT_BLOG_POSTS) {
          await sql`
            INSERT INTO blog_posts (id, slug, title, excerpt, content, cover_image, author, category, published, published_at)
            VALUES (${p.id}, ${p.slug}, ${p.title}, ${p.excerpt}, ${p.content}, ${p.coverImage || null}, ${p.author}, ${p.category}, ${p.published}, ${p.publishedAt})
            ON CONFLICT DO NOTHING;
          `;
        }
      } else {
        const editorialPostIds = [
          "post-varo-san-michele-2018",
          "post-greci-san-montano-2019",
          "post-tesori-sommersi-canale-procida-2019",
          "post-assemblea-soci-chiar-di-luna-2026",
          "post-ischia-porto-167-anniversario-2021",
        ];
        for (const postId of editorialPostIds) {
          const post = DEFAULT_BLOG_POSTS.find((p) => p.id === postId);
          if (post) {
            await sql`
              INSERT INTO blog_posts (id, slug, title, excerpt, content, cover_image, author, category, published, published_at)
              VALUES (${post.id}, ${post.slug}, ${post.title}, ${post.excerpt}, ${post.content}, ${post.coverImage || null}, ${post.author}, ${post.category}, ${post.published}, ${post.publishedAt})
              ON CONFLICT DO NOTHING;
            `;
          }
        }
      }

      // Seed Corsi se vuota
      const existingCourses = await sql`SELECT count(*) FROM corsi_calendar;`;
      if (parseInt(existingCourses[0].count) === 0) {
        for (const c of DEFAULT_COURSES) {
          await sql`
            INSERT INTO corsi_calendar (id, course_key, course_title, start_date, end_date, schedule, total_seats, available_seats, status, instructor, notes, price, published)
            VALUES (${c.id}, ${c.courseKey}, ${c.courseTitle}, ${c.startDate}, ${c.endDate || null}, ${c.schedule}, ${c.totalSeats}, ${c.availableSeats}, ${c.status}, ${c.instructor}, ${c.notes || null}, ${c.price || null}, ${c.published});
          `;
        }
      }

      // Seed / Sincronizzazione Progetti con slug e contenuti completi
      for (const pr of DEFAULT_PROJECTS) {
        await sql`
          INSERT INTO progetti (id, slug, number, title, highlight, category, badge, partner, status, description, content, image_url, location, timeline, published)
          VALUES (${pr.id}, ${pr.slug}, ${pr.number}, ${pr.title}, ${pr.highlight}, ${pr.category}, ${pr.badge || null}, ${pr.partner || null}, ${pr.status}, ${pr.description}, ${pr.content || null}, ${pr.imageUrl || null}, ${pr.location || null}, ${pr.timeline || null}, ${pr.published})
          ON CONFLICT (id) DO UPDATE SET
            slug = COALESCE(progetti.slug, EXCLUDED.slug),
            content = COALESCE(progetti.content, EXCLUDED.content),
            image_url = CASE 
              WHEN NULLIF(TRIM(progetti.image_url), '') IS NOT NULL THEN progetti.image_url 
              ELSE EXCLUDED.image_url 
            END,
            location = COALESCE(progetti.location, EXCLUDED.location),
            timeline = COALESCE(progetti.timeline, EXCLUDED.timeline);
        `;
      }
    } catch (err) {
      console.error("[initDb] Avviso: connessione database durante build/avvio:", err);
    }
  })();

  return dbInitPromise;
}

/* ==============================================================
   REPOSITORIES (EVENTI, BLOG, CORSI, AUTH)
============================================================== */

// --- EVENTI ---
export const EventsRepo = {
  async getAll(publishedOnly = false): Promise<EventItem[]> {
    if (!DB_URL) {
      const items = readLocalJson<EventItem[]>("eventi.json", DEFAULT_EVENTS);
      return publishedOnly ? items.filter((i) => i.published) : items;
    }
    try {
      const sql = neon(DB_URL);
      const rows = publishedOnly
        ? await sql`SELECT * FROM eventi WHERE published = true ORDER BY created_at DESC;`
        : await sql`SELECT * FROM eventi ORDER BY created_at DESC;`;

      return rows.map((r) => ({
        id: r.id,
        title: r.title,
        date: r.date,
        location: r.location,
        category: r.category,
        badge: r.badge || undefined,
        description: r.description,
        imageUrl: r.image_url || undefined,
        result: r.result || undefined,
        articleSlug: r.article_slug || undefined,
        published: Boolean(r.published),
        createdAt: r.created_at,
        updatedAt: r.updated_at,
      }));
    } catch (err) {
      console.error("[EventsRepo.getAll] Errore DB Neon, uso fallback statico:", err);
      const items = DEFAULT_EVENTS;
      return publishedOnly ? items.filter((i) => i.published) : items;
    }
  },

  async getById(id: string): Promise<EventItem | null> {
    if (!DB_URL) {
      const items = readLocalJson<EventItem[]>("eventi.json", DEFAULT_EVENTS);
      return items.find((i) => i.id === id) || null;
    }
    const sql = neon(DB_URL);
    const rows = await sql`SELECT * FROM eventi WHERE id = ${id} LIMIT 1;`;
    if (rows.length === 0) return null;
    const r = rows[0];
    return {
      id: r.id,
      title: r.title,
      date: r.date,
      location: r.location,
      category: r.category,
      badge: r.badge || undefined,
      description: r.description,
      imageUrl: r.image_url || undefined,
      result: r.result || undefined,
      articleSlug: r.article_slug || undefined,
      published: Boolean(r.published),
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    };
  },

  async save(event: Omit<EventItem, "createdAt" | "updatedAt">): Promise<EventItem> {
    const now = new Date().toISOString();
    if (!DB_URL) {
      const items = readLocalJson<EventItem[]>("eventi.json", DEFAULT_EVENTS);
      const existingIdx = items.findIndex((i) => i.id === event.id);
      let saved: EventItem;
      if (existingIdx >= 0) {
        saved = { ...items[existingIdx], ...event, updatedAt: now };
        items[existingIdx] = saved;
      } else {
        saved = { ...event, createdAt: now, updatedAt: now };
        items.unshift(saved);
      }
      writeLocalJson<EventItem[]>("eventi.json", items);
      return saved;
    }
    const sql = neon(DB_URL);
    await sql`
      INSERT INTO eventi (id, title, date, location, category, badge, description, image_url, result, article_slug, published, updated_at)
      VALUES (${event.id}, ${event.title}, ${event.date}, ${event.location}, ${event.category}, ${event.badge || null}, ${event.description}, ${event.imageUrl || null}, ${event.result || null}, ${event.articleSlug || null}, ${event.published}, ${now})
      ON CONFLICT (id) DO UPDATE SET
        title = EXCLUDED.title,
        date = EXCLUDED.date,
        location = EXCLUDED.location,
        category = EXCLUDED.category,
        badge = EXCLUDED.badge,
        description = EXCLUDED.description,
        image_url = EXCLUDED.image_url,
        result = EXCLUDED.result,
        article_slug = EXCLUDED.article_slug,
        published = EXCLUDED.published,
        updated_at = EXCLUDED.updated_at;
    `;
    return (await this.getById(event.id))!;
  },

  async delete(id: string): Promise<boolean> {
    if (!DB_URL) {
      const items = readLocalJson<EventItem[]>("eventi.json", DEFAULT_EVENTS);
      const filtered = items.filter((i) => i.id !== id);
      writeLocalJson<EventItem[]>("eventi.json", filtered);
      return true;
    }
    const sql = neon(DB_URL);
    await sql`DELETE FROM eventi WHERE id = ${id};`;
    return true;
  },
};

// --- BLOG ---
export const BlogRepo = {
  async getAll(publishedOnly = false): Promise<BlogPost[]> {
    if (!DB_URL) {
      const items = readLocalJson<BlogPost[]>("blog.json", DEFAULT_BLOG_POSTS);
      return publishedOnly ? items.filter((i) => i.published) : items;
    }
    try {
      const sql = neon(DB_URL);
      const rows = publishedOnly
        ? await sql`SELECT * FROM blog_posts WHERE published = true ORDER BY published_at DESC;`
        : await sql`SELECT * FROM blog_posts ORDER BY created_at DESC;`;

      return rows.map((r) => ({
        id: r.id,
        slug: r.slug,
        title: r.title,
        excerpt: r.excerpt,
        content: r.content,
        coverImage: r.cover_image || undefined,
        author: r.author,
        category: r.category,
        published: Boolean(r.published),
        publishedAt: r.published_at,
        createdAt: r.created_at,
        updatedAt: r.updated_at,
      }));
    } catch (err) {
      console.error("[BlogRepo.getAll] Errore DB Neon, uso fallback statico:", err);
      const items = DEFAULT_BLOG_POSTS;
      return publishedOnly ? items.filter((i) => i.published) : items;
    }
  },

  async getBySlug(slug: string): Promise<BlogPost | null> {
    if (!DB_URL) {
      const items = readLocalJson<BlogPost[]>("blog.json", DEFAULT_BLOG_POSTS);
      return items.find((i) => i.slug === slug) || null;
    }
    const sql = neon(DB_URL);
    const rows = await sql`SELECT * FROM blog_posts WHERE slug = ${slug} LIMIT 1;`;
    if (rows.length === 0) return null;
    const r = rows[0];
    return {
      id: r.id,
      slug: r.slug,
      title: r.title,
      excerpt: r.excerpt,
      content: r.content,
      coverImage: r.cover_image || undefined,
      author: r.author,
      category: r.category,
      published: Boolean(r.published),
      publishedAt: r.published_at,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    };
  },

  async save(post: Omit<BlogPost, "createdAt" | "updatedAt">): Promise<BlogPost> {
    const now = new Date().toISOString();
    if (!DB_URL) {
      const items = readLocalJson<BlogPost[]>("blog.json", DEFAULT_BLOG_POSTS);
      const existingIdx = items.findIndex((i) => i.id === post.id);
      let saved: BlogPost;
      if (existingIdx >= 0) {
        saved = { ...items[existingIdx], ...post, updatedAt: now };
        items[existingIdx] = saved;
      } else {
        saved = { ...post, createdAt: now, updatedAt: now };
        items.unshift(saved);
      }
      writeLocalJson<BlogPost[]>("blog.json", items);
      return saved;
    }
    const sql = neon(DB_URL);
    await sql`
      INSERT INTO blog_posts (id, slug, title, excerpt, content, cover_image, author, category, published, published_at, updated_at)
      VALUES (${post.id}, ${post.slug}, ${post.title}, ${post.excerpt}, ${post.content}, ${post.coverImage || null}, ${post.author}, ${post.category}, ${post.published}, ${post.publishedAt || now}, ${now})
      ON CONFLICT (id) DO UPDATE SET
        slug = EXCLUDED.slug,
        title = EXCLUDED.title,
        excerpt = EXCLUDED.excerpt,
        content = EXCLUDED.content,
        cover_image = EXCLUDED.cover_image,
        author = EXCLUDED.author,
        category = EXCLUDED.category,
        published = EXCLUDED.published,
        published_at = EXCLUDED.published_at,
        updated_at = EXCLUDED.updated_at;
    `;
    return (await this.getBySlug(post.slug))!;
  },

  async delete(id: string): Promise<boolean> {
    if (!DB_URL) {
      const items = readLocalJson<BlogPost[]>("blog.json", DEFAULT_BLOG_POSTS);
      writeLocalJson<BlogPost[]>("blog.json", items.filter((i) => i.id !== id));
      return true;
    }
    const sql = neon(DB_URL);
    await sql`DELETE FROM blog_posts WHERE id = ${id};`;
    return true;
  },
};

// --- CORSI CALENDAR ---
export const CoursesRepo = {
  async getAll(publishedOnly = false): Promise<CourseSession[]> {
    if (!DB_URL) {
      const items = readLocalJson<CourseSession[]>("corsi.json", DEFAULT_COURSES);
      return publishedOnly ? items.filter((i) => i.published) : items;
    }
    try {
      const sql = neon(DB_URL);
      const rows = publishedOnly
        ? await sql`SELECT * FROM corsi_calendar WHERE published = true ORDER BY start_date ASC;`
        : await sql`SELECT * FROM corsi_calendar ORDER BY start_date ASC;`;

      return rows.map((r) => ({
        id: r.id,
        courseKey: r.course_key,
        courseTitle: r.course_title,
        startDate: r.start_date,
        endDate: r.end_date || undefined,
        schedule: r.schedule,
        totalSeats: r.total_seats,
        availableSeats: r.available_seats,
        status: r.status,
        instructor: r.instructor,
        notes: r.notes || undefined,
        price: r.price || undefined,
        imageUrl: r.image_url || undefined,
        published: Boolean(r.published),
        createdAt: r.created_at,
        updatedAt: r.updated_at,
      }));
    } catch (err) {
      console.error("[CoursesRepo.getAll] Errore DB Neon, uso fallback statico:", err);
      const items = DEFAULT_COURSES;
      return publishedOnly ? items.filter((i) => i.published) : items;
    }
  },

  async save(session: Omit<CourseSession, "createdAt" | "updatedAt">): Promise<CourseSession> {
    const now = new Date().toISOString();
    if (!DB_URL) {
      const items = readLocalJson<CourseSession[]>("corsi.json", DEFAULT_COURSES);
      const existingIdx = items.findIndex((i) => i.id === session.id);
      let saved: CourseSession;
      if (existingIdx >= 0) {
        saved = { ...items[existingIdx], ...session, updatedAt: now };
        items[existingIdx] = saved;
      } else {
        saved = { ...session, createdAt: now, updatedAt: now };
        items.push(saved);
      }
      writeLocalJson<CourseSession[]>("corsi.json", items);
      return saved;
    }
    const sql = neon(DB_URL);
    await sql`
      INSERT INTO corsi_calendar (id, course_key, course_title, start_date, end_date, schedule, total_seats, available_seats, status, instructor, notes, price, image_url, published, updated_at)
      VALUES (${session.id}, ${session.courseKey}, ${session.courseTitle}, ${session.startDate}, ${session.endDate || null}, ${session.schedule}, ${session.totalSeats}, ${session.availableSeats}, ${session.status}, ${session.instructor}, ${session.notes || null}, ${session.price || null}, ${session.imageUrl || null}, ${session.published}, ${now})
      ON CONFLICT (id) DO UPDATE SET
        course_key = EXCLUDED.course_key,
        course_title = EXCLUDED.course_title,
        start_date = EXCLUDED.start_date,
        end_date = EXCLUDED.end_date,
        schedule = EXCLUDED.schedule,
        total_seats = EXCLUDED.total_seats,
        available_seats = EXCLUDED.available_seats,
        status = EXCLUDED.status,
        instructor = EXCLUDED.instructor,
        notes = EXCLUDED.notes,
        price = EXCLUDED.price,
        image_url = EXCLUDED.image_url,
        published = EXCLUDED.published,
        updated_at = EXCLUDED.updated_at;
    `;
    const all = await this.getAll();
    return all.find((c) => c.id === session.id)!;
  },

  async delete(id: string): Promise<boolean> {
    if (!DB_URL) {
      const items = readLocalJson<CourseSession[]>("corsi.json", DEFAULT_COURSES);
      writeLocalJson<CourseSession[]>("corsi.json", items.filter((i) => i.id !== id));
      return true;
    }
    const sql = neon(DB_URL);
    await sql`DELETE FROM corsi_calendar WHERE id = ${id};`;
    return true;
  },
};

// --- AUTH / UTENTI ---
export const UsersRepo = {
  async findByEmail(email: string): Promise<AdminUser | null> {
    if (!DB_URL) {
      const users = readLocalJson<AdminUser[]>("users.json", []);
      return users.find((u) => u.email.toLowerCase() === email.toLowerCase()) || null;
    }
    const sql = neon(DB_URL);
    const rows = await sql`SELECT * FROM admin_users WHERE LOWER(email) = LOWER(${email}) LIMIT 1;`;
    if (rows.length === 0) return null;
    const r = rows[0];
    return {
      id: r.id,
      email: r.email,
      passwordHash: r.password_hash,
      name: r.name,
      role: r.role,
      createdAt: r.created_at,
    };
  },

  async updatePassword(email: string, newHash: string): Promise<boolean> {
    if (!DB_URL) {
      const users = readLocalJson<AdminUser[]>("users.json", []);
      const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
      if (!user) return false;
      user.passwordHash = newHash;
      writeLocalJson<AdminUser[]>("users.json", users);
      return true;
    }
    const sql = neon(DB_URL);
    await sql`UPDATE admin_users SET password_hash = ${newHash} WHERE LOWER(email) = LOWER(${email});`;
    return true;
  },
};

// --- PROGETTI STRATEGICI ---
export const ProjectsRepo = {
  async getAll(publishedOnly = false): Promise<ProjectItem[]> {
    if (!DB_URL) {
      const items = readLocalJson<ProjectItem[]>("progetti.json", DEFAULT_PROJECTS);
      const filtered = publishedOnly ? items.filter((i) => i.published) : items;
      return filtered.sort((a, b) => a.number.localeCompare(b.number));
    }
    try {
      const sql = neon(DB_URL);
      const rows = publishedOnly
        ? await sql`SELECT * FROM progetti WHERE published = true ORDER BY number ASC;`
        : await sql`SELECT * FROM progetti ORDER BY number ASC;`;

      return rows.map((r) => ({
        id: r.id,
        slug: r.slug || r.id,
        number: r.number,
        title: r.title,
        highlight: r.highlight,
        category: r.category as ProjectItem["category"],
        badge: r.badge || undefined,
        partner: r.partner || undefined,
        status: (r.status || "In Corso") as ProjectItem["status"],
        description: r.description,
        content: r.content || undefined,
        imageUrl: r.image_url || undefined,
        location: r.location || undefined,
        timeline: r.timeline || undefined,
        published: Boolean(r.published),
        createdAt: r.created_at,
        updatedAt: r.updated_at,
        anagrafica: r.anagrafica || undefined,
        referente: r.referente || undefined,
      }));
    } catch (err) {
      console.error("[ProjectsRepo.getAll] Errore DB Neon, uso fallback statico:", err);
      const items = DEFAULT_PROJECTS;
      const filtered = publishedOnly ? items.filter((i) => i.published) : items;
      return filtered.sort((a, b) => a.number.localeCompare(b.number));
    }
  },

  async getById(id: string): Promise<ProjectItem | null> {
    if (!DB_URL) {
      const items = readLocalJson<ProjectItem[]>("progetti.json", DEFAULT_PROJECTS);
      return items.find((i) => i.id === id) || null;
    }
    const sql = neon(DB_URL);
    const rows = await sql`SELECT * FROM progetti WHERE id = ${id} LIMIT 1;`;
    if (rows.length === 0) return null;
    const r = rows[0];
    return {
      id: r.id,
      slug: r.slug || r.id,
      number: r.number,
      title: r.title,
      highlight: r.highlight,
      category: r.category as ProjectItem["category"],
      badge: r.badge || undefined,
      partner: r.partner || undefined,
      status: (r.status || "In Corso") as ProjectItem["status"],
      description: r.description,
      content: r.content || undefined,
      imageUrl: r.image_url || undefined,
      location: r.location || undefined,
      timeline: r.timeline || undefined,
      published: Boolean(r.published),
      createdAt: r.created_at,
      updatedAt: r.updated_at,
      anagrafica: r.anagrafica || undefined,
      referente: r.referente || undefined,
    };
  },

  async getBySlug(slug: string): Promise<ProjectItem | null> {
    if (!DB_URL) {
      const items = readLocalJson<ProjectItem[]>("progetti.json", DEFAULT_PROJECTS);
      return items.find((i) => i.slug === slug || i.id === slug) || null;
    }
    try {
      const sql = neon(DB_URL);
      const rows = await sql`SELECT * FROM progetti WHERE slug = ${slug} OR id = ${slug} LIMIT 1;`;
      if (rows.length === 0) return null;
      const r = rows[0];
      return {
        id: r.id,
        slug: r.slug || r.id,
        number: r.number,
        title: r.title,
        highlight: r.highlight,
        category: r.category as ProjectItem["category"],
        badge: r.badge || undefined,
        partner: r.partner || undefined,
        status: (r.status || "In Corso") as ProjectItem["status"],
        description: r.description,
        content: r.content || undefined,
        imageUrl: r.image_url || undefined,
        location: r.location || undefined,
        timeline: r.timeline || undefined,
        published: Boolean(r.published),
        createdAt: r.created_at,
        updatedAt: r.updated_at,
        anagrafica: r.anagrafica || undefined,
        referente: r.referente || undefined,
      };
    } catch (err) {
      console.error("[ProjectsRepo.getBySlug] Errore DB Neon, uso fallback statico:", err);
      return DEFAULT_PROJECTS.find((i) => i.slug === slug || i.id === slug) || null;
    }
  },

  async save(project: Omit<ProjectItem, "createdAt" | "updatedAt">): Promise<ProjectItem> {
    const now = new Date().toISOString();
    const slug =
      project.slug ||
      project.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

    if (!DB_URL) {
      const items = readLocalJson<ProjectItem[]>("progetti.json", DEFAULT_PROJECTS);
      const existingIdx = items.findIndex((i) => i.id === project.id);
      let saved: ProjectItem;
      if (existingIdx >= 0) {
        saved = { ...items[existingIdx], ...project, slug, updatedAt: now };
        items[existingIdx] = saved;
      } else {
        saved = { ...project, slug, createdAt: now, updatedAt: now };
        items.push(saved);
      }
      writeLocalJson<ProjectItem[]>("progetti.json", items);
      return saved;
    }
    const sql = neon(DB_URL);
    await sql`
      INSERT INTO progetti (id, slug, number, title, highlight, category, badge, partner, status, description, content, image_url, location, timeline, published, anagrafica, referente, updated_at)
      VALUES (${project.id}, ${slug}, ${project.number}, ${project.title}, ${project.highlight}, ${project.category}, ${project.badge || null}, ${project.partner || null}, ${project.status}, ${project.description}, ${project.content || null}, ${project.imageUrl || null}, ${project.location || null}, ${project.timeline || null}, ${project.published}, ${project.anagrafica ? JSON.stringify(project.anagrafica) : null}, ${project.referente ? JSON.stringify(project.referente) : null}, ${now})
      ON CONFLICT (id) DO UPDATE SET
        slug = EXCLUDED.slug,
        number = EXCLUDED.number,
        title = EXCLUDED.title,
        highlight = EXCLUDED.highlight,
        category = EXCLUDED.category,
        badge = EXCLUDED.badge,
        partner = EXCLUDED.partner,
        status = EXCLUDED.status,
        description = EXCLUDED.description,
        content = EXCLUDED.content,
        image_url = EXCLUDED.image_url,
        location = EXCLUDED.location,
        timeline = EXCLUDED.timeline,
        published = EXCLUDED.published,
        anagrafica = EXCLUDED.anagrafica,
        referente = EXCLUDED.referente,
        updated_at = EXCLUDED.updated_at;
    `;
    const found = await this.getById(project.id);
    return found!;
  },

  async delete(id: string): Promise<boolean> {
    if (!DB_URL) {
      const items = readLocalJson<ProjectItem[]>("progetti.json", DEFAULT_PROJECTS);
      const filtered = items.filter((i) => i.id !== id);
      writeLocalJson<ProjectItem[]>("progetti.json", filtered);
      return true;
    }
    const sql = neon(DB_URL);
    await sql`DELETE FROM progetti WHERE id = ${id};`;
    return true;
  },
};

/* ==============================================================
   REPOSITORY: ISCRIZIONI & PRENOTAZIONI
============================================================== */
export const BookingsRepo = {
  async getAll(): Promise<BookingRequest[]> {
    if (!DB_URL) {
      const items = readLocalJson<BookingRequest[]>("richieste.json", []);
      return items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
    const sql = neon(DB_URL);
    const rows = await sql`
      SELECT id, type, name, email, phone, item_title, experience, message, data_luogo_nascita, codice_fiscale, status, created_at, updated_at
      FROM iscrizioni_richieste
      ORDER BY created_at DESC;
    `;
    return rows.map((r: any) => ({
      id: r.id,
      type: r.type as "corso" | "tesseramento",
      name: r.name,
      email: r.email,
      phone: r.phone || undefined,
      itemTitle: r.item_title,
      experience: r.experience || undefined,
      message: r.message || undefined,
      dataLuogoNascita: r.data_luogo_nascita || undefined,
      codiceFiscale: r.codice_fiscale || undefined,
      status: r.status as BookingRequest["status"],
      createdAt: r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString(),
      updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : new Date().toISOString(),
    }));
  },

  async getById(id: string): Promise<BookingRequest | null> {
    const all = await this.getAll();
    return all.find((b) => b.id === id) || null;
  },

  async create(data: Omit<BookingRequest, "id" | "createdAt" | "updatedAt">): Promise<BookingRequest> {
    const id = `req-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const now = new Date().toISOString();
    const item: BookingRequest = {
      ...data,
      id,
      status: data.status || "nuova",
      createdAt: now,
      updatedAt: now,
    };

    if (!DB_URL) {
      const items = readLocalJson<BookingRequest[]>("richieste.json", []);
      items.unshift(item);
      writeLocalJson<BookingRequest[]>("richieste.json", items);
      return item;
    }

    const sql = neon(DB_URL);
    await sql`
      INSERT INTO iscrizioni_richieste (id, type, name, email, phone, item_title, experience, message, data_luogo_nascita, codice_fiscale, status, created_at, updated_at)
      VALUES (${id}, ${item.type}, ${item.name}, ${item.email}, ${item.phone || null}, ${item.itemTitle}, ${item.experience || null}, ${item.message || null}, ${item.dataLuogoNascita || null}, ${item.codiceFiscale || null}, ${item.status}, ${now}, ${now});
    `;
    return item;
  },

  async updateStatus(id: string, status: BookingRequest["status"]): Promise<BookingRequest | null> {
    const now = new Date().toISOString();
    if (!DB_URL) {
      const items = readLocalJson<BookingRequest[]>("richieste.json", []);
      const idx = items.findIndex((i) => i.id === id);
      if (idx === -1) return null;
      items[idx].status = status;
      items[idx].updatedAt = now;
      writeLocalJson<BookingRequest[]>("richieste.json", items);
      return items[idx];
    }
    const sql = neon(DB_URL);
    await sql`
      UPDATE iscrizioni_richieste
      SET status = ${status}, updated_at = ${now}
      WHERE id = ${id};
    `;
    return this.getById(id);
  },

  async delete(id: string): Promise<boolean> {
    if (!DB_URL) {
      const items = readLocalJson<BookingRequest[]>("richieste.json", []);
      const filtered = items.filter((i) => i.id !== id);
      writeLocalJson<BookingRequest[]>("richieste.json", filtered);
      return true;
    }
    const sql = neon(DB_URL);
    await sql`DELETE FROM iscrizioni_richieste WHERE id = ${id};`;
    return true;
  },
};

/* ==============================================================
   REPOSITORY: LIBRO SOCI / REGISTRO ISCRITTI
============================================================== */
export const SociRepo = {
  async getAll(anno?: number): Promise<SocioItem[]> {
    if (!DB_URL) {
      const items = readLocalJson<SocioItem[]>("soci.json", []).map((s) =>
        s.anno === 2024 ? { ...s, anno: 2026, id: s.id.replace("socio-2024-", "socio-2026-") } : s
      );
      const filtered = anno ? items.filter((s) => s.anno === anno) : items;
      return filtered.sort((a, b) => {
        if (b.anno !== a.anno) return b.anno - a.anno;
        return (a.progressivo || 9999) - (b.progressivo || 9999);
      });
    }
    try {
      const sql = neon(DB_URL);
      const rows = anno
        ? await sql`SELECT * FROM soci WHERE (anno = ${anno} OR (anno = 2024 AND ${anno} = 2026)) ORDER BY progressivo ASC NULLS LAST, created_at ASC;`
        : await sql`SELECT * FROM soci ORDER BY (CASE WHEN anno = 2024 THEN 2026 ELSE anno END) DESC, progressivo ASC NULLS LAST, created_at ASC;`;

      return rows.map((r: any) => ({
        id: r.id ? String(r.id).replace("socio-2024-", "socio-2026-") : r.id,
        anno: Number(r.anno) === 2024 ? 2026 : Number(r.anno),
        progressivo: r.progressivo ? Number(r.progressivo) : undefined,
        nome: r.nome,
        dataLuogoNascita: r.data_luogo_nascita || undefined,
        codiceFiscale: r.codice_fiscale || undefined,
        numeroTessera: r.numero_tessera || undefined,
        quotaContanti: r.quota_contanti || undefined,
        quotaBonifico: r.quota_bonifico || undefined,
        socioOnorario: Boolean(r.socio_onorario),
        tipologia: r.tipologia || "Socio Ordinario",
        email: r.email || undefined,
        telefono: r.telefono || undefined,
        dataIscrizione: r.data_iscrizione || "",
        metodoPagamento: r.metodo_pagamento || undefined,
        importoPagato: r.importo_pagato ? Number(r.importo_pagato) : undefined,
        note: r.note || undefined,
        createdAt: r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString(),
        updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : new Date().toISOString(),
      }));
    } catch (err) {
      console.error("[SociRepo.getAll] Errore DB Neon, uso fallback:", err);
      const items = readLocalJson<SocioItem[]>("soci.json", []).map((s) =>
        s.anno === 2024 ? { ...s, anno: 2026, id: s.id.replace("socio-2024-", "socio-2026-") } : s
      );
      const filtered = anno ? items.filter((s) => s.anno === anno) : items;
      return filtered.sort((a, b) => {
        if (b.anno !== a.anno) return b.anno - a.anno;
        return (a.progressivo || 9999) - (b.progressivo || 9999);
      });
    }
  },

  async getById(id: string): Promise<SocioItem | null> {
    const all = await this.getAll();
    return all.find((s) => s.id === id) || null;
  },

  async getNextTessera(anno: number): Promise<{ nextProgressivo: number; nextTessera: number }> {
    const list = await this.getAll(anno);
    let maxProgressivo = 0;
    let maxTessera = 0;
    for (const item of list) {
      if (item.progressivo && item.progressivo > maxProgressivo) {
        maxProgressivo = item.progressivo;
      }
      if (item.numeroTessera) {
        const num = parseInt(String(item.numeroTessera), 10);
        if (!isNaN(num) && num > maxTessera) {
          maxTessera = num;
        }
      }
    }

    // Se per l'anno in corso non ci sono ancora tessere, cerca il massimo storico complessivo
    if (maxTessera === 0) {
      const all = await this.getAll();
      for (const item of all) {
        if (item.numeroTessera) {
          const num = parseInt(String(item.numeroTessera), 10);
          if (!isNaN(num) && num > maxTessera) {
            maxTessera = num;
          }
        }
      }
    }

    return {
      nextProgressivo: maxProgressivo + 1,
      nextTessera: maxTessera > 0 ? maxTessera + 1 : maxProgressivo + 1,
    };
  },

  async save(socio: Omit<SocioItem, "id" | "createdAt" | "updatedAt"> & { id?: string; createdAt?: string }): Promise<SocioItem> {
    const now = new Date().toISOString();
    const id = socio.id || `socio-${socio.anno}-${Date.now()}`;
    const createdAt = socio.createdAt || now;

    if (!DB_URL) {
      const items = readLocalJson<SocioItem[]>("soci.json", []);
      const idx = items.findIndex((s) => s.id === id);
      let saved: SocioItem;
      if (idx >= 0) {
        saved = { ...items[idx], ...socio, id, updatedAt: now };
        items[idx] = saved;
      } else {
        saved = { ...socio, id, createdAt, updatedAt: now };
        items.push(saved);
      }
      writeLocalJson<SocioItem[]>("soci.json", items);
      return saved;
    }

    const sql = neon(DB_URL);
    await sql`
      INSERT INTO soci (id, anno, progressivo, nome, data_luogo_nascita, codice_fiscale, numero_tessera, quota_contanti, quota_bonifico, socio_onorario, tipologia, email, telefono, data_iscrizione, metodo_pagamento, importo_pagato, note, created_at, updated_at)
      VALUES (${id}, ${socio.anno}, ${socio.progressivo || null}, ${socio.nome}, ${socio.dataLuogoNascita || null}, ${socio.codiceFiscale || null}, ${socio.numeroTessera ? String(socio.numeroTessera) : null}, ${socio.quotaContanti ? String(socio.quotaContanti) : null}, ${socio.quotaBonifico ? String(socio.quotaBonifico) : null}, ${Boolean(socio.socioOnorario)}, ${socio.tipologia || 'Socio Ordinario'}, ${socio.email || null}, ${socio.telefono || null}, ${socio.dataIscrizione || null}, ${socio.metodoPagamento || null}, ${socio.importoPagato || null}, ${socio.note || null}, ${createdAt}, ${now})
      ON CONFLICT (id) DO UPDATE SET
        anno = EXCLUDED.anno,
        progressivo = EXCLUDED.progressivo,
        nome = EXCLUDED.nome,
        data_luogo_nascita = EXCLUDED.data_luogo_nascita,
        codice_fiscale = EXCLUDED.codice_fiscale,
        numero_tessera = EXCLUDED.numero_tessera,
        quota_contanti = EXCLUDED.quota_contanti,
        quota_bonifico = EXCLUDED.quota_bonifico,
        socio_onorario = EXCLUDED.socio_onorario,
        tipologia = EXCLUDED.tipologia,
        email = EXCLUDED.email,
        telefono = EXCLUDED.telefono,
        data_iscrizione = EXCLUDED.data_iscrizione,
        metodo_pagamento = EXCLUDED.metodo_pagamento,
        importo_pagato = EXCLUDED.importo_pagato,
        note = EXCLUDED.note,
        updated_at = EXCLUDED.updated_at;
    `;
    const found = await this.getById(id);
    return found!;
  },

  async delete(id: string): Promise<boolean> {
    if (!DB_URL) {
      const items = readLocalJson<SocioItem[]>("soci.json", []);
      writeLocalJson<SocioItem[]>("soci.json", items.filter((s) => s.id !== id));
      return true;
    }
    const sql = neon(DB_URL);
    await sql`DELETE FROM soci WHERE id = ${id};`;
    return true;
  },
};

/* ==============================================================
   REPOSITORY: ANAGRAFICA & DOCUMENTI ISTITUZIONALI RUNTS
============================================================== */
export const AnagraficaRepo = {
  async get(): Promise<AnagraficaAssociazione> {
    return readLocalJson<AnagraficaAssociazione>("anagrafica.json", {} as AnagraficaAssociazione);
  },

  async save(data: Partial<AnagraficaAssociazione>): Promise<AnagraficaAssociazione> {
    const current = await this.get();
    const updated: AnagraficaAssociazione = {
      ...current,
      ...data,
      runts: { ...current.runts, ...(data.runts || {}) },
      banca: { ...current.banca, ...(data.banca || {}) },
      presidente: {
        ...current.presidente,
        ...(data.presidente || {}),
        documentoIdentita: {
          ...current.presidente?.documentoIdentita,
          ...(data.presidente?.documentoIdentita || {}),
        },
      },
      consiglioDirettivo: data.consiglioDirettivo || current.consiglioDirettivo || [],
      documenti: data.documenti || current.documenti || [],
      updatedAt: new Date().toISOString(),
    };
    writeLocalJson<AnagraficaAssociazione>("anagrafica.json", updated);
    return updated;
  },

  async addDocument(doc: DocumentoIstituzionale): Promise<AnagraficaAssociazione> {
    const current = await this.get();
    const existing = (current.documenti || []).filter((d) => d.id !== doc.id);
    const updatedDocs = [doc, ...existing];
    return this.save({ documenti: updatedDocs });
  },

  async deleteDocument(id: string): Promise<AnagraficaAssociazione> {
    const current = await this.get();
    const updatedDocs = (current.documenti || []).filter((d) => d.id !== id);
    return this.save({ documenti: updatedDocs });
  },
};

/* ==============================================================
   REPOSITORY: BARCHE (FLOTTA IMBARCAZIONI)
============================================================== */
export const BarcheRepo = {
  async getAll(): Promise<BarcaItem[]> {
    return readLocalJson<BarcaItem[]>("barche.json", []);
  },

  async getById(id: string): Promise<BarcaItem | null> {
    const list = await this.getAll();
    return list.find((b) => b.id === id) || null;
  },

  async save(data: Partial<BarcaItem> & { id?: string; nome: string }): Promise<BarcaItem> {
    const now = new Date().toISOString();
    const list = await this.getAll();
    const id = data.id || `BAR${String(list.length + 1).padStart(3, "0")}`;
    const idx = list.findIndex((b) => b.id === id);

    let saved: BarcaItem;
    if (idx >= 0) {
      saved = { ...list[idx], ...data, id, updatedAt: now } as BarcaItem;
      list[idx] = saved;
    } else {
      saved = {
        id,
        nome: data.nome,
        tipologia: data.tipologia || "Barca a vela Latina",
        owner: data.owner || "Associazione Vela Latina Monte di Procida",
        responsabili: data.responsabili || "Team Vela Latina",
        ormeggio: data.ormeggio || "Darsena comunale di Monte di Procida",
        stato: data.stato || "Operativa",
        assicurazione: data.assicurazione || "Polizza RC Associazione 2026",
        documenti: data.documenti || "Documentazione di bordo",
        dotazioni: data.dotazioni || "Attrezzatura tradizionale completa",
        linkCartella: data.linkCartella || "",
        note: data.note || "",
        createdAt: now,
        updatedAt: now,
      };
      list.push(saved);
    }
    writeLocalJson<BarcaItem[]>("barche.json", list);
    return saved;
  },

  async delete(id: string): Promise<boolean> {
    const list = await this.getAll();
    writeLocalJson<BarcaItem[]>("barche.json", list.filter((b) => b.id !== id));
    return true;
  },
};

/* ==============================================================
   REPOSITORY: MANUTENZIONI BARCHE E ATTREZZATURE
============================================================== */
export const ManutenzioniRepo = {
  async getAll(): Promise<ManutenzioneItem[]> {
    return readLocalJson<ManutenzioneItem[]>("manutenzioni.json", []);
  },

  async getById(id: string): Promise<ManutenzioneItem | null> {
    const list = await this.getAll();
    return list.find((m) => m.id === id) || null;
  },

  async save(data: Partial<ManutenzioneItem> & { id?: string; barcaAttrezzatura: string; intervento: string }): Promise<ManutenzioneItem> {
    const now = new Date().toISOString();
    const list = await this.getAll();
    const id = data.id || `MAN${String(list.length + 1).padStart(3, "0")}`;
    const idx = list.findIndex((m) => m.id === id);

    let saved: ManutenzioneItem;
    if (idx >= 0) {
      saved = { ...list[idx], ...data, id, updatedAt: now } as ManutenzioneItem;
      list[idx] = saved;
    } else {
      saved = {
        id,
        barcaAttrezzatura: data.barcaAttrezzatura,
        tipo: data.tipo || "Ordinaria",
        intervento: data.intervento,
        owner: data.owner || "Susy",
        priorita: data.priorita || "Media",
        stato: data.stato || "Da fare",
        dataPrevista: data.dataPrevista || "",
        dataCompletamento: data.dataCompletamento || "",
        costo: data.costo || "",
        note: data.note || "",
        createdAt: now,
        updatedAt: now,
      };
      list.push(saved);
    }
    writeLocalJson<ManutenzioneItem[]>("manutenzioni.json", list);
    return saved;
  },

  async delete(id: string): Promise<boolean> {
    const list = await this.getAll();
    writeLocalJson<ManutenzioneItem[]>("manutenzioni.json", list.filter((m) => m.id !== id));
    return true;
  },
};

/* ==============================================================
   REPOSITORY: ATTIVITÀ & TASK OPERATIVI (PORTFOLIO PROGETTI & TASKS)
============================================================== */
export const AttivitaRepo = {
  async getPortfolio(): Promise<AttivitaPortfolioItem[]> {
    return readLocalJson<AttivitaPortfolioItem[]>("attivita_progetti.json", []);
  },

  async savePortfolio(data: Partial<AttivitaPortfolioItem> & { id?: string; titolo: string }): Promise<AttivitaPortfolioItem> {
    const now = new Date().toISOString();
    const list = await this.getPortfolio();
    const id = data.id || `PRJ${String(list.length + 1).padStart(3, "0")}`;
    const idx = list.findIndex((p) => p.id === id);

    let saved: AttivitaPortfolioItem;
    if (idx >= 0) {
      saved = { ...list[idx], ...data, id, updatedAt: now } as AttivitaPortfolioItem;
      list[idx] = saved;
    } else {
      saved = {
        id,
        area: data.area || "Attività Generale",
        tipoAttivita: data.tipoAttivita || "Progetto",
        titolo: data.titolo,
        owner: data.owner || "Consiglio Direttivo",
        dataInizio: data.dataInizio || "",
        scadenza: data.scadenza || "",
        stato: data.stato || "Da fare",
        priorita: data.priorita || "Media",
        ricorrenza: data.ricorrenza || "Annuale",
        avanzamento: data.avanzamento || 0,
        descrizione: data.descrizione || "",
        createdAt: now,
        updatedAt: now,
      };
      list.push(saved);
    }
    writeLocalJson<AttivitaPortfolioItem[]>("attivita_progetti.json", list);
    return saved;
  },

  async deletePortfolio(id: string): Promise<boolean> {
    const list = await this.getPortfolio();
    writeLocalJson<AttivitaPortfolioItem[]>("attivita_progetti.json", list.filter((p) => p.id !== id));
    return true;
  },

  async getTasks(): Promise<TaskOperativoItem[]> {
    return readLocalJson<TaskOperativoItem[]>("tasks.json", []);
  },

  async saveTask(data: Partial<TaskOperativoItem> & { id?: string; attivita: string }): Promise<TaskOperativoItem> {
    const now = new Date().toISOString();
    const list = await this.getTasks();
    const id = data.id || `T${String(list.length + 1).padStart(3, "0")}`;
    const idx = list.findIndex((t) => t.id === id);

    let saved: TaskOperativoItem;
    if (idx >= 0) {
      saved = { ...list[idx], ...data, id, updatedAt: now } as TaskOperativoItem;
      list[idx] = saved;
    } else {
      saved = {
        id,
        progettoId: data.progettoId || "PRJ001",
        attivita: data.attivita,
        checklist: data.checklist || [],
        categoria: data.categoria || "Operativa",
        owner: data.owner || "Staff Vela Latina",
        collaboratori: data.collaboratori || "",
        dataInizio: data.dataInizio || "",
        scadenza: data.scadenza || "",
        stato: data.stato || "Da fare",
        priorita: data.priorita || "Media",
        avanzamento: data.avanzamento || 0,
        costoPrevisto: data.costoPrevisto || "",
        note: data.note || "",
        createdAt: now,
        updatedAt: now,
      };
      list.push(saved);
    }
    writeLocalJson<TaskOperativoItem[]>("tasks.json", list);
    return saved;
  },

  async deleteTask(id: string): Promise<boolean> {
    const list = await this.getTasks();
    writeLocalJson<TaskOperativoItem[]>("tasks.json", list.filter((t) => t.id !== id));
    return true;
  },
};

/* ==============================================================
   REPOSITORY: INVENTARIO ATTREZZATURE
============================================================== */
export const InventarioRepo = {
  async getAll(): Promise<InventarioItem[]> {
    return readLocalJson<InventarioItem[]>("inventario.json", []);
  },

  async save(data: Partial<InventarioItem> & { id?: string; oggetto: string }): Promise<InventarioItem> {
    const now = new Date().toISOString();
    const list = await this.getAll();
    const id = data.id || `INV${String(list.length + 1).padStart(3, "0")}`;
    const idx = list.findIndex((i) => i.id === id);

    let saved: InventarioItem;
    if (idx >= 0) {
      saved = { ...list[idx], ...data, id, updatedAt: now } as InventarioItem;
      list[idx] = saved;
    } else {
      saved = {
        id,
        oggetto: data.oggetto,
        categoria: data.categoria || "Generale",
        quantita: data.quantita || "1",
        unita: data.unita || "pz",
        posizione: data.posizione || "Sede Sociale / Darsena",
        responsabile: data.responsabile || "Staff Vela Latina",
        stato: data.stato || "In uso",
        dataAcquisto: data.dataAcquisto || "",
        costo: data.costo || "",
        qrCodeLink: data.qrCodeLink || "",
        fotoLink: data.fotoLink || "",
        note: data.note || "",
        createdAt: now,
        updatedAt: now,
      };
      list.push(saved);
    }
    writeLocalJson<InventarioItem[]>("inventario.json", list);
    return saved;
  },

  async delete(id: string): Promise<boolean> {
    const list = await this.getAll();
    writeLocalJson<InventarioItem[]>("inventario.json", list.filter((i) => i.id !== id));
    return true;
  },
};

/* ==============================================================
   REPOSITORY: ACQUISTI E FORNITORI
============================================================== */
export const AcquistiRepo = {
  async getAll(): Promise<AcquistoItem[]> {
    return readLocalJson<AcquistoItem[]>("acquisti.json", []);
  },

  async save(data: Partial<AcquistoItem> & { id?: string; oggetto: string }): Promise<AcquistoItem> {
    const now = new Date().toISOString();
    const list = await this.getAll();
    const id = data.id || `ACQ${String(list.length + 1).padStart(3, "0")}`;
    const idx = list.findIndex((a) => a.id === id);

    let saved: AcquistoItem;
    if (idx >= 0) {
      saved = { ...list[idx], ...data, id, updatedAt: now } as AcquistoItem;
      list[idx] = saved;
    } else {
      saved = {
        id,
        oggetto: data.oggetto,
        categoria: data.categoria || "Generale",
        quantita: data.quantita || "1",
        priorita: data.priorita || "Alta",
        stato: data.stato || "Da acquistare",
        richiedente: data.richiedente || "Consiglio Direttivo",
        fornitore: data.fornitore || "",
        preventivo: data.preventivo || "",
        costoPrevisto: data.costoPrevisto || "",
        costoEffettivo: data.costoEffettivo || "",
        dataPrevista: data.dataPrevista || "",
        note: data.note || "",
        createdAt: now,
        updatedAt: now,
      };
      list.push(saved);
    }
    writeLocalJson<AcquistoItem[]>("acquisti.json", list);
    return saved;
  },

  async delete(id: string): Promise<boolean> {
    const list = await this.getAll();
    writeLocalJson<AcquistoItem[]>("acquisti.json", list.filter((a) => a.id !== id));
    return true;
  },
};

/* ==============================================================
   REPOSITORY: ACCOUNT DIGITALI E GRUPPI WHATSAPP
============================================================== */
export const AccountRepo = {
  async getAccounts(): Promise<AccountDigitaleItem[]> {
    return readLocalJson<AccountDigitaleItem[]>("account.json", []);
  },

  async saveAccount(data: Partial<AccountDigitaleItem> & { id?: string; servizio: string }): Promise<AccountDigitaleItem> {
    const list = await this.getAccounts();
    const id = data.id || `ACC${String(list.length + 1).padStart(3, "0")}`;
    const idx = list.findIndex((a) => a.id === id);

    let saved: AccountDigitaleItem;
    if (idx >= 0) {
      saved = { ...list[idx], ...data, id } as AccountDigitaleItem;
      list[idx] = saved;
    } else {
      saved = {
        id,
        servizio: data.servizio,
        emailUsername: data.emailUsername || "",
        owner: data.owner || "Associazione Vela Latina",
        amministratori: data.amministratori || [],
        emailRecupero: data.emailRecupero || "",
        telefonoRecupero: data.telefonoRecupero || "",
        statoRevisione: data.statoRevisione || "Attivo",
        note: data.note || "",
      };
      list.push(saved);
    }
    writeLocalJson<AccountDigitaleItem[]>("account.json", list);
    return saved;
  },

  async deleteAccount(id: string): Promise<boolean> {
    const list = await this.getAccounts();
    writeLocalJson<AccountDigitaleItem[]>("account.json", list.filter((a) => a.id !== id));
    return true;
  },

  async getGruppiWhatsApp(): Promise<GruppoWhatsAppItem[]> {
    return readLocalJson<GruppoWhatsAppItem[]>("gruppi_whatsapp.json", []);
  },

  async saveGruppoWhatsApp(data: Partial<GruppoWhatsAppItem> & { id?: string; nome: string }): Promise<GruppoWhatsAppItem> {
    const list = await this.getGruppiWhatsApp();
    const id = data.id || `WA-${String(list.length + 1).padStart(3, "0")}`;
    const idx = list.findIndex((g) => g.id === id);

    let saved: GruppoWhatsAppItem;
    if (idx >= 0) {
      saved = { ...list[idx], ...data, id } as GruppoWhatsAppItem;
      list[idx] = saved;
    } else {
      saved = {
        id,
        icona: data.icona || "whatsapp",
        nome: data.nome,
        funzione: data.funzione || "",
        link: data.link || "",
        amministratori: data.amministratori || [],
      };
      list.push(saved);
    }
    writeLocalJson<GruppoWhatsAppItem[]>("gruppi_whatsapp.json", list);
    return saved;
  },

  async deleteGruppoWhatsApp(id: string): Promise<boolean> {
    const list = await this.getGruppiWhatsApp();
    writeLocalJson<GruppoWhatsAppItem[]>("gruppi_whatsapp.json", list.filter((g) => g.id !== id));
    return true;
  },
};

/* ==============================================================
   REPOSITORY: FUNDRAISING, SPONSOR & BANDI
============================================================== */
export const FundraisingRepo = {
  async getAll(): Promise<FundraisingItem[]> {
    return readLocalJson<FundraisingItem[]>("fundraising.json", []);
  },

  async save(data: Partial<FundraisingItem> & { id?: string; progetto: string }): Promise<FundraisingItem> {
    const now = new Date().toISOString();
    const list = await this.getAll();
    const id = data.id || `FUND${String(list.length + 1).padStart(3, "0")}`;
    const idx = list.findIndex((f) => f.id === id);

    let saved: FundraisingItem;
    if (idx >= 0) {
      saved = { ...list[idx], ...data, id, updatedAt: now } as FundraisingItem;
      list[idx] = saved;
    } else {
      saved = {
        id,
        progetto: data.progetto,
        categoria: data.categoria || "Raccolta fondi",
        descrizione: data.descrizione || "",
        responsabile: data.responsabile || "Consiglio Direttivo",
        stato: data.stato || "Pianificato",
        priorita: data.priorita || "Alta",
        periodo: data.periodo || "Annuale",
        obiettivoEuro: Number(data.obiettivoEuro) || 0,
        raccoltoEuro: Number(data.raccoltoEuro) || 0,
        scadenza: data.scadenza || "",
        note: data.note || "",
        createdAt: now,
        updatedAt: now,
      };
      list.push(saved);
    }
    writeLocalJson<FundraisingItem[]>("fundraising.json", list);
    return saved;
  },

  async delete(id: string): Promise<boolean> {
    const list = await this.getAll();
    writeLocalJson<FundraisingItem[]>("fundraising.json", list.filter((f) => f.id !== id));
    return true;
  },
};

/* ==============================================================
   REPOSITORY: CRUSCOTTO OPERATIVO & PROPOSTE SOFTWARE
============================================================== */
export const CruscottoRepo = {
  async getKPI(): Promise<CruscottoKPI> {
    const [portfolio, tasks, manutenzioni, eventi, acquisti, inventario, accounts] = await Promise.all([
      AttivitaRepo.getPortfolio(),
      AttivitaRepo.getTasks(),
      ManutenzioniRepo.getAll(),
      readLocalJson<EventItem[]>("eventi.json", []),
      AcquistiRepo.getAll(),
      InventarioRepo.getAll(),
      AccountRepo.getAccounts(),
    ]);

    const prioritaImmediate = [
      {
        id: "T004",
        titolo: "Albero nuovo Janara",
        area: "Flotta Janara",
        owner: "Susy",
        stato: "Da fare",
        priorita: "Alta",
      },
      {
        id: "T014",
        titolo: "Router Wi-Fi e Digitalizzazione",
        area: "Innovazione",
        owner: "Staff",
        stato: "Da fare",
        priorita: "Alta",
      },
      {
        id: "T012",
        titolo: "Revisione Account Social e Canali",
        area: "Social & Canali",
        owner: "Mary Aruta / Petrone",
        stato: "Da fare",
        priorita: "Alta",
      },
      {
        id: "T010",
        titolo: "Preparazione Dossier UNESCO",
        area: "UNESCO / Patrimonio",
        owner: "Consiglio Direttivo",
        stato: "Da fare",
        priorita: "Media",
      },
      {
        id: "T007",
        titolo: "Preparazione Operazione Quandel 2026",
        area: "Eventi & Manifestazioni",
        owner: "Equipaggio Janara",
        stato: "Pianificata",
        priorita: "Alta",
      },
    ];

    return {
      totaleProgetti: portfolio.length,
      attivitaAperte: tasks.filter((t) => t.stato !== "Completata").length,
      manutenzioniTotali: manutenzioni.length,
      manutenzioniDaFare: manutenzioni.filter((m) => m.stato === "Da fare").length,
      eventiProgrammati: eventi.length,
      acquistiDaFare: acquisti.filter((a) => a.stato !== "Ricevuto" && a.stato !== "Annullato").length,
      inventarioTotale: inventario.length,
      accountDaVerificare: accounts.filter((a) => a.statoRevisione.toLowerCase().includes("verificare") || a.statoRevisione.toLowerCase().includes("sospeso") || a.statoRevisione.toLowerCase().includes("configurare")).length,
      prioritaImmediate,
    };
  },
};

/* ==============================================================
   REPOSITORY: PARTNER & SOSTENITORI
============================================================== */
export const PartnerRepo = {
  async getAll(): Promise<PartnerItem[]> {
    const list = readLocalJson<PartnerItem[]>("partner.json", [
      {
        id: "partner-comune-mdp",
        name: "Comune di Monte di Procida",
        category: "Partner Istituzionale",
        tagline: "Patrocinio morale e valorizzazione della tradizione marinara flegrea e della vela latina",
        badge: "Istituzionale",
        logoUrl: "/images/logo-vela-latina.webp",
        websiteUrl: "https://www.comune.montediprocida.na.it",
        order: 1,
        published: true,
        notes: "Patrocinio morale istituzionale per la valorizzazione del patrimonio immateriale campano.",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ]);
    return list.sort((a, b) => (a.order || 0) - (b.order || 0));
  },

  async save(data: Partial<PartnerItem> & { id?: string; name: string }): Promise<PartnerItem> {
    const now = new Date().toISOString();
    const list = await this.getAll();
    const id = data.id || `partner-${Date.now().toString(36)}`;
    const idx = list.findIndex((p) => p.id === id);

    let saved: PartnerItem;
    if (idx >= 0) {
      saved = { ...list[idx], ...data, id, updatedAt: now } as PartnerItem;
      list[idx] = saved;
    } else {
      saved = {
        id,
        name: data.name,
        category: data.category || "Main Partner",
        tagline: data.tagline || "",
        badge: data.badge || "",
        logoUrl: data.logoUrl || "",
        websiteUrl: data.websiteUrl || "",
        order: data.order ?? list.length + 1,
        published: data.published ?? true,
        notes: data.notes || "",
        createdAt: now,
        updatedAt: now,
      };
      list.push(saved);
    }
    writeLocalJson<PartnerItem[]>("partner.json", list);
    return saved;
  },

  async delete(id: string): Promise<boolean> {
    const list = await this.getAll();
    writeLocalJson<PartnerItem[]>("partner.json", list.filter((p) => p.id !== id));
    return true;
  },
};
