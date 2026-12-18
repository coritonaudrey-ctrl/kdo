/*
 * Contenu de l'application.
 * Pour ajouter une fiche, copiez un objet existant et adaptez-le.
 * Chaque fiche doit citer au moins une source vérifiable.
 */

const STATS = [
  { value: "≈ 10 %", label: "de l'emploi salarié en France relève de l'économie sociale et solidaire (ESS France, Insee)" },
  { value: "1945", label: "création de la Sécurité sociale, qui retire une partie de nos revenus de la logique marchande" },
  { value: "≈ 70 000", label: "travailleuses et travailleurs dans les coopératives de Mondragon (Pays basque)" },
  { value: "60 M+", label: "articles sur Wikipédia, écrits et gérés en commun, sans actionnaires" }
];

/* Fiches « Comprendre » : idées reçues sur l'économie capitaliste */
const NOTIONS = [
  {
    id: "marche",
    alt: "ssa",
    title: "Le marché",
    summary: "Le marché n'est pas un phénomène naturel : c'est une institution construite par des lois.",
    myth: "« Le marché s'autorégule : moins l'État intervient, mieux c'est. »",
    reality: [
      "Un marché n'existe que grâce à des règles : droit de propriété, contrats, monnaie, tribunaux. Toutes sont fixées par la société.",
      "L'historien Karl Polanyi a montré que le « marché autorégulateur » du XIXᵉ siècle a été imposé par l'État, et pas apparu tout seul.",
      "En 2008, la crise financière a été contenue par des plans de sauvetage publics massifs : le marché ne s'est pas réparé seul."
    ],
    question: "Quelles règles décident de ce qui peut s'acheter et se vendre ? Qui les écrit ?",
    sources: [
      "Karl Polanyi, La Grande Transformation, 1944",
      "Rapport de la Commission d'enquête sur la crise financière (États-Unis), 2011"
    ]
  },
  {
    id: "profit",
    alt: "scop",
    title: "Le profit",
    summary: "Le profit est une manière parmi d'autres de répartir la richesse produite.",
    myth: "« Le profit, c'est la juste récompense du risque pris par l'investisseur. »",
    reality: [
      "La valeur ajoutée d'une entreprise est produite collectivement, puis partagée entre salaires, impôts et profits. Ce partage est un rapport de force, pas une loi naturelle.",
      "Dans de nombreux pays riches, la part des salaires dans la valeur ajoutée a reculé depuis les années 1980 (OCDE, OIT).",
      "Dans une coopérative, les bénéfices sont partagés entre les salariés et réinvestis : on peut entreprendre et prendre des risques sans actionnaires extérieurs."
    ],
    question: "Qui prend le plus de risques dans une entreprise : l'actionnaire qui peut revendre ses titres, ou le salarié qui peut perdre son emploi ?",
    sources: [
      "OCDE, Perspectives de l'emploi, 2012 (chapitre sur la part du travail)",
      "OIT, Rapport mondial sur les salaires"
    ]
  },
  {
    id: "croissance",
    alt: "amap",
    title: "La croissance",
    summary: "Le PIB mesure la production marchande, pas le bien-être ni l'état de la planète.",
    myth: "« Plus de croissance, c'est forcément mieux pour tout le monde. »",
    reality: [
      "Le PIB augmente quand on répare les dégâts d'une marée noire, mais ne compte pas le travail domestique ou bénévole.",
      "Dès 1934, Simon Kuznets, qui a conçu la comptabilité nationale, avertissait que le revenu national ne mesure pas le bien-être.",
      "La commission Stiglitz-Sen-Fitoussi (2009) a recommandé d'autres indicateurs : santé, inégalités, environnement.",
      "Les scientifiques des « limites planétaires » montrent que plusieurs seuils écologiques sont déjà dépassés."
    ],
    question: "Si vous deviez mesurer la réussite d'un pays avec trois chiffres, lesquels choisiriez-vous ?",
    sources: [
      "Rapport Stiglitz-Sen-Fitoussi, 2009",
      "Rockström et al., « A safe operating space for humanity », Nature, 2009",
      "Kate Raworth, La Théorie du donut, 2017"
    ]
  },
  {
    id: "propriete",
    alt: "communs-nat",
    title: "La propriété",
    summary: "Entre « tout privé » et « tout État », il existe une troisième voie : les communs.",
    myth: "« Ce qui appartient à tout le monde n'appartient à personne : seul le privé gère bien. »",
    reality: [
      "Elinor Ostrom a étudié pendant des décennies des forêts, pêcheries et réseaux d'irrigation gérés collectivement par leurs usagers, parfois depuis des siècles.",
      "Elle a montré que ces communs durent quand les règles sont fixées par les usagers eux-mêmes, avec une surveillance et des sanctions graduées.",
      "Ses travaux lui ont valu le prix Nobel d'économie en 2009, la première femme à le recevoir."
    ],
    question: "Quels biens autour de vous pourraient être gérés en commun : un jardin, un local, des outils, des données ?",
    sources: [
      "Elinor Ostrom, La Gouvernance des biens communs, 1990",
      "Comité Nobel, annonce du prix 2009"
    ]
  },
  {
    id: "travail",
    alt: "secu",
    title: "Le travail",
    summary: "Le travail n'est pas une marchandise : c'est écrit noir sur blanc dans le droit international.",
    myth: "« Le salaire, c'est simplement le prix du travail fixé par l'offre et la demande. »",
    reality: [
      "En 1944, la Déclaration de Philadelphie de l'Organisation internationale du travail affirme : « le travail n'est pas une marchandise ».",
      "Le salaire minimum, les conventions collectives et le droit du travail sont des conquêtes qui retirent une partie du travail de la pure logique du marché.",
      "Une grande partie du travail utile (soin aux proches, bénévolat, tâches domestiques) n'est pas payée du tout."
    ],
    question: "Quel travail vous semble le plus utile à la société ? Est-il le mieux payé ?",
    sources: [
      "OIT, Déclaration de Philadelphie, 1944",
      "Alain Supiot, L'Esprit de Philadelphie, 2010"
    ]
  },
  {
    id: "tina",
    alt: "mondragon",
    title: "« Il n'y a pas d'alternative »",
    summary: "Nos économies sont déjà mixtes : le capitalisme n'en est qu'une partie.",
    myth: "« There is no alternative » (formule associée à Margaret Thatcher).",
    reality: [
      "Une économie réelle mêle des entreprises capitalistes, des services publics, l'économie sociale et solidaire, des communs et l'entraide familiale.",
      "En France, la protection sociale et les services publics représentent une part considérable de la richesse produite.",
      "Le sociologue Erik Olin Wright appelait « utopies réelles » ces institutions qui fonctionnent déjà selon d'autres règles."
    ],
    question: "Dans votre journée, combien de choses utilisez-vous qui ne sont pas produites pour faire du profit ?",
    sources: [
      "Erik Olin Wright, Utopies réelles, 2010",
      "Insee, comptes de la protection sociale"
    ]
  },
  {
    id: "concurrence",
    alt: "communs-num",
    title: "La concurrence",
    summary: "La concurrence tend souvent vers la concentration, et la coopération est aussi un moteur.",
    myth: "« La concurrence garantit les prix bas et l'innovation. »",
    reality: [
      "Dans de nombreux secteurs (numérique, semences, agroalimentaire), quelques entreprises dominent le marché.",
      "Une grande partie de l'infrastructure d'Internet repose sur des logiciels libres développés de manière coopérative.",
      "La recherche publique, financée collectivement, est à l'origine de nombreuses innovations commercialisées ensuite."
    ],
    question: "Pensez à une invention importante : qui l'a financée, et qui en a tiré les bénéfices ?",
    sources: [
      "Mariana Mazzucato, L'État entrepreneur, 2013",
      "Autorité de la concurrence, rapports sectoriels"
    ]
  }
];

