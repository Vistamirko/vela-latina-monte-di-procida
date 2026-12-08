export interface BoatGalleryPhoto {
  src: string;
  caption: string;
  label?: string;
  portrait?: boolean;
}

export interface Boat {
  id: string;
  name: string;
  subtitle: string;
  category: string;
  year: string;
  length: string;
  speed?: string;
  rig: string;
  shipyard: string;
  description: string;
  curiosity: string;
  roleToday: string;
  image: string;
  badge?: string;
  articleSlug?: string;
  articleLabel?: string;
  gallery?: BoatGalleryPhoto[];
}

export interface ProjectGoal {
  number: string;
  title: string;
  highlight: string;
  description: string;
  category: "Regata Internazionale" | "Cultura & Scienza" | "Inclusione" | "Rotte Storiche";
  badge?: string;
}

export interface TimelineItem {
  year: string;
  title: string;
  description: string;
  highlight?: boolean;
  href?: string;
}

export const FLEET_DATA: Boat[] = [
  {
    id: "janara",
    name: "Janara",
    subtitle: "Ambasciatrice flegrea nel Mediterraneo",
    category: "Gozzo Tradizionale Flegreo",
    year: "Costruzione recente su linee storiche",
    length: "5,80 m f.t.",
    rig: "Vela latina tradizionale",
    shipyard: "Cantiere Scotti Belli & Antonio Pugliese",
    description:
      "Gozzo interamente concepito e realizzato nell'area flegrea dalla maestria dei maestri d'ascia locali e dal progettista Antonio Pugliese. Porta nel mondo l'eccellenza marinaresca montese con la caratteristica livrea a fasce bianche e nere, omaggio al gemellaggio con le navi scuola Amerigo Vespucci e Palinuro.",
    curiosity:
      "Vincitrice assoluta a Les Voiles Latines di Saint-Tropez nel 2024 e prima classificata alla Procida Cup 2025. Il 18 settembre 2021, per il 167° anniversario del Porto di Ischia, è stata la prima barca a vela dopo innumerevoli anni a compiere interamente a vela atterraggio, ingresso e ormeggio nel bacino borbonico.",
    roleToday:
      "Ammiraglia sportiva dell'Associazione, designata per la cerimonia inaugurale dell'America's Cup a Napoli e per le regate internazionali.",
    image: "/images/janara-crew.jpeg",
    badge: "Campione Saint-Tropez 2024",
    articleSlug: "18-settembre-2021-janara-167-anniversario-apertura-porto-di-ischia",
    articleLabel: "18 Set 2021 · Janara entra a vela nel Porto di Ischia",
    gallery: [
      {
        src: "/images/janara-crew.jpeg",
        label: "Janara in Regata",
        caption: "L'ammiraglia Janara in navigazione a vela latina nel Canale di Procida.",
      },
      {
        src: "/images/ischia-porto-2021/janara-ingresso-canale-porto-ischia.jpg",
        label: "Ingresso Porto d'Ischia",
        caption: "18 settembre 2021: la prora di Janara entra interamente a vela tra i fanali del Porto di Ischia per il 167° anniversario.",
        portrait: true,
      },
      {
        src: "/images/ischia-porto-2021/janara-ormeggio-porto-ischia.jpg",
        label: "All'Ormeggio a Ischia",
        caption: "Janara ormeggiata alla banchina del Porto di Ischia con l'antenna issata e il tricolore al picco.",
        portrait: true,
      },
      {
        src: "/images/ischia-porto-2021/janara-riva-destra-autorita-ischia.jpg",
        label: "Riva Destra & Autorità",
        caption: "Lungo la Riva Destra del Porto di Ischia, ammirata dalle autorità marittime e dai cittadini ischitani.",
        portrait: true,
      },
      {
        src: "/images/ischia-porto-2021/janara-equipaggio-costumi-porto-ischia.jpg",
        label: "Festa del Porto 2021",
        caption: "A bordo di Janara al tramonto nel Porto di Ischia con i figuranti in abiti tradizionali durante le celebrazioni del 167° anniversario.",
        portrait: true,
      },
    ],
  },
  {
    id: "quandel",
    name: "Ludovico Quandel",
    subtitle: "La grande lancia a filucone partenopeo",
    category: "Lancia Storica d'Altura",
    year: "1968",
    length: "8,50 m f.t.",
    rig: "Armo a filucone e voga a 10 remi",
    shipyard: "Regi Cantieri di Castellammare di Stabia",
    description:
      "Intitolata a Ludovico Quandel — ufficiale borbonico, parlamentare e promotore dell'autonomia civica di Monte di Procida — questa maestosa lancia è l'unica superstite delle tre imbarcazioni gemelle realizzate nel 1968 per la nave scuola Amerigo Vespucci.",
    curiosity:
      "Donata all'Istituto Nautico Duca degli Abruzzi di Napoli e affidata all'Associazione, è oggi al centro di sperimentazioni idrodinamiche uniche in Europa.",
    roleToday:
      "Laboratorio navigante di archeologia sperimentale sul Lago di Miseno e protagonista programmata alla celebre Barcolana di Trieste.",
    image: "/images/attivita/operazione-quandel-navigazione.jpg",
    badge: "Ex Amerigo Vespucci",
  },
  {
    id: "san-giuda-taddeo",
    name: "San Giuda Taddeo",
    subtitle: "Il primo varo e la rinascita",
    category: "Gozzo Partenopeo Tradizionale",
    year: "Fine anni '50",
    length: "4,87 m f.t.",
    speed: "6 nodi",
    rig: "Vela latina su antenna arcuata",
    shipyard: "Maestri d'Ascia di San Giovanni a Teduccio",
    description:
      "La rinascita dell'Associazione ha origine nel 2006, quando il maestro Antonio Pugliese recupera uno scafo storico destinato alla demolizione. Dopo due anni di minuzioso restauro strutturale (ordinate, murate e chiglia), il gozzo torna all'onda nel 2008 nelle acque dell'isolotto di San Martino.",
    curiosity:
      "Ha il timone scolpito in legno massello di pino a foggia di sirena bicaudata. Nel 2018 è stato scelto per le scene marine del film internazionale su Oscar Wilde 'The Happy Prince'.",
    roleToday:
      "Attualmente in gestione congiunta a Gaeta con Vogamare, il Museo della Navigazione e l'Istituto Nautico Caboto per percorsi didattici d'eccellenza.",
    image: "",
    badge: "Film 'The Happy Prince'",
  },
  {
    id: "san-michele-arcangelo",
    name: "San Michele Arcangelo",
    subtitle: "La testa del lupo, il «viaggio» d'ulivo e l'inclusione",
    category: "Gozzo Partenopeo Classico",
    year: "Anni '60 · Varo post-restauro 11 Nov 2018",
    length: "5,10 m f.t. · L.pp. 5,08 m · B.m. 1,68 m",
    rig: "Vela latina (Albero 5,00 m · Antenna 7,30 m)",
    shipyard: "Maestro d'ascia Della Ragione (Cappella, Monte di Procida)",
    description:
      "Costruito negli anni '60 dal Maestro d'ascia Della Ragione a Cappella, frazione di Monte di Procida, è stato restaurato recuperando l'armo a vela latina con il supporto del capitano Domenico Scotto di Santolo e i lasciti del capitano Luigi Scotto D'Antuono e del nostromo Salvatore Coppola. L'11 novembre 2018 il suo varo al Nabilah è stato celebrato con un incontro culturale insieme allo scrittore meridionalista Pino Aprile.",
    curiosity:
      "Sulla coperta prodiera una testa di lupo intagliata fa da fermo al bompresso, in onore del noto pescatore proprietario del gozzo che portava questo soprannome. Al varo fu presentata la barra del timone («viaggio» in montese) in ramo d'ulivo con incastonata una scheggia benedetta del Monte San Michele, oggi simbolo con cui si accolgono in foto i neo iscritti. È inoltre la barca eletta per il programma Inclusione Mare con il Centro Serapide.",
    roleToday:
      "Nave-scuola per la voga tradizionale, testimone identitario dell'Associazione e protagonista delle iniziative di solidarietà sociale.",
    image: "/images/san-michele/varo-san-michele-nabilah.jpg",
    badge: "Varo Nabilah 2018 · Inclusione Mare",
    articleSlug: "varo-gozzo-san-michele-nabilah-storia-viaggio",
    gallery: [
      {
        src: "/images/san-michele/varo-san-michele-nabilah.jpg",
        label: "Il Varo al Nabilah",
        caption: "11 novembre 2018: il gozzo San Michele Arcangelo armato a vela latina sulla spiaggia del Nabilah dopo il restauro.",
      },
      {
        src: "/images/san-michele/varo-san-michele-battesimo.jpg",
        label: "Il Battesimo",
        caption: "Il momento del varo e del battesimo sulla spiaggia, con la barra d'ulivo poggiata a bordo davanti alla comunità flegrea.",
      },
      {
        src: "/images/san-michele/testa-di-lupo-bompresso.jpg",
        label: "La Testa del Lupo",
        caption: "La testa di lupo intagliata sulla coperta prodiera come fermo al bompresso, in onore del vecchio pescatore soprannominato «il Lupo».",
        portrait: true,
      },
      {
        src: "/images/san-michele/barra-timone-viaggio-ulivo.jpg",
        label: "Il «Viaggio» d'Ulivo",
        caption: "La barra del timone («viaggio») ricavata da un ramo d'ulivo con incastonata una scheggia benedetta del Monte San Michele, simbolo di benvenuto per i neo soci.",
        portrait: true,
      },
      {
        src: "/images/san-michele/incontro-pino-aprile-nabilah.jpg",
        label: "Con Pino Aprile",
        caption: "L'incontro culturale al Nabilah in occasione del varo con il giornalista e scrittore meridionalista Pino Aprile.",
      },
      {
        src: "/images/san-michele/targa-caratteristiche-san-michele.jpg",
        label: "Targa Tecnica",
        caption: "Targa costruttiva incisa su legno: L.f.t. 5,10 m · L.pp. 5,08 m · B.m. 1,68 m · Albero 5,00 m · Antenna 7,30 m.",
      },
      {
        src: "/images/gozzo-san-michele.jpeg",
        label: "In Navigazione",
        caption: "Il gozzo San Michele Arcangelo impegnato nelle uscite in mare e nelle attività didattiche e di inclusione.",
      },
    ],
  },
  {
    id: "torpediniera-delle-antille",
    name: "Torpediniera delle Antille",
    subtitle: "Letteratura, cinema e formazione",
    category: "Gozzo Storico Morantiano",
    year: "Anni '50 (coevo al romanzo)",
    length: "5,00 m f.t.",
    rig: "Vela latina e voga tradizionale",
    shipyard: "Cantieri Flegrei",
    description:
      "Un tributo al capolavoro di Elsa Morante 'L'isola di Arturo'. Riportato in mare il 12 dicembre 2021 dopo un meticoloso restauro filologico, il gozzo reca sul pagliolo scene dipinte dagli artisti Antonio Assante di Cupillo e Rosanna De Cicco.",
    curiosity:
      "Esposta nel 2022 nei porti iconici di Marina Grande e Corricella come testimone d'onore per Procida Capitale Italiana della Cultura.",
    roleToday:
      "Impiegata per l'addestramento degli studenti dell'Istituto Nautico Caracciolo di Procida e nelle sessioni con la Capitaneria di Porto.",
    image: "",
    badge: "Procida Capitale Cultura 2022",
  },
];

