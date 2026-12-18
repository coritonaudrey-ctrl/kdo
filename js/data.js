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

/*
 * Quiz : chaque partie tire des questions au hasard et mélange les réponses.
 * « answer » est l'index de la bonne réponse dans « options ».
 * « link » (facultatif) renvoie vers la fiche qui approfondit le sujet.
 */
const QUIZ = [
  /* Comprendre */
  {
    q: "Le PIB augmente-t-il quand on doit nettoyer une marée noire ?",
    options: ["Oui", "Non"], answer: 0, order: true, link: "comprendre/croissance",
    explain: "Oui : les dépenses de nettoyage sont de la production marchande. C'est une des raisons pour lesquelles le PIB ne mesure pas le bien-être."
  },
  {
    q: "Qui avertissait dès 1934 que le revenu national ne mesure pas le bien-être d'une nation ?",
    options: ["Simon Kuznets, qui a conçu la comptabilité nationale", "Adam Smith", "Milton Friedman"], answer: 0, link: "comprendre/croissance",
    explain: "Simon Kuznets, l'un des pères du calcul du revenu national, mettait lui-même en garde contre cet usage."
  },
  {
    q: "Qu'a recommandé la commission Stiglitz-Sen-Fitoussi en 2009 ?",
    options: ["De compléter le PIB par d'autres indicateurs : santé, inégalités, environnement", "De supprimer toute statistique économique", "De mesurer la réussite d'un pays uniquement par sa Bourse"], answer: 0, link: "comprendre/croissance",
    explain: "La commission a recommandé de mesurer aussi la qualité de vie, les inégalités et la soutenabilité."
  },
  {
    q: "Selon les scientifiques des « limites planétaires », plusieurs seuils écologiques sont-ils déjà dépassés ?",
    options: ["Oui", "Non, aucun"], answer: 0, order: true, link: "comprendre/croissance",
    explain: "Oui : les travaux lancés par Johan Rockström en 2009 montrent que plusieurs limites (climat, biodiversité…) sont déjà franchies."
  },
  {
    q: "Quel livre de Karl Polanyi montre que le « marché autorégulateur » a été construit par l'État ?",
    options: ["La Grande Transformation", "La Richesse des nations", "Le Capital au XXIᵉ siècle"], answer: 0, link: "comprendre/marche",
    explain: "Dans La Grande Transformation (1944), Polanyi montre que le marché du XIXᵉ siècle a été imposé par des lois, pas apparu tout seul."
  },
  {
    q: "Quel texte international affirme que « le travail n'est pas une marchandise » ?",
    options: ["Le traité de Rome (1957)", "La Déclaration de Philadelphie (1944)", "Le traité de Maastricht (1992)"], answer: 1, link: "comprendre/travail",
    explain: "La Déclaration de Philadelphie de l'Organisation internationale du travail, adoptée en 1944, pose ce principe fondateur."
  },
  {
    q: "À quelle personnalité est associée la formule « There is no alternative » (il n'y a pas d'alternative) ?",
    options: ["Margaret Thatcher", "Karl Marx", "Franklin D. Roosevelt"], answer: 0, link: "comprendre/tina",
    explain: "La formule est associée à Margaret Thatcher, Première ministre britannique de 1979 à 1990."
  },
  {
    q: "Dans de nombreux pays riches, comment a évolué la part des salaires dans la valeur ajoutée depuis les années 1980 ?",
    options: ["Elle a reculé", "Elle a doublé", "Elle n'a pas bougé du tout"], answer: 0, link: "comprendre/profit",
    explain: "L'OCDE et l'OIT constatent un recul de la part du travail dans de nombreux pays : le partage de la valeur n'est pas figé."
  },
  {
    q: "Qui a reçu le prix Nobel d'économie en 2009 pour ses travaux sur les communs ?",
    options: ["Elinor Ostrom", "Milton Friedman", "Thomas Piketty"], answer: 0, link: "comprendre/propriete",
    explain: "Elinor Ostrom a montré que des communautés peuvent gérer durablement des ressources partagées. C'était la première femme lauréate."
  },

  /* Travail et entreprises */
  {
    q: "Dans une Scop, combien de voix a un salarié qui détient beaucoup de capital ?",
    options: ["Autant de voix que d'actions", "Une seule voix, comme tout le monde", "Aucune voix"], answer: 1, link: "alternatives/scop",
    explain: "C'est le principe coopératif : une personne, une voix, quel que soit le capital détenu."
  },
  {
    q: "Dans une Scop, une part des bénéfices est obligatoirement…",
    options: ["Mise en réserve pour l'entreprise", "Versée à des actionnaires extérieurs", "Reversée à l'État"], answer: 0, link: "alternatives/scop",
    explain: "Ces réserves impartageables renforcent l'entreprise et la rendent difficile à revendre ou à délocaliser."
  },
  {
    q: "En quelle année est né le groupe coopératif de Mondragon, au Pays basque ?",
    options: ["1956", "1999", "1890"], answer: 0, link: "alternatives/mondragon",
    explain: "Mondragon est né en 1956. Il regroupe aujourd'hui environ 70 000 travailleuses et travailleurs."
  },
  {
    q: "Combien de jours ont duré la lutte des salariés de Fralib avant de créer leur coopérative ?",
    options: ["36 jours", "336 jours", "1 336 jours"], answer: 2, order: true, link: "alternatives/scopti",
    explain: "1 336 jours, qui ont donné leur nom à la marque de thé de Scop-TI."
  },
  {
    q: "En 1973, que font les salariés de l'horlogerie Lip à Besançon ?",
    options: ["Ils relancent eux-mêmes la production : « On fabrique, on vend, on se paie »", "Ils rachètent l'entreprise en Bourse", "Ils déménagent l'usine en Suisse"], answer: 0, link: "carte",
    explain: "La lutte des Lip est devenue un symbole de l'autogestion en France."
  },
  {
    q: "Qui a fondé le Familistère de Guise, cité ouvrière gérée en association coopérative de 1880 à 1968 ?",
    options: ["Jean-Baptiste Godin", "André Michelin", "Louis Renault"], answer: 0, link: "carte",
    explain: "L'industriel Jean-Baptiste Godin, fabricant de poêles, a confié son usine à une association coopérative de travailleurs."
  },
  {
    q: "Quelle part de l'emploi salarié en France relève de l'économie sociale et solidaire (ESS) ?",
    options: ["Moins de 1 %", "Environ 10 %", "Environ 50 %"], answer: 1, order: true, link: "alternatives",
    explain: "L'ESS (associations, coopératives, mutuelles, fondations) emploie environ 2,6 millions de salariés, soit environ 10 % de l'emploi salarié."
  },
  {
    q: "Lesquelles de ces structures font partie de l'économie sociale et solidaire ?",
    options: ["Associations, coopératives, mutuelles et fondations", "Uniquement les associations", "Uniquement les entreprises publiques"], answer: 0, link: "alternatives",
    explain: "L'ESS rassemble des structures qui ont en commun une gouvernance démocratique et une lucrativité limitée."
  },

  /* Protection sociale et communs */
  {
    q: "En quelle année a été créée la Sécurité sociale en France ?",
    options: ["1945", "1968", "1981"], answer: 0, order: true, link: "alternatives/secu",
    explain: "Les ordonnances d'octobre 1945 créent la Sécurité sociale, financée par les cotisations sur les salaires."
  },
  {
    q: "Quel ministre a porté la mise en place de la Sécurité sociale ?",
    options: ["Ambroise Croizat", "Jean Jaurès", "Léon Blum"], answer: 0, link: "alternatives/secu",
    explain: "Ambroise Croizat, ministre du Travail de 1945 à 1947, a conduit la mise en place des caisses."
  },
  {
    q: "Comment Wikipédia est-elle principalement financée ?",
    options: ["Par la publicité", "Par les dons", "Par des abonnements payants"], answer: 1, link: "alternatives/communs-num",
    explain: "Wikipédia ne contient pas de publicité : la fondation Wikimedia vit essentiellement des dons."
  },
  {
    q: "Que permet une licence libre, comme celle des logiciels libres ?",
    options: ["Utiliser, étudier, modifier et partager", "Seulement lire, sans rien copier", "Utiliser gratuitement pendant 30 jours"], answer: 0, link: "alternatives/communs-num",
    explain: "Ces quatre libertés empêchent qu'un commun soit approprié par une seule entreprise."
  },
  {
    q: "Que fait le Tribunal des Eaux de Valence, en Espagne, depuis le Moyen Âge ?",
    options: ["Il arbitre le partage de l'eau d'irrigation entre paysans", "Il fixe le prix de l'eau en Bourse", "Il juge les pirates en Méditerranée"], answer: 0, link: "alternatives/communs-nat",
    explain: "C'est un exemple célèbre de commun géré par ses usagers, inscrit au patrimoine immatériel de l'UNESCO."
  },

  /* Alimentation, argent, logement, démocratie */
  {
    q: "Qu'est-ce qu'une AMAP ?",
    options: ["Une chaîne de supermarchés bio", "Un partenariat où des habitants préfinancent la récolte d'une ferme locale", "Une aide publique aux agriculteurs"], answer: 1, link: "alternatives/amap",
    explain: "Les consommateurs s'engagent sur une saison et partagent les aléas avec la ferme."
  },
  {
    q: "Où est née la première AMAP française, en 2001 ?",
    options: ["À Ollioules, dans le Var", "À Paris", "À Lille"], answer: 0, link: "alternatives/amap",
    explain: "La première AMAP française est née à Ollioules, près de Toulon, en 2001."
  },
  {
    q: "Dans quelle région circule l'eusko, l'une des plus importantes monnaies locales d'Europe ?",
    options: ["Le Pays basque", "La Bretagne", "L'Alsace"], answer: 0, link: "alternatives/monnaie",
    explain: "L'eusko a été lancé en 2013 dans le Pays basque français."
  },
  {
    q: "Où est né le budget participatif, en 1989 ?",
    options: ["À Porto Alegre", "À Paris", "À Stockholm"], answer: 0, link: "alternatives/budget",
    explain: "Porto Alegre, au Brésil, a lancé le premier budget participatif. Le principe a été repris par des milliers de villes."
  },
  {
    q: "À Paris, quelle part du budget d'investissement est confiée au budget participatif ?",
    options: ["Environ 5 %", "Environ 50 %", "Moins de 0,01 %"], answer: 0, link: "alternatives/budget",
    explain: "Environ 5 % du budget d'investissement : c'est significatif, mais cela reste une petite partie des décisions."
  },
  {
    q: "À Zurich, quelle part des logements est non lucrative (coopératives et logements municipaux) ?",
    options: ["Environ un sur quatre", "Environ un sur cent", "Neuf sur dix"], answer: 0, link: "alternatives/logement",
    explain: "Environ un logement sur quatre échappe à la logique spéculative, ce qui contribue à des loyers plus bas."
  },
  /* Courants */
  {
    q: "Qui a écrit « La propriété, c'est le vol ! » en 1840 ?",
    options: ["Pierre-Joseph Proudhon", "Karl Marx", "Jean Jaurès"], answer: 0, link: "courants/anarchisme",
    explain: "Proudhon, dans Qu'est-ce que la propriété ?. Il est aussi le premier à s'être revendiqué anarchiste."
  },
  {
    q: "En quelle année Marx et Engels publient-ils le Manifeste du parti communiste ?",
    options: ["1789", "1848", "1917"], answer: 1, order: true, link: "courants/marxisme",
    explain: "En 1848, l'année des révolutions en Europe."
  },
  {
    q: "Combien de jours a duré la Commune de Paris en 1871 ?",
    options: ["7 jours", "72 jours", "2 ans"], answer: 1, order: true, link: "courants/commune",
    explain: "Du 18 mars au 28 mai 1871, soit 72 jours, avant d'être écrasée lors de la Semaine sanglante."
  },
  {
    q: "Qu'affirme la Charte d'Amiens, adoptée par la CGT en 1906 ?",
    options: ["L'indépendance des syndicats vis-à-vis des partis politiques", "L'interdiction du droit de grève", "La fusion de la CGT avec un parti"], answer: 0, link: "courants/syndicalisme",
    explain: "Elle défend aussi la « double besogne » : améliorer le quotidien et préparer une transformation de la société."
  },
  {
    q: "Quel gouvernement a instauré les congés payés en France ?",
    options: ["Le Front populaire, en 1936", "Napoléon III, en 1860", "Le général de Gaulle, en 1958"], answer: 0, link: "courants/social-democratie",
    explain: "Les deux premières semaines de congés payés sont votées en 1936, sous le gouvernement de Léon Blum, après une vague de grèves."
  },
  {
    q: "Où est né le Parti communiste français, en 1920 ?",
    options: ["Au congrès de Tours", "À la Commune de Paris", "À Moscou"], answer: 0, link: "courants/communisme",
    explain: "Au congrès de Tours, la majorité de la SFIO choisit d'adhérer à l'Internationale communiste."
  },
  {
    q: "Quel penseur anarchiste a écrit L'Entraide (1902) pour montrer que la coopération est un moteur de l'évolution ?",
    options: ["Pierre Kropotkine", "Charles Darwin", "Lénine"], answer: 0, link: "courants/anarchisme",
    explain: "Kropotkine répondait à ceux qui ne voyaient dans la nature que la lutte de tous contre tous."
  },
  {
    q: "Quelle hausse du salaire minimum (SMIG) obtiennent les accords de Grenelle en mai 1968 ?",
    options: ["Environ 3 %", "35 %", "Il double"], answer: 1, order: true, link: "courants/extreme-gauche",
    explain: "Le SMIG est augmenté de 35 %, à l'issue de la plus grande grève générale de l'histoire de France."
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

/* Carte : quelques exemples emblématiques (sélection, pas un recensement).
 * « link » renvoie vers une fiche : "alternatives/…" ou "courants/…". */
const PLACES = [
  /* Travail */
  { id: "scopti", name: "Scop-TI (thés 1336)", town: "Gémenos", lat: 43.295, lon: 5.628, category: "Travail", text: "Usine de thé reprise en coopérative par ses salariés en 2014, après 1 336 jours de lutte.", link: "alternatives/scopti" },
  { id: "acome", name: "Acome", town: "Mortain-Bocage", lat: 48.648, lon: -0.94, category: "Travail", text: "Fabricant de câbles, l'une des plus grandes Scop de France.", link: "alternatives/scop" },
  { id: "ambiance-bois", name: "Ambiance Bois", town: "Faux-la-Montagne", lat: 45.75, lon: 1.93, category: "Travail", text: "Scierie et construction bois sur le plateau de Millevaches, gérée collectivement par ses salariés depuis 1988.", link: "alternatives/scop" },
  { id: "mondragon", name: "Mondragon", town: "Arrasate (Espagne)", lat: 43.064, lon: -2.49, category: "Travail", text: "Le plus grand groupe coopératif du Pays basque, fondé en 1956.", link: "alternatives/mondragon" },
  { id: "up", name: "Groupe Up (ex-Chèque Déjeuner)", town: "Gennevilliers", lat: 48.933, lon: 2.293, category: "Travail", text: "Créée en coopérative en 1964, l'entreprise des titres-restaurant est devenue un groupe international, toujours sous statut Scop.", link: "alternatives/scop" },
  { id: "duralex", name: "Duralex", town: "La Chapelle-Saint-Mesmin", lat: 47.89, lon: 1.83, category: "Travail", text: "La célèbre verrerie a été reprise en Scop par ses salariés en 2024.", link: "alternatives/scop" },
  { id: "ceralep", name: "Ceralep", town: "Saint-Vallier", lat: 45.176, lon: 4.819, category: "Travail", text: "Fabricant d'isolateurs en porcelaine repris en coopérative par ses salariés en 2004.", link: "alternatives/scop" },
  { id: "fabrique-sud", name: "La Fabrique du Sud", town: "Carcassonne", lat: 43.213, lon: 2.353, category: "Travail", text: "Après la fermeture de leur usine de glaces, des salariés la relancent en Scop en 2014, avec la marque La Belle Aude.", link: "alternatives/scop" },
  { id: "coopaname", name: "Coopaname", town: "Paris", lat: 48.865, lon: 2.40, category: "Travail", text: "Coopérative d'activité et d'emploi créée en 2004 : des indépendants deviennent salariés et associés d'une entreprise partagée.", link: "alternatives/scop" },

  /* Alimentation */
  { id: "amap", name: "Première AMAP de France", town: "Ollioules", lat: 43.139, lon: 5.847, category: "Alimentation", text: "C'est ici qu'est née la première AMAP française, en 2001.", link: "alternatives/amap" },
  { id: "caisse", name: "Caisse alimentaire commune", town: "Montpellier", lat: 43.611, lon: 3.877, category: "Alimentation", text: "Expérimentation d'une sécurité sociale de l'alimentation, lancée en 2023.", link: "alternatives/ssa" },
  { id: "la-louve", name: "La Louve", town: "Paris", lat: 48.892, lon: 2.352, category: "Alimentation", text: "Supermarché coopératif et participatif ouvert en 2016 : les membres sont propriétaires et y travaillent quelques heures par mois.", link: null },
  { id: "mouans", name: "Cantines 100 % bio", town: "Mouans-Sartoux", lat: 43.62, lon: 6.97, category: "Alimentation", text: "La commune a créé une régie agricole municipale qui fournit ses cantines scolaires, entièrement bio.", link: null },

  /* Finance */
  { id: "eusko", name: "L'eusko", town: "Bayonne", lat: 43.493, lon: -1.475, category: "Finance", text: "Monnaie locale du Pays basque français, lancée en 2013, l'une des plus importantes d'Europe.", link: "alternatives/monnaie" },
  { id: "gonette", name: "La Gonette", town: "Lyon", lat: 45.757, lon: 4.832, category: "Finance", text: "Monnaie locale citoyenne de la région lyonnaise.", link: "alternatives/monnaie" },
  { id: "sol-violette", name: "Le Sol-Violette", town: "Toulouse", lat: 43.605, lon: 1.444, category: "Finance", text: "Monnaie locale toulousaine lancée en 2011, l'une des pionnières en France.", link: "alternatives/monnaie" },
  { id: "stuck", name: "Le Stück", town: "Strasbourg", lat: 48.573, lon: 7.752, category: "Finance", text: "Monnaie locale de l'Eurométropole de Strasbourg.", link: "alternatives/monnaie" },
  { id: "leman", name: "Le Léman", town: "Genève (Suisse)", lat: 46.204, lon: 6.143, category: "Finance", text: "Monnaie locale transfrontalière du bassin lémanique, utilisable en France et en Suisse.", link: "alternatives/monnaie" },
  { id: "wir", name: "Banque WIR", town: "Bâle (Suisse)", lat: 47.558, lon: 7.587, category: "Finance", text: "Coopérative fondée en 1934 en pleine crise : des PME s'accordent du crédit entre elles dans leur propre monnaie complémentaire.", link: "alternatives/monnaie" },
  { id: "nef", name: "La Nef", town: "Vaulx-en-Velin", lat: 45.778, lon: 4.92, category: "Finance", text: "Coopérative de finances solidaires qui publie la liste des projets qu'elle finance.", link: "alternatives/banques" },

  /* Logement */
  { id: "village-vertical", name: "Le Village Vertical", town: "Villeurbanne", lat: 45.771, lon: 4.88, category: "Logement", text: "Coopérative d'habitants pionnière en France, ouverte en 2013.", link: "alternatives/logement" },
  { id: "babayagas", name: "La Maison des Babayagas", town: "Montreuil", lat: 48.861, lon: 2.443, category: "Logement", text: "Une résidence pour femmes âgées pensée et autogérée par ses habitantes, ouverte en 2013.", link: "alternatives/logement" },

  /* Démocratie */
  { id: "budget-paris", name: "Budget participatif", town: "Paris", lat: 48.857, lon: 2.352, category: "Démocratie", text: "Depuis 2014, les habitants proposent et votent des projets financés par la ville.", link: "alternatives/budget" },
  { id: "saillans", name: "Gouvernance participative", town: "Saillans", lat: 44.70, lon: 5.195, category: "Démocratie", text: "En 2014, ce village de la Drôme élit une liste collégiale qui associe les habitants à toutes les décisions municipales.", link: "alternatives/budget" },
  { id: "kingersheim", name: "Maison de la citoyenneté", town: "Kingersheim", lat: 47.79, lon: 7.33, category: "Démocratie", text: "Une commune alsacienne qui a fait de la démocratie participative une méthode, avec des conseils réunissant élus, habitants et experts.", link: "alternatives/budget" },

  /* Services publics */
  { id: "dunkerque", name: "Bus gratuits", town: "Dunkerque", lat: 51.034, lon: 2.377, category: "Services publics", text: "Depuis 2018, tout le réseau de bus de l'agglomération est gratuit pour tout le monde.", link: null },
  { id: "montpellier-tram", name: "Transports gratuits", town: "Montpellier", lat: 43.60, lon: 3.895, category: "Services publics", text: "Depuis fin 2023, bus et tramways sont gratuits pour les habitants de la métropole.", link: null },
  { id: "case-sante", name: "La Case de santé", town: "Toulouse", lat: 43.611, lon: 1.435, category: "Services publics", text: "Centre de santé communautaire où soignants et habitants construisent ensemble l'accès aux soins.", link: null },

  /* Énergie */
  { id: "enercoop", name: "Enercoop", town: "Paris", lat: 48.885, lon: 2.40, category: "Énergie", text: "Fournisseur d'électricité renouvelable organisé en coopérative (Scic), créé en 2005.", link: null },
  { id: "beganne", name: "Parc éolien citoyen", town: "Béganne", lat: 47.60, lon: -2.24, category: "Énergie", text: "Premier parc éolien de France financé et détenu par des citoyens, mis en service en 2014.", link: null },
  { id: "ungersheim", name: "Village en transition", town: "Ungersheim", lat: 47.878, lon: 7.31, category: "Énergie", text: "Centrale solaire, régie agricole, cantine bio, monnaie locale : un village qui organise sa transition écologique.", link: null },

  /* Communs */
  { id: "larzac", name: "Les terres du Larzac", town: "La Cavalerie", lat: 44.01, lon: 3.16, category: "Communs", text: "Après dix ans de lutte paysanne contre l'extension d'un camp militaire (1971-1981), les terres sont gérées collectivement par les paysans eux-mêmes.", link: "alternatives/communs-nat" },
  { id: "belle-de-mai", name: "La Friche la Belle de Mai", town: "Marseille", lat: 43.31, lon: 5.39, category: "Communs", text: "Une ancienne manufacture de tabac devenue lieu culturel, gérée par une coopérative (Scic) qui associe artistes, habitants et collectivités.", link: null },

  /* Histoire */
  { id: "canuts", name: "La révolte des canuts", town: "Lyon (Croix-Rousse)", lat: 45.775, lon: 4.832, category: "Histoire", text: "En 1831, les ouvriers de la soie se soulèvent : « Vivre en travaillant ou mourir en combattant ».", link: "courants/socialisme" },
  { id: "commune-montmartre", name: "Début de la Commune", town: "Paris (Montmartre)", lat: 48.8867, lon: 2.3431, category: "Histoire", text: "Le 18 mars 1871, les Parisiens empêchent l'armée de reprendre les canons de la butte : la Commune commence.", link: "courants/commune" },
  { id: "fourmies", name: "La fusillade de Fourmies", town: "Fourmies", lat: 50.016, lon: 4.054, category: "Histoire", text: "Le 1er mai 1891, la troupe tire sur des ouvriers qui manifestent pour la journée de huit heures : neuf morts.", link: "courants/syndicalisme" },
  { id: "carmaux", name: "Les mineurs de Carmaux", town: "Carmaux", lat: 44.05, lon: 2.158, category: "Histoire", text: "Après la grève de 1892, les mineurs élisent Jean Jaurès député en 1893.", link: "courants/social-democratie" },
  { id: "familistere", name: "Familistère de Guise", town: "Guise", lat: 49.899, lon: 3.628, category: "Histoire", text: "Cité ouvrière fondée par Jean-Baptiste Godin. L'usine a été gérée en association coopérative de 1880 à 1968.", link: "courants/socialisme" },
  { id: "lip", name: "Lip", town: "Besançon", lat: 47.238, lon: 6.024, category: "Histoire", text: "En 1973, les salariés de l'horlogerie relancent eux-mêmes la production : « On fabrique, on vend, on se paie ».", link: "courants/syndicalisme" },
  { id: "sorbonne-68", name: "Mai 68", town: "Paris (Quartier latin)", lat: 48.8485, lon: 2.3431, category: "Histoire", text: "Parti des universités, le mouvement débouche sur la plus grande grève générale de l'histoire de France.", link: "courants/extreme-gauche" }
];

const CATEGORY_COLORS = {
  "Travail": "#c2410c", "Alimentation": "#15803d", "Finance": "#7c3aed", "Logement": "#0369a1",
  "Démocratie": "#be185d", "Services publics": "#4338ca", "Énergie": "#ca8a04", "Communs": "#0d9488",
  "Histoire": "#57534e"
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

/* Courants : les grands mouvements de la gauche et du mouvement ouvrier */
const COURANTS = [
  {
    id: "socialisme",
    title: "Les premiers socialismes",
    period: "Début du XIXᵉ siècle",
    summary: "Face à la misère ouvrière de la révolution industrielle, des penseurs imaginent une société fondée sur la coopération.",
    ideas: [
      "Remplacer la concurrence par l'association et la coopération.",
      "Mettre les moyens de production au service de toute la société.",
      "Expérimenter tout de suite des communautés modèles."
    ],
    figures: [
      "Robert Owen (1771-1858), patron gallois qui transforme sa filature de New Lanark en communauté modèle",
      "Charles Fourier (1772-1837), qui imagine le « phalanstère », une communauté de travail et de vie",
      "Pierre Leroux (1797-1871), qui popularise le mot « socialisme » en France"
    ],
    legacy: [
      "Le mouvement coopératif moderne : les Équitables Pionniers de Rochdale fondent leur coopérative de consommation en 1844.",
      "L'idée que l'économie peut être organisée autrement que par le seul profit."
    ],
    debates: [
      "Beaucoup de communautés expérimentales ont été éphémères.",
      "Marx et Engels les ont qualifiés de socialistes « utopiques », trop confiants dans la bonne volonté des riches."
    ],
    question: "Faut-il d'abord changer les lois et l'État, ou commencer par expérimenter localement ?",
    alt: "scop",
    sources: ["Jacques Droz (dir.), Histoire générale du socialisme, PUF", "Charles Gide, Les Sociétés coopératives de consommation"]
  },
  {
    id: "marxisme",
    title: "Le marxisme",
    period: "À partir de 1848",
    summary: "Une analyse du capitalisme comme système fondé sur l'exploitation du travail, et un projet pour le dépasser.",
    ideas: [
      "L'histoire est traversée par la lutte des classes : aujourd'hui, entre ceux qui possèdent le capital et ceux qui vendent leur force de travail.",
      "Le profit vient de la plus-value : la part du travail fourni qui n'est pas payée au salarié.",
      "Le capitalisme connaît des crises à répétition et concentre les richesses.",
      "Le but : une société sans classes, où les producteurs contrôlent collectivement la production."
    ],
    figures: [
      "Karl Marx (1818-1883), philosophe et économiste allemand, auteur du Capital (livre I, 1867)",
      "Friedrich Engels (1820-1895), co-auteur avec Marx du Manifeste du parti communiste (1848)",
      "Rosa Luxemburg (1871-1919), marxiste critique de l'autoritarisme bolchevique"
    ],
    legacy: [
      "Un outil d'analyse qui a profondément marqué l'histoire, la sociologie et l'économie.",
      "L'inspiration de nombreux partis, syndicats et mouvements dans le monde entier."
    ],
    debates: [
      "La révolution annoncée dans les pays les plus industrialisés n'a pas eu lieu.",
      "Il existe des marxismes très différents, parfois opposés entre eux.",
      "Ses idées ont servi à justifier des régimes autoritaires que beaucoup de marxistes ont eux-mêmes combattus."
    ],
    question: "Les notions de « classe sociale » et d'« exploitation » vous semblent-elles utiles pour comprendre le monde du travail d'aujourd'hui ?",
    alt: "scop",
    sources: ["Karl Marx et Friedrich Engels, Manifeste du parti communiste, 1848", "Karl Marx, Le Capital, livre I, 1867", "Rosa Luxemburg, La Révolution russe, 1918"]
  },
  {
    id: "anarchisme",
    title: "L'anarchisme",
    period: "À partir des années 1840",
    summary: "Le refus de toute domination, celle du capital comme celle de l'État, au profit de l'autogestion et de la libre association.",
    ideas: [
      "Ni patron ni État : les gens peuvent s'organiser eux-mêmes, sans chefs imposés.",
      "Le fédéralisme : des communes et des collectifs autonomes qui s'associent librement.",
      "L'entraide est un moteur aussi puissant que la compétition.",
      "Les moyens doivent ressembler à la fin : on ne construit pas la liberté par l'autorité."
    ],
    figures: [
      "Pierre-Joseph Proudhon (1809-1865), premier à se dire anarchiste, auteur de « La propriété, c'est le vol ! » (1840)",
      "Mikhaïl Bakounine (1814-1876), adversaire de Marx au sein de la Première Internationale",
      "Pierre Kropotkine (1842-1921), auteur de L'Entraide (1902)",
      "Louise Michel (1830-1905), institutrice et figure de la Commune de Paris"
    ],
    legacy: [
      "En Espagne, en 1936, des collectivisations autogérées dans les usines et les campagnes de Catalogne et d'Aragon.",
      "Une forte influence sur le syndicalisme révolutionnaire, l'éducation nouvelle et les mouvements autogestionnaires.",
      "L'esprit de nombreux collectifs actuels qui fonctionnent sans hiérarchie."
    ],
    debates: [
      "À la fin du XIXᵉ siècle, une minorité a pratiqué la « propagande par le fait » : des attentats, comme l'assassinat du président Sadi Carnot en 1894. La plupart des anarchistes ont rejeté cette voie.",
      "La question reste ouverte : comment organiser sans État une société de millions de personnes ?"
    ],
    question: "Avez-vous déjà participé à un groupe qui fonctionnait sans chef ? Qu'est-ce qui marchait, et qu'est-ce qui coinçait ?",
    alt: "communs-nat",
    sources: ["Pierre-Joseph Proudhon, Qu'est-ce que la propriété ?, 1840", "Pierre Kropotkine, L'Entraide, 1902", "Daniel Guérin, L'Anarchisme, 1965"]
  },
  {
    id: "syndicalisme",
    title: "Le syndicalisme",
    period: "En France, légal depuis 1884",
    summary: "Les salariés s'organisent collectivement pour défendre leurs droits et arracher de nouvelles conquêtes sociales.",
    ideas: [
      "Seul, un salarié pèse peu face à son employeur ; ensemble, les travailleurs forment un contre-pouvoir.",
      "La grève est l'arme principale du rapport de force.",
      "La « double besogne » (Charte d'Amiens, 1906) : améliorer le quotidien tout de suite, et préparer une transformation profonde de la société.",
      "L'indépendance des syndicats vis-à-vis des partis politiques."
    ],
    figures: [
      "Fernand Pelloutier (1867-1901), animateur des Bourses du travail",
      "Victor Griffuelhes (1874-1922), secrétaire de la CGT au moment de la Charte d'Amiens",
      "Les millions d'anonymes des grandes grèves de 1936, 1968 ou 1995"
    ],
    legacy: [
      "La loi Waldeck-Rousseau autorise les syndicats en 1884 ; la CGT naît en 1895.",
      "La journée de huit heures (1919), les congés payés et les conventions collectives (1936).",
      "Les syndicats ont participé à la création et à la gestion de la Sécurité sociale."
    ],
    debates: [
      "En France, environ un salarié sur dix seulement est syndiqué.",
      "Les divisions entre confédérations affaiblissent parfois le mouvement.",
      "Faut-il négocier pied à pied ou chercher la confrontation ? Le débat traverse toute son histoire."
    ],
    question: "Quels droits que vous avez au travail ont été obtenus par des luttes collectives ?",
    alt: "secu",
    sources: ["Charte d'Amiens, congrès de la CGT, 1906", "Stéphane Sirot, La Grève en France, Odile Jacob, 2002", "Dares, La syndicalisation en France"]
  },
  {
    id: "commune",
    title: "La Commune de Paris",
    period: "18 mars - 28 mai 1871",
    summary: "Pendant 72 jours, le peuple de Paris se gouverne lui-même et tente une démocratie sociale radicale.",
    ideas: [
      "Des élus révocables, dont le salaire est plafonné à peu près à celui d'un ouvrier qualifié.",
      "La séparation de l'Église et de l'État, avant la loi de 1905.",
      "Les ateliers abandonnés par leurs patrons sont confiés à des associations ouvrières.",
      "Les femmes y jouent un rôle actif, par exemple au sein de l'Union des femmes."
    ],
    figures: [
      "Louise Michel (1830-1905), combattante, déportée en Nouvelle-Calédonie",
      "Eugène Varlin (1839-1871), ouvrier relieur et militant de l'Internationale",
      "Élisabeth Dmitrieff, militante russe de l'Internationale, cofondatrice de l'Union des femmes"
    ],
    legacy: [
      "Une référence pour tous les courants de la gauche : socialistes, communistes et anarchistes.",
      "Plusieurs de ses mesures ont été reprises plus tard par la République (école laïque, séparation des Églises et de l'État)."
    ],
    debates: [
      "Elle est écrasée lors de la « Semaine sanglante » : des milliers de morts, dont le nombre fait encore débat chez les historiens.",
      "Des violences ont aussi eu lieu du côté communard, comme l'exécution d'otages.",
      "Sa brièveté et ses divisions internes laissent ouverte la question de ce qu'elle aurait pu devenir."
    ],
    question: "Des élus révocables et payés comme un ouvrier qualifié : serait-ce souhaitable aujourd'hui ?",
    alt: "budget",
    sources: ["Jacques Rougerie, Paris libre 1871, Seuil", "Michèle Riot-Sarcey, Le Procès de la liberté, La Découverte, 2016", "Quentin Deluermoz, Commune(s) 1870-1871, Seuil, 2020"]
  },
  {
    id: "communisme",
    title: "Le communisme",
    period: "XXᵉ siècle",
    summary: "L'idéal d'une société sans classes, et des partis et des régimes qui s'en sont réclamés, avec des résultats très contrastés.",
    ideas: [
      "La propriété collective des moyens de production.",
      "« De chacun selon ses capacités, à chacun selon ses besoins. »",
      "Pour les léninistes, un parti d'avant-garde doit conduire la révolution."
    ],
    figures: [
      "Lénine (1870-1924), dirigeant de la révolution russe d'octobre 1917",
      "Léon Trotski (1879-1940), opposant à Staline, assassiné sur son ordre au Mexique",
      "Ambroise Croizat (1901-1951), ministre communiste du Travail qui a mis en place la Sécurité sociale"
    ],
    legacy: [
      "En France, le Parti communiste naît au congrès de Tours en 1920 et joue un rôle important dans la Résistance.",
      "À la Libération, des ministres communistes participent à la création de la Sécurité sociale et du statut des fonctionnaires.",
      "Un fort ancrage municipal et associatif dans les quartiers populaires au XXᵉ siècle."
    ],
    debates: [
      "Les régimes qui se sont réclamés du communisme (URSS, Chine de Mao, Cambodge des Khmers rouges…) ont été des dictatures à parti unique.",
      "Ils sont responsables de crimes de masse : camps du Goulag, famines provoquées comme en Ukraine en 1932-1933 ou pendant le « Grand Bond en avant » en Chine.",
      "De nombreux communistes, trotskistes et libertaires ont dénoncé ces régimes au nom de l'idéal communiste lui-même.",
      "L'URSS disparaît en 1991."
    ],
    question: "Peut-on séparer un idéal des régimes qui s'en sont réclamés ? Qu'est-ce qui a mené à ces dérives ?",
    alt: "secu",
    sources: ["Marc Lazar, Le Communisme, une passion française, Perrin", "Nicolas Werth, Histoire de l'Union soviétique, PUF", "Roger Martelli, Le Communisme autrement, Syllepse"]
  },
  {
    id: "extreme-gauche",
    title: "L'extrême gauche",
    period: "Depuis les années 1930",
    summary: "Des courants qui veulent rompre avec le capitalisme, à gauche des partis socialistes et communistes.",
    ideas: [
      "Le trotskisme : une révolution internationale et démocratique, contre la bureaucratie stalinienne.",
      "Le maoïsme des années 1960-1970, inspiré par la Chine, qui a séduit une partie de la jeunesse avant que ses crimes soient connus.",
      "Les courants autonomes et libertaires, méfiants envers les partis.",
      "Un point commun : l'idée que des réformes ne suffiront pas sans rupture avec le capitalisme."
    ],
    figures: [
      "Léon Trotski (1879-1940), fondateur de la IVᵉ Internationale en 1938",
      "Arlette Laguiller (née en 1940), porte-parole de Lutte ouvrière, première femme candidate à la présidentielle en 1974",
      "Daniel Bensaïd (1946-2010), philosophe et figure de la Ligue communiste révolutionnaire"
    ],
    legacy: [
      "Un rôle moteur en Mai 68, la plus grande grève générale de l'histoire de France, qui débouche sur les accords de Grenelle (SMIG augmenté de 35 %).",
      "Une présence dans les luttes sociales, féministes, antiracistes et internationalistes.",
      "En France aujourd'hui : Lutte ouvrière, le NPA et divers collectifs."
    ],
    debates: [
      "Des scores électoraux généralement faibles et de nombreuses scissions.",
      "Certains groupes des années 1970 ont soutenu des régimes ou des méthodes violentes, ce qui a été largement critiqué depuis.",
      "Rupture ou réforme : le débat avec le reste de la gauche reste vif."
    ],
    question: "Selon vous, le capitalisme peut-il être profondément transformé par des réformes, ou faut-il une rupture ?",
    alt: "budget",
    sources: ["Christophe Nick, Les Trotskistes, Fayard, 2002", "Ludivine Bantigny, 1968. De grands soirs en petits matins, Seuil, 2018"]
  },
  {
    id: "social-democratie",
    title: "La social-démocratie et le socialisme réformiste",
    period: "Depuis la fin du XIXᵉ siècle",
    summary: "Transformer la société par les élections et les réformes, en construisant un État social fort.",
    ideas: [
      "Conquérir le pouvoir par le vote plutôt que par la révolution.",
      "Corriger les inégalités du marché par l'impôt, les services publics et la protection sociale.",
      "Négocier entre syndicats, patronat et État."
    ],
    figures: [
      "Jean Jaurès (1859-1914), fondateur de L'Humanité, assassiné à la veille de la Première Guerre mondiale",
      "Léon Blum (1872-1950), chef du gouvernement du Front populaire en 1936",
      "Olof Palme (1927-1986), Premier ministre suédois, symbole du modèle nordique"
    ],
    legacy: [
      "Le Front populaire : congés payés, semaine de 40 heures, conventions collectives (1936).",
      "Les États-providences d'Europe du Nord, parmi les sociétés les moins inégalitaires au monde.",
      "En France : la retraite à 60 ans (1982), le RMI (1988), les 35 heures (1998-2000)."
    ],
    debates: [
      "Sa gauche l'accuse d'avoir renoncé à dépasser le capitalisme, par exemple lors du « tournant de la rigueur » de 1983.",
      "Depuis les années 1990, certains partis se sont rapprochés du libéralisme économique, ce qui a provoqué des ruptures avec leur électorat populaire."
    ],
    question: "Quelles réformes ont le plus changé la vie des gens autour de vous ?",
    alt: "secu",
    sources: ["Jean Jaurès, Études socialistes, 1901", "Gøsta Esping-Andersen, Les Trois Mondes de l'État-providence, 1990"]
  },
  {
    id: "ecologie",
    title: "L'écologie politique et l'écosocialisme",
    period: "Depuis les années 1970",
    summary: "Lier la critique du capitalisme à la crise écologique : on ne peut pas croître à l'infini sur une planète finie.",
    ideas: [
      "La recherche du profit pousse à produire et consommer toujours plus, au détriment de la planète.",
      "La justice sociale et l'écologie vont ensemble : les plus pauvres subissent le plus les pollutions.",
      "Décider démocratiquement de ce qu'on produit, et de ce dont on peut se passer."
    ],
    figures: [
      "André Gorz (1923-2007), penseur de l'écologie politique et de la réduction du temps de travail",
      "Murray Bookchin (1921-2006), théoricien de l'écologie sociale et du municipalisme libertaire",
      "Le rapport Meadows (1972), Les Limites à la croissance, commandé par le Club de Rome"
    ],
    legacy: [
      "Des idées reprises dans de nombreux programmes : sobriété, relocalisation, gratuité des transports.",
      "Des expériences concrètes : AMAP, coopératives d'énergie, communs."
    ],
    debates: [
      "Croissance verte ou décroissance ? Le débat divise le mouvement.",
      "Comment rendre la transition juste, sans faire peser son coût sur les classes populaires ?"
    ],
    question: "De quoi pourrait-on se passer collectivement sans vivre moins bien ?",
    alt: "amap",
    sources: ["André Gorz, Écologie et politique, 1975", "Donella Meadows et al., Les Limites à la croissance, 1972", "Kate Raworth, La Théorie du donut, 2017"]
  }
];

/* Frise chronologique */
const TIMELINE = [
  [1840, "Proudhon publie Qu'est-ce que la propriété ? : « La propriété, c'est le vol ! »", "anarchisme"],
  [1844, "Les Équitables Pionniers de Rochdale créent une coopérative de consommation", "socialisme"],
  [1848, "Marx et Engels publient le Manifeste du parti communiste", "marxisme"],
  [1864, "Fondation de l'Association internationale des travailleurs (Première Internationale)", "marxisme"],
  [1871, "La Commune de Paris : 72 jours d'autogouvernement populaire", "commune"],
  [1884, "La loi Waldeck-Rousseau autorise les syndicats en France", "syndicalisme"],
  [1895, "Naissance de la CGT", "syndicalisme"],
  [1906, "La Charte d'Amiens affirme l'indépendance syndicale", "syndicalisme"],
  [1917, "Révolution russe", "communisme"],
  [1920, "Congrès de Tours : naissance du Parti communiste français", "communisme"],
  [1936, "Front populaire en France ; collectivisations anarchistes en Espagne", "social-democratie"],
  [1945, "Création de la Sécurité sociale", "communisme"],
  [1968, "Mai 68 : la plus grande grève générale de l'histoire de France", "extreme-gauche"],
  [1972, "Le rapport Meadows sur les limites à la croissance", "ecologie"],
  [1991, "Disparition de l'URSS", "communisme"]
];