/* Fiches « Alternatives » : des formes d'organisation qui existent déjà */
const ALTERNATIVES = [
  {
    id: "scop",
    title: "Les coopératives de travail (Scop)",
    category: "Travail",
    summary: "Des entreprises détenues majoritairement par leurs salariés, où chaque personne a une voix.",
    how: "Les salariés détiennent la majorité du capital et élisent leur direction selon le principe « une personne, une voix », quel que soit le capital détenu. Une part des bénéfices est obligatoirement mise en réserve pour l'entreprise.",
    plus: [
      "Les décisions restent entre les mains de celles et ceux qui travaillent.",
      "Les réserves impartageables rendent l'entreprise difficile à délocaliser ou à revendre.",
      "En France, plus de 4 000 Scop et Scic emploient environ 80 000 personnes."
    ],
    limits: [
      "Accès plus difficile aux capitaux extérieurs.",
      "La démocratie interne demande du temps et de la formation."
    ],
    sources: ["Confédération générale des Scop et des Scic, chiffres clés annuels", "Loi n° 78-763 du 19 juillet 1978 portant statut des Scop"]
  },
  {
    id: "mondragon",
    title: "Mondragon",
    category: "Travail",
    summary: "Un groupe de près d'une centaine de coopératives au Pays basque espagnol, né en 1956.",
    how: "Industrie, distribution, banque, université : les coopératives sont fédérées et se soutiennent mutuellement, par exemple en reclassant des travailleurs d'une coopérative en difficulté vers une autre.",
    plus: [
      "Environ 70 000 personnes, ce qui en fait l'un des plus grands groupes coopératifs au monde.",
      "Des écarts de salaires encadrés, bien plus faibles que dans les grands groupes classiques.",
      "Une banque et une université propres pour financer et former."
    ],
    limits: [
      "Beaucoup de filiales à l'étranger ne sont pas des coopératives.",
      "La faillite de Fagor Electrodomésticos en 2013 a montré que le modèle n'est pas à l'abri de la concurrence mondiale."
    ],
    sources: ["Mondragon Corporation, rapport annuel", "Erik Olin Wright, Utopies réelles, 2010, chapitre sur Mondragon"]
  },
  {
    id: "scopti",
    title: "Scop-TI (ex-Fralib)",
    category: "Travail",
    summary: "Après 1 336 jours de lutte, des salariés reprennent leur usine de thé en coopérative.",
    how: "En 2010, une multinationale décide de fermer l'usine de Gémenos (Bouches-du-Rhône). Les salariés occupent le site, obtiennent un accord en 2014 et relancent la production en Scop, avec la marque « 1336 ».",
    plus: [
      "Un exemple concret de reprise d'entreprise par ses salariés.",
      "Choix de privilégier des produits naturels et des filières locales."
    ],
    limits: [
      "Des années difficiles pour trouver des débouchés face aux grandes marques.",
      "Une situation économique qui reste fragile."
    ],
    sources: ["Scop-TI, site officiel", "Presse nationale et régionale, 2014"]
  },
  {
    id: "secu",
    title: "La Sécurité sociale",
    category: "Protection",
    summary: "Depuis 1945, une partie de nos revenus est mise en commun pour la santé, les retraites et la famille.",
    how: "Les cotisations prélevées sur les salaires financent directement des prestations : soins, retraites, allocations. À l'origine, les caisses étaient gérées majoritairement par des représentants des salariés. Le ministre Ambroise Croizat a porté sa mise en place.",
    plus: [
      "La santé et la vieillesse sont en grande partie sorties de la logique marchande.",
      "C'est une institution massive qui fonctionne depuis plus de 80 ans.",
      "Le principe : chacun cotise selon ses moyens et reçoit selon ses besoins."
    ],
    limits: [
      "La gestion par les salariés a été progressivement réduite au profit de l'État.",
      "Son financement fait l'objet de débats permanents (déficits, exonérations de cotisations)."
    ],
    sources: ["Ordonnances des 4 et 19 octobre 1945", "Bernard Friot, Puissances du salariat, 1998", "Comité d'histoire de la Sécurité sociale"]
  },
  {
    id: "communs-num",
    title: "Les communs numériques",
    category: "Communs",
    summary: "Wikipédia, Linux, OpenStreetMap : des ressources mondiales produites en commun.",
    how: "Des milliers de contributrices et contributeurs produisent un bien librement réutilisable, protégé par des licences libres qui empêchent son appropriation exclusive.",
    plus: [
      "Linux fait tourner la grande majorité des serveurs du web.",
      "Wikipédia est l'un des sites les plus consultés au monde, sans publicité ni actionnaires.",
      "Chacun peut utiliser, étudier, modifier et partager."
    ],
    limits: [
      "Forte dépendance au bénévolat et aux dons.",
      "De grandes entreprises en profitent souvent sans contribuer à la hauteur."
    ],
    sources: ["Fondation Wikimedia, rapports annuels", "Linux Foundation", "Fondation OpenStreetMap"]
  },
  {
    id: "communs-nat",
    title: "Les communs naturels",
    category: "Communs",
    summary: "Des ressources comme l'eau ou les pâturages gérées par leurs usagers, parfois depuis des siècles.",
    how: "Les usagers fixent eux-mêmes les règles d'accès et de partage, les font respecter et règlent les conflits. À Valence, en Espagne, le Tribunal des Eaux arbitre le partage de l'irrigation depuis le Moyen Âge.",
    plus: [
      "Elinor Ostrom a montré que ces systèmes peuvent être durables et efficaces.",
      "Le Tribunal des Eaux de Valence est inscrit au patrimoine culturel immatériel de l'UNESCO (2009)."
    ],
    limits: [
      "Ils fonctionnent mieux à l'échelle de communautés de taille limitée.",
      "Ils sont fragiles face aux privatisations et aux pressions extérieures."
    ],
    sources: ["Elinor Ostrom, La Gouvernance des biens communs, 1990", "UNESCO, liste du patrimoine culturel immatériel"]
  },
  {
    id: "amap",
    title: "Les AMAP",
    category: "Alimentation",
    summary: "Un partenariat direct entre une ferme et des habitants, qui paient la récolte à l'avance.",
    how: "Des consommateurs s'engagent sur une saison et préfinancent la production d'une ferme locale. Ils partagent les aléas (mauvaise météo, bonne récolte) avec le paysan ou la paysanne. La première AMAP française est née à Ollioules (Var) en 2001.",
    plus: [
      "Un revenu stable et prévisible pour la ferme.",
      "Pas d'intermédiaire : le prix est discuté entre les personnes concernées.",
      "Des liens directs entre ville et campagne."
    ],
    limits: [
      "L'engagement sur une saison et le paiement à l'avance peuvent exclure les foyers modestes.",
      "Le choix des produits est moins large qu'en magasin."
    ],
    sources: ["Réseau national des AMAP, charte des AMAP", "Miramap (Mouvement inter-régional des AMAP)"]
  },
  {
    id: "ssa",
    title: "La sécurité sociale de l'alimentation",
    category: "Alimentation",
    summary: "Une proposition à l'essai : une carte alimentaire pour tous, financée par cotisation.",
    how: "Sur le modèle de la Sécurité sociale, chaque personne recevrait un montant mensuel à dépenser auprès de producteurs conventionnés démocratiquement. Des expérimentations locales existent déjà, par exemple la caisse alimentaire commune de Montpellier lancée en 2023.",
    plus: [
      "Le droit à une alimentation choisie pour toutes et tous, sans stigmatisation.",
      "Les citoyens décident collectivement des produits et des producteurs soutenus."
    ],
    limits: [
      "C'est encore expérimental, à petite échelle.",
      "Le financement à l'échelle nationale reste à construire et fait débat."
    ],
    sources: ["Collectif pour une sécurité sociale de l'alimentation", "Caisse alimentaire commune de Montpellier"]
  },
  {
    id: "monnaie",
    title: "Les monnaies locales",
    category: "Finance",
    summary: "Des monnaies citoyennes qui circulent dans un territoire pour soutenir l'économie de proximité.",
    how: "On échange des euros contre une monnaie locale, utilisable uniquement chez des commerçants et associations partenaires. Les euros déposés en garantie sont souvent placés dans des banques éthiques. L'eusko, au Pays basque français, lancé en 2013, est l'une des plus importantes d'Europe.",
    plus: [
      "L'argent reste dans le territoire au lieu de partir vers la spéculation.",
      "Les partenaires s'engagent sur des critères sociaux et écologiques."
    ],
    limits: [
      "Les volumes restent faibles par rapport à l'euro.",
      "Le fonctionnement dépend beaucoup de l'engagement bénévole."
    ],
    sources: ["Association Euskal Moneta", "Mouvement Sol"]
  },
  {
    id: "banques",
    title: "Banques coopératives et finance solidaire",
    category: "Finance",
    summary: "Des banques détenues par leurs clients sociétaires, et une finance qui choisit où va l'argent.",
    how: "Dans une banque coopérative, les clients peuvent devenir sociétaires et voter. La Nef, coopérative de finances solidaires, finance uniquement des projets écologiques, sociaux ou culturels et publie la liste des prêts accordés.",
    plus: [
      "Une transparence possible sur l'usage de l'épargne.",
      "Le pouvoir n'est pas lié au montant du capital détenu."
    ],
    limits: [
      "Beaucoup de grandes banques coopératives se comportent aujourd'hui comme des banques classiques.",
      "La participation réelle des sociétaires aux votes est souvent faible."
    ],
    sources: ["La Nef, rapports annuels", "Finansol, baromètre de la finance solidaire"]
  },
  {
    id: "budget",
    title: "Le budget participatif",
    category: "Démocratie",
    summary: "Les habitants décident directement d'une partie des dépenses publiques.",
    how: "Lancé à Porto Alegre (Brésil) en 1989, le principe s'est diffusé dans des milliers de villes. À Paris, depuis 2014, environ 5 % du budget d'investissement est attribué à des projets proposés et votés par les habitants.",
    plus: [
      "Les priorités viennent des quartiers eux-mêmes.",
      "C'est une école concrète de la démocratie."
    ],
    limits: [
      "Il ne porte souvent que sur une petite part du budget.",
      "La participation est inégale selon les quartiers et les publics."
    ],
    sources: ["Banque mondiale, études sur Porto Alegre", "Ville de Paris, budget participatif"]
  },
  {
    id: "logement",
    title: "Le logement hors marché",
    category: "Logement",
    summary: "À Vienne ou à Zurich, une grande partie des habitants vit dans des logements non spéculatifs.",
    how: "À Vienne, la ville possède et subventionne un très grand parc de logements, où vit une large part de la population. À Zurich, environ un logement sur quatre est non lucratif (coopératives et logements municipaux). En France, la loi ALUR de 2014 a reconnu les coopératives d'habitants.",
    plus: [
      "Des loyers durablement plus bas que sur le marché privé.",
      "Une mixité sociale préservée dans les centres-villes."
    ],
    limits: [
      "Il faut beaucoup de foncier et des financements publics importants.",
      "Les listes d'attente sont souvent longues."
    ],
    sources: ["Ville de Vienne, Wiener Wohnen", "Ville de Zurich, statistiques du logement", "Loi ALUR n° 2014-366"]
  }
];