export const STRATEGIC_PROJECTS: ProjectGoal[] = [
  {
    number: "01",
    title: "Progetto ROSA",
    highlight: "Saint-Tropez 2027",
    category: "Regata Internazionale",
    description:
      "Formazione del primo equipaggio stabile interamente femminile dell'Associazione. Un percorso intensivo di voga, conduzione di vela latina, manovre d'altura e sicurezza marittima con traguardo fissato a Les Voiles Latines di Saint-Tropez 2027.",
    badge: "Equipaggio Femminile",
  },
  {
    number: "02",
    title: "America's Cup Napoli",
    highlight: "Cerimonia d'Apertura",
    category: "Regata Internazionale",
    description:
      "Partecipazione ufficiale programmata con l'ammiraglia Janara alla cerimonia inaugurale dell'America's Cup nel Golfo di Napoli, portando le radici della vela tradizionale tra i colossi della vela moderna.",
    badge: "Evento Mondiale",
  },
  {
    number: "03",
    title: "Barcolana di Trieste",
    highlight: "La Lancia Quandel al via",
    category: "Regata Internazionale",
    description:
      "La grande lancia Ludovico Quandel, ex Amerigo Vespucci, sarà schierata sulla linea di partenza del Golfo di Trieste per testimoniare la potenza dell'armo a filucone e della marineria flegrea.",
    badge: "Golfo di Trieste",
  },
  {
    number: "04",
    title: "Operazione Quandel",
    highlight: "Monte di Procida ↔ Gaeta",
    category: "Rotte Storiche",
    description:
      "Traversata a vela latina in mare aperto che unisce Monte di Procida e Gaeta. Giunta all'8ª edizione, rinnova i secolari scambi commerciali, culturali e nautici tra le due storiche marinerie tirreniche.",
    badge: "8ª Edizione",
  },
  {
    number: "05",
    title: "Breccia Museo",
    highlight: "Itinerario dal Mare",
    category: "Cultura & Scienza",
    description:
      "Percorso turistico e scientifico fruibile via mare lungo la costa di Monte di Procida, dedicato alla formazione vulcanica della Breccia Museo e alla geologia millenaria dei Campi Flegrei.",
    badge: "Vulcanologia & Mare",
  },
  {
    number: "06",
    title: "Quandel Lab & Ricerca",
    highlight: "Federico II & Suor Orsola",
    category: "Cultura & Scienza",
    description:
      "Sperimentazioni idrodinamiche, archeologia navale e rilievi costieri in collaborazione con l'Università degli Studi di Napoli Federico II, l'Università Suor Orsola Benincasa e il Museo Nazionale di Haifa.",
    badge: "Ricerca Scientifica",
  },
  {
    number: "07",
    title: "Inclusione Mare",
    highlight: "Centro Serapide",
    category: "Inclusione",
    description:
      "Il mare come spazio educativo e terapeutico per bambini e ragazzi con disabilità o bisogni speciali. Attraverso la voga assistita a bordo del San Michele Arcangelo, promuoviamo l'accessibilità reale e il benessere.",
    badge: "Impatto Sociale",
  },
  {
    number: "08",
    title: "Raduno Nazionale Stintino",
    highlight: "Meeting Vela Latina",
    category: "Regata Internazionale",
    description:
      "Partecipazione ai raduni della vela latina a Stintino e al Trofeo Tre Torri di Marina di Pisciotta (dove l'equipaggio ha conquistato il prestigioso Trofeo Fair Play e podio di classe).",
    badge: "Sardegna & Cilento",
  },
];

