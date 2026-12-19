const COUNTRIES = {
 DE:{name:'Deutschland',flag:'🇩🇪',cities:['Quedlinburg','Berlin','Hamburg','München','Leipzig','Köln','Frankfurt am Main','Dresden','Hannover'],currency:'EUR',factor:1,cost:1,parliament:'Bundestag',head:'Bundeskanzler/in',state:'Landtag',local:'Stadtrat',tax:.28},
 AT:{name:'Österreich',flag:'🇦🇹',cities:['Wien','Graz','Linz','Salzburg','Innsbruck'],currency:'EUR',factor:1,cost:1.04,parliament:'Nationalrat',head:'Bundeskanzler/in',state:'Landtag',local:'Gemeinderat',tax:.27},
 CH:{name:'Schweiz',flag:'🇨🇭',cities:['Zürich','Bern','Basel','Genf','Luzern'],currency:'CHF',factor:1.6,cost:1.55,parliament:'Nationalrat',head:'Bundespräsident/in',state:'Kantonsrat',local:'Gemeinderat',tax:.21},
 FR:{name:'Frankreich',flag:'🇫🇷',cities:['Paris','Lyon','Marseille','Bordeaux','Lille'],currency:'EUR',factor:.92,cost:1.02,parliament:'Nationalversammlung',head:'Premierminister/in',state:'Regionalrat',local:'Gemeinderat',tax:.29},
 GB:{name:'Vereinigtes Königreich',flag:'🇬🇧',cities:['London','Manchester','Edinburgh','Bristol','Oxford'],currency:'GBP',factor:.9,cost:1.05,parliament:'Unterhaus',head:'Premierminister/in',state:'Regionalparlament',local:'Stadtrat',tax:.25},
 US:{name:'USA',flag:'🇺🇸',cities:['New York','Los Angeles','Chicago','Boston','Seattle','Austin'],currency:'USD',factor:1.35,cost:1.25,parliament:'Kongress',head:'Präsident/in',state:'Staatsparlament',local:'Stadtrat',tax:.26},
 CA:{name:'Kanada',flag:'🇨🇦',cities:['Toronto','Vancouver','Ottawa','Montréal'],currency:'CAD',factor:1.4,cost:1.38,parliament:'Unterhaus',head:'Premierminister/in',state:'Provinzparlament',local:'Stadtrat',tax:.27},
 PT:{name:'Portugal',flag:'🇵🇹',cities:['Lissabon','Porto','Braga','Coimbra'],currency:'EUR',factor:.67,cost:.68,parliament:'Parlament',head:'Premierminister/in',state:'Regionalrat',local:'Stadtrat',tax:.22},
 JP:{name:'Japan',flag:'🇯🇵',cities:['Tokio','Kyoto','Osaka','Yokohama'],currency:'JPY',factor:125,cost:110,parliament:'Unterhaus',head:'Premierminister/in',state:'Präfekturparlament',local:'Stadtrat',tax:.23},
 AU:{name:'Australien',flag:'🇦🇺',cities:['Sydney','Melbourne','Brisbane','Perth','Canberra'],currency:'AUD',factor:1.55,cost:1.48,parliament:'Repräsentantenhaus',head:'Premierminister/in',state:'Landesparlament',local:'Stadtrat',tax:.26},
 ES:{name:'Spanien',flag:'🇪🇸',cities:['Madrid','Barcelona','Valencia','Sevilla'],currency:'EUR',factor:.8,cost:.82,parliament:'Abgeordnetenhaus',head:'Ministerpräsident/in',state:'Regionalparlament',local:'Stadtrat',tax:.23},
 NZ:{name:'Neuseeland',flag:'🇳🇿',cities:['Wellington','Auckland','Christchurch'],currency:'NZD',factor:1.4,cost:1.35,parliament:'Parlament',head:'Premierminister/in',state:'Regionalrat',local:'Stadtrat',tax:.25}
};
const SUBJECTS=['Geografie','Mathematik','Deutsch','Englisch','Französisch','Geschichte','Biologie','Chemie','Physik','Musik','Sport','Kunst','Politik','Informatik','Ethik'];
const STUDIES=[
 {id:'teacher',name:'Lehramt Gymnasium',icon:'👩‍🏫',years:5,desc:'Zwei Unterrichtsfächer, danach Vorbereitungsdienst',min:50},
 {id:'primary',name:'Lehramt Grundschule',icon:'📚',years:4,desc:'Pädagogik, Unterricht und Didaktik',min:45},
 {id:'medicine',name:'Humanmedizin',icon:'🩺',years:6,desc:'Staatsexamen und klinische Ausbildung',min:76},
 {id:'law',name:'Rechtswissenschaften',icon:'⚖️',years:5,desc:'Staatsexamen und juristische Grundlagen',min:65},
 {id:'cs',name:'Informatik',icon:'💻',years:3,desc:'Software, Systeme und Daten',min:48},
 {id:'economy',name:'Betriebswirtschaftslehre',icon:'📊',years:3,desc:'Unternehmen, Management und Finanzen',min:48},
 {id:'geography',name:'Geografie',icon:'🌍',years:3,desc:'Klima, Gesellschaft und Raumplanung',min:45},
 {id:'politics',name:'Politikwissenschaft',icon:'🏛️',years:3,desc:'Staat, Gesellschaft und internationale Politik',min:45},
 {id:'music',name:'Musik / Gesang',icon:'🎵',years:4,desc:'Musiktheorie und künstlerische Praxis',min:40,skill:'singing'},
 {id:'acting',name:'Schauspiel',icon:'🎭',years:4,desc:'Bühne, Film und Schauspieltechnik',min:35,skill:'acting'},
 {id:'engineering',name:'Maschinenbau',icon:'⚙️',years:3,desc:'Ingenieurwesen und Technik',min:55},
 {id:'psychology',name:'Psychologie',icon:'🧠',years:3,desc:'Verhalten, Entwicklung und Forschung',min:68},
 {id:'architecture',name:'Architektur',icon:'🏗️',years:4,desc:'Entwurf, Bau und Stadtentwicklung',min:53},
 {id:'journalism',name:'Journalismus',icon:'📰',years:3,desc:'Medien, Recherche und Schreiben',min:45}
];
const TRAINING=[
 {id:'it',name:'Fachinformatik',icon:'🖥️',years:3,desc:'Anwendungsentwicklung oder Systemintegration'},
 {id:'nurse',name:'Pflegefachkraft',icon:'🏥',years:3,desc:'Gesundheit und Pflege'},
 {id:'electric',name:'Elektronik',icon:'⚡',years:3,desc:'Technik, Strom und Anlagen'},
 {id:'cook',name:'Koch/Köchin',icon:'🍳',years:3,desc:'Gastronomie und Küche'},
 {id:'retail',name:'Kaufmann/Kauffrau',icon:'🛍️',years:3,desc:'Handel und Verwaltung'},
 {id:'mechanic',name:'Kfz-Mechatronik',icon:'🔧',years:3,desc:'Fahrzeuge und Werkstatt'},
 {id:'police',name:'Polizeidienst',icon:'👮',years:3,desc:'Öffentlicher Dienst und Sicherheit'},
 {id:'educator',name:'Erziehung',icon:'🧸',years:3,desc:'Pädagogische Arbeit'}
];
const JOBS=[
 {id:'teacher',name:'Lehrkraft am Gymnasium',icon:'👨‍🏫',salary:56800,requires:['teacher'],levels:['Referendar/in','Studienrat/-rätin','Oberstudienrat/-rätin','Studiendirektor/in','Schulleitung']},
 {id:'primary',name:'Grundschullehrkraft',icon:'📚',salary:51000,requires:['primary'],levels:['Lehrkraft','Erfahrene Lehrkraft','Konrektorat','Schulleitung']},
 {id:'doctor',name:'Arzt/Ärztin',icon:'🩺',salary:69000,requires:['medicine'],levels:['Assistenzarzt/-ärztin','Facharzt/-ärztin','Oberarzt/-ärztin','Chefarzt/-ärztin']},
 {id:'lawyer',name:'Jurist/in',icon:'⚖️',salary:60000,requires:['law'],levels:['Jurist/in','Rechtsanwalt/-anwältin','Senior-Jurist/in','Kanzleipartner/in']},
 {id:'developer',name:'Softwareentwickler/in',icon:'💻',salary:48000,requires:['cs','it'],levels:['Junior','Entwickler/in','Senior','Teamleitung','IT-Leitung']},
 {id:'engineer',name:'Ingenieur/in',icon:'⚙️',salary:55000,requires:['engineering'],levels:['Junior','Ingenieur/in','Projektleitung','Technische Leitung']},
 {id:'manager',name:'Unternehmensmanagement',icon:'📈',salary:48000,requires:['economy'],levels:['Trainee','Manager/in','Abteilungsleitung','Geschäftsführung']},
 {id:'geo',name:'Geograf/in',icon:'🌍',salary:43000,requires:['geography'],levels:['Raumplaner/in','Fachplaner/in','Projektleitung','Institutsleitung']},
 {id:'policy',name:'Politische/r Referent/in',icon:'🏛️',salary:44000,requires:['politics','law','economy'],levels:['Referent/in','Senior-Referent/in','Büroleitung']},
 {id:'psych',name:'Psycholog/in',icon:'🧠',salary:45000,requires:['psychology'],levels:['Fachkraft','Erfahrene Fachkraft','Leitung']},
 {id:'architect',name:'Architekt/in',icon:'🏗️',salary:46000,requires:['architecture'],levels:['Junior','Architekt/in','Projektleitung','Büroleitung']},
 {id:'journalist',name:'Journalist/in',icon:'📰',salary:38000,requires:['journalism','politics'],levels:['Redakteur/in','Senior','Ressortleitung','Chefredaktion']},
 {id:'nurse',name:'Pflegefachkraft',icon:'🏥',salary:39000,requires:['nurse'],levels:['Pflegefachkraft','Stationsteam','Stationsleitung']},
 {id:'electric',name:'Elektroniker/in',icon:'⚡',salary:36000,requires:['electric'],levels:['Geselle/Gesellin','Fachkraft','Meister/in','Betriebsleitung']},
 {id:'cook',name:'Koch/Köchin',icon:'🍳',salary:30000,requires:['cook'],levels:['Koch/Köchin','Souschef/in','Küchenchef/in']},
 {id:'mechanic',name:'Kfz-Mechatroniker/in',icon:'🔧',salary:34000,requires:['mechanic'],levels:['Fachkraft','Meister/in','Werkstattleitung']},
 {id:'police',name:'Polizist/in',icon:'👮',salary:39000,requires:['police'],levels:['Polizeimeister/in','Kommissar/in','Dienststellenleitung']},
 {id:'care',name:'Erzieher/in',icon:'🧸',salary:36000,requires:['educator'],levels:['Fachkraft','Gruppenleitung','Kita-Leitung']},
 {id:'sales',name:'Verkäufer/in',icon:'🛒',salary:28500,levels:['Verkäufer/in','Schichtleitung','Filialleitung','Regionalleitung']},
 {id:'delivery',name:'Logistikmitarbeiter/in',icon:'📦',salary:29000,levels:['Mitarbeiter/in','Teamleitung','Lagerleitung']},
 {id:'office',name:'Bürokaufmann/-frau',icon:'🗂️',salary:31500,levels:['Sachbearbeiter/in','Senior','Büroleitung']},
 {id:'waiter',name:'Servicekraft',icon:'🍽️',salary:26000,levels:['Servicekraft','Schichtleitung','Restaurantleitung']},
 {id:'actor',name:'Schauspieler/in',icon:'🎬',salary:29000,skill:'acting',threshold:35,levels:['Kleine Rollen','Ensemblemitglied','Hauptrollen','Filmstar','Internationaler Star']},
 {id:'singer',name:'Sänger/in',icon:'🎤',salary:25000,skill:'singing',threshold:35,levels:['Newcomer','Live-Act','Chart-Künstler/in','Popstar','Weltstar']},
 {id:'athlete',name:'Profisportler/in',icon:'🏆',salary:35000,skill:'sport',threshold:50,levels:['Nachwuchstalent','Profi','Nationalteam','Weltstar']},
 {id:'creator',name:'Content Creator',icon:'📹',salary:21000,skill:'social',threshold:25,levels:['Newcomer','Creator','Großer Kanal','Medienstar']},
 {id:'business',name:'Unternehmer/in',icon:'🏢',salary:40000,investment:15000,levels:['Gründung','Kleinbetrieb','Mittelstand','Großunternehmen','Konzernleitung']}
];
const PROPERTIES=[
 {name:'Kleine Eigentumswohnung',icon:'🏙️',price:85000,maintenance:1600},{name:'Familienwohnung',icon:'🏢',price:165000,maintenance:2500},{name:'Reihenhaus',icon:'🏘️',price:245000,maintenance:3500},{name:'Einfamilienhaus',icon:'🏡',price:375000,maintenance:4500},{name:'Stadtvilla',icon:'🏛️',price:740000,maintenance:8000},{name:'Luxusvilla',icon:'🏰',price:1800000,maintenance:17000},{name:'Ferienhaus am Meer',icon:'🏖️',price:520000,maintenance:6600}
];
const VEHICLES=[
 {name:'Gebrauchter Kleinwagen',icon:'🚗',price:5800,maintenance:700},{name:'Neuer Kompaktwagen',icon:'🚙',price:26000,maintenance:1250},{name:'Elektroauto',icon:'🔋',price:42000,maintenance:1050},{name:'Familien-SUV',icon:'🚘',price:51000,maintenance:1800},{name:'Sportwagen',icon:'🏎️',price:148000,maintenance:4500},{name:'Luxusyacht',icon:'🛥️',price:1200000,maintenance:42000}
];
const PARTIES=[
 {id:'bu',short:'BU',name:'Bürgerunion',color:'#384d64',desc:'Wirtschaft, Sicherheit und Tradition'},
 {id:'sb',short:'SB',name:'Sozialbund',color:'#bf4953',desc:'Soziale Gerechtigkeit, Arbeit und Bildung'},
 {id:'zg',short:'ZG',name:'Zukunftsgrüne',color:'#32865a',desc:'Umwelt, Nachhaltigkeit und Innovation'},
 {id:'fm',short:'FM',name:'Freie Mitte',color:'#c19231',desc:'Freiheit, Digitalisierung und Unternehmertum'},
 {id:'fp',short:'FP',name:'Fortschrittspartei',color:'#875da4',desc:'Gemeinwohl, öffentliche Dienste und Reformen'}
];
const POL_QUESTIONS=[
 {q:'Dein Wahlprogramm braucht einen Schwerpunkt. Was versprichst du?',opts:[['Bildung und bezahlbares Wohnen',10,'sb','fp'],['Wirtschaft und weniger Bürokratie',10,'bu','fm'],['Klimaschutz und moderne Infrastruktur',10,'zg','fm'],['Allen alles versprechen, ohne Finanzierung',-12]]},
 {q:'Wie finanzierst du das Vorhaben?',opts:[['Einen transparenten Haushalt mit konkreten Prioritäten',12],['Förderungen gezielt umschichten und Wirkung prüfen',10],['Kosten durch eine unklare Kreditaufnahme decken',-8]]},
 {q:'Du wirst in einer Debatte kritisiert. Wie reagierst du?',opts:[['Sachlich auf Fragen eingehen und Belege nennen',12],['Meinungsverschiedenheiten erklären und Kompromiss anbieten',10],['Andere Kandidaten persönlich angreifen',-10]]},
 {q:'Dein Wahlkampfbudget ist begrenzt. Was tust du?',opts:[['Bürgergespräche, Podiumsdiskussionen und Infostände',12],['Eine sachliche Kampagne mit Social Media',9],['Nur kostspielige Werbung ohne Inhalte',-5]]},
 {q:'Du brauchst eine Mehrheit. Wie verhandelst du?',opts:[['Gemeinsame Ziele und faire Zugeständnisse anbieten',13],['Eine Regierung mit überprüfbarem gemeinsamen Programm bilden',12],['Jede Zusammenarbeit ablehnen',-12]]}
];
const NAMES={DE:[['Anna','Laura','Sophie','Emma','Julia','Mia','Clara','Hannah','Lisa','Lea','Marie','Sabine','Katrin','Monika','Ursula','Ingrid'],['Thomas','Michael','Daniel','Felix','Jonas','Paul','Leon','Lukas','Max','Tim','Peter','Jürgen','Martin','Klaus','Hans','Matthias'],['Müller','Fischer','Weber','Schmidt','Wagner','Becker','Hoffmann','Meyer','Schulz','Koch','Wolf','Bauer','Krüger']],FR:[['Camille','Chloé','Marie','Sophie','Emma','Louise'],['Louis','Hugo','Jules','Pierre','Luc','Gabriel'],['Martin','Bernard','Dubois','Thomas','Robert']],GB:[['Olivia','Amelia','Emily','Grace','Charlotte'],['James','Oliver','William','George','Henry'],['Smith','Jones','Taylor','Brown','Wilson']],US:[['Emma','Olivia','Ava','Sofia','Mia'],['James','Liam','Noah','Benjamin','Lucas'],['Smith','Johnson','Miller','Williams','Davis']],PT:[['Maria','Ana','Inês','Sofia','Beatriz'],['João','Miguel','Pedro','Tomás','José'],['Silva','Santos','Ferreira','Pereira','Costa']],JP:[['Yui','Aoi','Hana','Akari','Sakura'],['Haru','Ren','Yuto','Sora','Kaito'],['Sato','Suzuki','Takahashi','Tanaka','Watanabe']],ES:[['Lucía','María','Elena','Sofía','Carmen'],['Hugo','Mateo','Pablo','Lucas','Diego'],['García','Martínez','López','Sánchez','Pérez']]};