/* Quiz */
const QUIZ = [
  {
    q: "Quelle part de l'emploi salarié en France relève de l'économie sociale et solidaire (ESS) ?",
    options: ["Moins de 1 %", "Environ 10 %", "Environ 50 %"],
    answer: 1,
    explain: "L'ESS (associations, coopératives, mutuelles, fondations) emploie environ 2,6 millions de salariés, soit environ 10 % de l'emploi salarié."
  },
  {
    q: "Qui a reçu le prix Nobel d'économie en 2009 pour ses travaux sur les communs ?",
    options: ["Elinor Ostrom", "Milton Friedman", "Thomas Piketty"],
    answer: 0,
    explain: "Elinor Ostrom a montré que des communautés peuvent gérer durablement des ressources partagées. C'était la première femme lauréate."
  },
  {
    q: "Dans une Scop, combien de voix a un salarié qui détient beaucoup de capital ?",
    options: ["Autant de voix que d'actions", "Une seule voix, comme tout le monde", "Aucune voix"],
    answer: 1,
    explain: "C'est le principe coopératif : une personne, une voix, quel que soit le capital détenu."
  },
  {
    q: "Quel texte international affirme que « le travail n'est pas une marchandise » ?",
    options: ["Le traité de Rome (1957)", "La Déclaration de Philadelphie (1944)", "Le traité de Maastricht (1992)"],
    answer: 1,
    explain: "La Déclaration de Philadelphie de l'OIT, adoptée en 1944, pose ce principe fondateur."
  },
  {
    q: "Où est né le budget participatif en 1989 ?",
    options: ["À Porto Alegre", "À Paris", "À Stockholm"],
    answer: 0,
    explain: "Porto Alegre, au Brésil, a lancé le premier budget participatif. Le principe a été repris par des milliers de villes."
  },
  {
    q: "Le PIB augmente-t-il quand on doit nettoyer une marée noire ?",
    options: ["Oui", "Non"],
    answer: 0,
    explain: "Oui : les dépenses de nettoyage sont de la production marchande. C'est une des raisons pour lesquelles le PIB ne mesure pas le bien-être."
  },
  {
    q: "Combien de jours ont duré la lutte des salariés de Fralib avant de créer leur coopérative ?",
    options: ["36 jours", "336 jours", "1 336 jours"],
    answer: 2,
    explain: "1 336 jours, qui ont donné leur nom à la marque de thé de Scop-TI."
  },
  {
    q: "Qu'est-ce qu'une AMAP ?",
    options: [
      "Une chaîne de supermarchés bio",
      "Un partenariat où des habitants préfinancent la récolte d'une ferme locale",
      "Une aide publique aux agriculteurs"
    ],
    answer: 1,
    explain: "Les consommateurs s'engagent sur une saison et partagent les aléas avec la ferme. La première AMAP française est née en 2001."
  }
];