export const TIMELINE_DATA: TimelineItem[] = [
  {
    year: "2006",
    title: "L'inizio del sogno",
    description: "Antonio Pugliese individua e salva dalla demolizione lo scafo storico che rinascerà come San Giuda Taddeo.",
  },
  {
    year: "2008",
    title: "Nascita dell'Associazione e primo varo",
    description: "Fondazione ufficiale dell'Associazione Vela Latina Monte di Procida e commovente varo nelle acque dell'isolotto di San Martino.",
    highlight: true,
  },
  {
    year: "2012",
    title: "Regate storiche",
    description: "San Giuda Taddeo prende parte al Circuito delle Sirene e alla Regata Storica delle Repubbliche Marinare.",
  },
  {
    year: "2013",
    title: "Debutto a Saint-Tropez",
    description: "Il gozzo Janara fa il suo ingresso sulla scena internazionale a Les Voiles Latines di Saint-Tropez in Costa Azzurra.",
  },
  {
    year: "2018",
    title: "Il cinema d'autore",
    description: "San Giuda Taddeo compare sul grande schermo nelle scenografie del film 'The Happy Prince - L'ultimo ritratto di Oscar Wilde'.",
  },
  {
    year: "11 Nov 2018",
    title: "Varo del San Michele Arcangelo al Nabilah",
    description:
      "Dopo il restauro e il recupero dell'armo a vela latina del gozzo anni '60 del Maestro d'ascia Della Ragione di Cappella, il varo al Nabilah diventa un incontro culturale con Pino Aprile e inaugura il «viaggio» in ramo d'ulivo con scheggia benedetta del Monte San Michele.",
    highlight: true,
    href: "/blog/varo-gozzo-san-michele-nabilah-storia-viaggio",
  },
  {
    year: "2020",
    title: "Riconoscimento Patrimonio Immateriale",
    description: "La Regione Campania (D.D. n. 239) riconosce i saperi della marineria flegrea del gozzo a vela latina e a remi come Patrimonio Culturale Immateriale.",
    highlight: true,
  },
  {
    year: "18 Set 2021",
    title: "167° Anniversario del Porto di Ischia: Janara entra a vela",
    description:
      "Partita da Monte di Procida il 17 settembre a vele spiegate, Janara inaugura i festeggiamenti del 167° anniversario dell'apertura del Porto di Ischia: prima barca a vela dopo innumerevoli anni a compiere interamente a vela atterraggio, ingresso e ormeggio, avviando il legame con la comunità ischitana e la Lega Navale locale.",
    highlight: true,
    href: "/blog/18-settembre-2021-janara-167-anniversario-apertura-porto-di-ischia",
  },
  {
    year: "2021",
    title: "Varo della Torpediniera delle Antille",
    description: "Il 12 dicembre torna in mare il gozzo morantiano con il pagliolo dipinto a mano dagli artisti locali.",
  },
  {
    year: "2022",
    title: "Procida Capitale della Cultura",
    description: "La flotta e la Torpediniera delle Antille sono ormeggiate in mostra d'onore nei porti di Marina Grande e Marina Corricella.",
  },
  {
    year: "2024",
    title: "Trionfo Assoluto a Saint-Tropez",
    description: "Janara vince la classifica assoluta a Les Voiles Latines di Saint-Tropez, consacrando Monte di Procida ai vertici del Mediterraneo.",
    highlight: true,
  },
  {
    year: "2025",
    title: "Vittoria alla Procida Cup",
    description: "Janara trionfa alla Procida Cup e partecipa al prestigioso Palio di Taranto.",
  },
  {
    year: "2026",
    title: "8ª Operazione Quandel & Trofeo Tre Torri",
    description: "Premio Fair Play e podio al Trofeo Tre Torri di Marina di Pisciotta. Presenza costante alla Festa del Porto d'Ischia.",
  },
  {
    year: "2027",
    title: "La grande rotta futura",
    description: "Cerimonia d'apertura dell'America's Cup a Napoli con Janara, Barcolana di Trieste con Quandel e Progetto ROSA a Saint-Tropez.",
    highlight: true,
  },
];