/* Pistes pour agir */
const ACTIONS = [
  { title: "S'informer et en parler", text: "Partagez une fiche, organisez une discussion entre amis, au travail ou dans une association. L'éducation populaire part de l'expérience de chacun." },
  { title: "Consommer autrement", text: "Rejoignez une AMAP, une épicerie coopérative ou utilisez la monnaie locale de votre territoire." },
  { title: "Placer son épargne", text: "Une banque coopérative ou un produit d'épargne solidaire permet de savoir ce que finance votre argent." },
  { title: "Participer", text: "Votez au budget participatif de votre ville, assistez aux assemblées de votre mutuelle ou de votre coopérative." },
  { title: "Contribuer aux communs", text: "Corrigez un article Wikipédia, cartographiez votre quartier sur OpenStreetMap, rejoignez un jardin partagé." },
  { title: "Entreprendre en coopérative", text: "Les unions régionales des Scop accompagnent la création et la reprise d'entreprises par les salariés." },
  { title: "S'engager collectivement", text: "Syndicats, associations, collectifs d'habitants : la plupart des alternatives présentées ici sont nées de luttes collectives." }
];

/* Bibliographie */
const READINGS = [
  { author: "Karl Polanyi", title: "La Grande Transformation", year: 1944, note: "Comment le marché « autorégulateur » a été construit." },
  { author: "Elinor Ostrom", title: "La Gouvernance des biens communs", year: 1990, note: "La gestion collective des ressources, étudiée sur le terrain." },
  { author: "Erik Olin Wright", title: "Utopies réelles", year: 2010, note: "Panorama des institutions qui fonctionnent autrement." },
  { author: "Bernard Friot", title: "L'Enjeu du salaire", year: 2012, note: "La Sécurité sociale comme modèle à étendre." },
  { author: "Kate Raworth", title: "La Théorie du donut", year: 2017, note: "Une économie entre plancher social et plafond écologique." },
  { author: "Thomas Piketty", title: "Capital et idéologie", year: 2019, note: "L'histoire des inégalités et des systèmes qui les justifient." },
  { author: "Mariana Mazzucato", title: "L'État entrepreneur", year: 2013, note: "Le rôle de l'investissement public dans l'innovation." },
  { author: "Alain Supiot", title: "L'Esprit de Philadelphie", year: 2010, note: "La justice sociale face au marché total." }
];

/* Carte : quelques exemples emblématiques (sélection, pas un recensement) */
const PLACES = [
  { id: "scopti", name: "Scop-TI (thés 1336)", town: "Gémenos", lat: 43.295, lon: 5.628, category: "Travail", text: "Usine de thé reprise en coopérative par ses salariés en 2014, après 1 336 jours de lutte.", link: "scopti" },
  { id: "acome", name: "Acome", town: "Mortain-Bocage", lat: 48.648, lon: -0.94, category: "Travail", text: "Fabricant de câbles, l'une des plus grandes Scop de France.", link: "scop" },
  { id: "ambiance-bois", name: "Ambiance Bois", town: "Faux-la-Montagne", lat: 45.75, lon: 1.93, category: "Travail", text: "Scierie et construction bois sur le plateau de Millevaches, gérée collectivement par ses salariés depuis 1988.", link: "scop" },
  { id: "mondragon", name: "Mondragon", town: "Arrasate (Espagne)", lat: 43.064, lon: -2.49, category: "Travail", text: "Le plus grand groupe coopératif du Pays basque, fondé en 1956.", link: "mondragon" },
  { id: "amap", name: "Première AMAP de France", town: "Ollioules", lat: 43.139, lon: 5.847, category: "Alimentation", text: "C'est ici qu'est née la première AMAP française, en 2001.", link: "amap" },
  { id: "caisse", name: "Caisse alimentaire commune", town: "Montpellier", lat: 43.611, lon: 3.877, category: "Alimentation", text: "Expérimentation d'une sécurité sociale de l'alimentation, lancée en 2023.", link: "ssa" },
  { id: "eusko", name: "L'eusko", town: "Bayonne", lat: 43.493, lon: -1.475, category: "Finance", text: "Monnaie locale du Pays basque français, lancée en 2013, l'une des plus importantes d'Europe.", link: "monnaie" },
  { id: "gonette", name: "La Gonette", town: "Lyon", lat: 45.757, lon: 4.832, category: "Finance", text: "Monnaie locale citoyenne de la région lyonnaise.", link: "monnaie" },
  { id: "nef", name: "La Nef", town: "Vaulx-en-Velin", lat: 45.778, lon: 4.92, category: "Finance", text: "Coopérative de finances solidaires qui publie la liste des projets qu'elle finance.", link: "banques" },
  { id: "village-vertical", name: "Le Village Vertical", town: "Villeurbanne", lat: 45.771, lon: 4.88, category: "Logement", text: "Coopérative d'habitants pionnière en France, ouverte en 2013.", link: "logement" },
  { id: "budget-paris", name: "Budget participatif", town: "Paris", lat: 48.857, lon: 2.352, category: "Démocratie", text: "Depuis 2014, les habitants proposent et votent des projets financés par la ville.", link: "budget" },
  { id: "enercoop", name: "Enercoop", town: "Paris", lat: 48.885, lon: 2.40, category: "Énergie", text: "Fournisseur d'électricité renouvelable organisé en coopérative (Scic), créé en 2005.", link: null },
  { id: "familistere", name: "Familistère de Guise", town: "Guise", lat: 49.899, lon: 3.628, category: "Histoire", text: "Cité ouvrière fondée par Jean-Baptiste Godin. L'usine a été gérée en association coopérative de 1880 à 1968.", link: null },
  { id: "lip", name: "Lip", town: "Besançon", lat: 47.238, lon: 6.024, category: "Histoire", text: "En 1973, les salariés de l'horlogerie relancent eux-mêmes la production : « On fabrique, on vend, on se paie ».", link: null }
];