export const PARTNERS_DATA = [
  { name: "Regione Campania", role: "Riconoscimento Patrimonio Immateriale" },
  { name: "Comune di Monte di Procida", role: "Sede Istituzionale" },
  { name: "Comune di Procida", role: "Collaborazione Territoriale" },
  { name: "Comune di Bacoli", role: "Ambito Flegreo" },
  { name: "Comune di Ischia & Forio", role: "Feste del Porto e Sant'Anna" },
  { name: "Marina Militare Italiana", role: "Collaborazione Storica e Navale" },
  { name: "Università Federico II di Napoli", role: "Ricerca Idrodinamica Quandel Lab" },
  { name: "Università Suor Orsola Benincasa", role: "Archeologia Navale & Territorio" },
  { name: "Museo Nazionale di Haifa", role: "Ricerca Storica Mediterranea" },
  { name: "Museo del Mare di Gaeta", role: "Didattica & Gestione Scafi" },
  { name: "Istituto Nautico F. Caracciolo", role: "Addestramento Allievi" },
  { name: "Centro Serapide", role: "Inclusione Sociale & Bisogni Speciali" },
  { name: "Lega Navale Italiana", role: "Sezioni Ischia e Gaeta" },
  { name: "Associazione Vivara APS", role: "Tutela Ambientale e Piccole Isole" },
];