const CATEGORY_COLORS = {
  "Travail": "#c2410c", "Alimentation": "#15803d", "Finance": "#7c3aed",
  "Logement": "#0369a1", "Démocratie": "#be185d", "Énergie": "#ca8a04", "Histoire": "#57534e"
};

/* Villes proposées pour « près de chez moi » */
const CITIES = [
  ["Ajaccio", 41.919, 8.739], ["Amiens", 49.894, 2.296], ["Angers", 47.478, -0.563], ["Avignon", 43.949, 4.806],
  ["Bayonne", 43.493, -1.475], ["Besançon", 47.238, 6.024], ["Bordeaux", 44.838, -0.579], ["Brest", 48.39, -4.486],
  ["Caen", 49.183, -0.371], ["Clermont-Ferrand", 45.777, 3.087], ["Dijon", 47.322, 5.041], ["Grenoble", 45.188, 5.724],
  ["La Rochelle", 46.16, -1.151], ["Le Havre", 49.494, 0.108], ["Lille", 50.629, 3.057], ["Limoges", 45.833, 1.262],
  ["Lyon", 45.764, 4.835], ["Marseille", 43.296, 5.37], ["Metz", 49.119, 6.175], ["Montpellier", 43.611, 3.877],
  ["Nancy", 48.692, 6.184], ["Nantes", 47.218, -1.554], ["Nice", 43.71, 7.262], ["Orléans", 47.903, 1.909],
  ["Paris", 48.857, 2.352], ["Pau", 43.295, -0.371], ["Perpignan", 42.699, 2.895], ["Poitiers", 46.58, 0.34],
  ["Reims", 49.258, 4.032], ["Rennes", 48.117, -1.678], ["Rouen", 49.443, 1.099], ["Strasbourg", 48.573, 7.752],
  ["Toulon", 43.124, 5.928], ["Toulouse", 43.605, 1.444], ["Tours", 47.394, 0.685]
].map(([name, lat, lon]) => ({ name, lat, lon }));

/* Recherches à lancer près de chez soi (OpenStreetMap) */
const LOCAL_SEARCHES = ["AMAP", "épicerie coopérative", "jardin partagé", "ressourcerie", "recyclerie", "tiers-lieu"];

/* Réseaux qui recensent les alternatives partout en France */
const DIRECTORIES = [
  { name: "Les Scop et Scic", url: "https://www.les-scop.coop/", text: "Le réseau des coopératives de travail, avec ses unions régionales." },
  { name: "Miramap", url: "https://miramap.org/", text: "Le mouvement des AMAP et ses réseaux régionaux." },
  { name: "Mouvement Sol", url: "https://sol-monnaies-locales.org/", text: "Le réseau des monnaies locales citoyennes." },
  { name: "ESS France", url: "https://www.ess-france.org/", text: "La chambre française de l'économie sociale et solidaire." },
  { name: "Habitat participatif France", url: "https://www.habitatparticipatif-france.fr/", text: "Coopératives d'habitants et projets d'habitat partagé." }
];
