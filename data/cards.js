// =====================================================================
//  CARTES — remplace ou complète cette liste avec tes propres cartes.
//  Une ligne = une carte : [nom, catégorie, rareté, description, image]
//    catégorie : une clé de CATEGORIES ci-dessous (ou ajoute la tienne)
//    rareté    : "C" commune, "U" peu commune, "R" rare, "E" épique,
//                "L" légendaire, "M" mythique, "S" secrète
//    image     : optionnelle, ex "assets/cards/tour-eiffel.jpg"
//                (sans image, une illustration est générée automatiquement)
// =====================================================================

window.CATEGORIES = {
  animaux:    { label: "Animaux",    color: "#2fb37a", motif: "feuilles" },
  monuments:  { label: "Monuments",  color: "#e0873a", motif: "triangles" },
  inventions: { label: "Inventions", color: "#3a8de0", motif: "hexagones" },
  espace:     { label: "Espace",     color: "#6c5ce7", motif: "etoiles" },
  nature:     { label: "Nature",     color: "#16a3b8", motif: "vagues" },
  mythes:     { label: "Mythes",     color: "#d6456b", motif: "cercles" },
};

window.CARD_LIST = [
  // Animaux
  ["Renard roux", "animaux", "U", "Petit canidé rusé des forêts et des villes."],
  ["Hibou grand-duc", "animaux", "C", "Le plus grand rapace nocturne d'Europe."],
  ["Colibri", "animaux", "U", "Bat des ailes jusqu'à 80 fois par seconde."],
  ["Ours polaire", "animaux", "C", "Roi de la banquise arctique."],
  ["Pieuvre", "animaux", "R", "Trois cœurs, huit bras et le sang bleu."],
  ["Axolotl", "animaux", "R", "Salamandre capable de régénérer ses membres."],
  ["Pangolin", "animaux", "R", "Mammifère couvert d'écailles qui se roule en boule."],
  ["Baleine bleue", "animaux", "E", "Le plus grand animal ayant jamais vécu."],
  ["Tardigrade", "animaux", "L", "Survit au vide spatial et aux radiations."],
  ["Paresseux", "animaux", "C", "Descend de son arbre une fois par semaine."],
  // Monuments
  ["Tour Eiffel", "monuments", "E", "Dame de fer de 330 mètres, Paris."],
  ["Colisée", "monuments", "R", "Amphithéâtre de la Rome antique."],
  ["Grande Muraille", "monuments", "L", "Des milliers de kilomètres de fortifications."],
  ["Machu Picchu", "monuments", "E", "Cité inca perchée dans les Andes."],
  ["Taj Mahal", "monuments", "R", "Mausolée de marbre blanc à Agra."],
  ["Pyramide de Khéops", "monuments", "M", "Dernière merveille du monde antique encore debout."],
  ["Mont-Saint-Michel", "monuments", "U", "Abbaye sur un îlot rocheux battu par les marées."],
  ["Statue de la Liberté", "monuments", "U", "Cadeau de la France aux États-Unis."],
  ["Pétra", "monuments", "R", "Cité taillée dans la roche rose de Jordanie."],
  ["Stonehenge", "monuments", "C", "Cercle de pierres dressées vieux de 5 000 ans."],
  // Inventions
  ["Imprimerie", "inventions", "E", "Les caractères mobiles changent le savoir."],
  ["Roue", "inventions", "C", "L'invention qui a tout fait rouler."],
  ["Boussole", "inventions", "U", "Une aiguille aimantée qui montre le nord."],
  ["Téléphone", "inventions", "R", "La voix transportée par un fil."],
  ["Ampoule", "inventions", "U", "La nuit éclairée par un filament."],
  ["Vaccin", "inventions", "L", "Apprendre au corps à se défendre."],
  ["Internet", "inventions", "M", "Le réseau qui relie le monde entier."],
  ["Machine à vapeur", "inventions", "R", "Le moteur de la révolution industrielle."],
  ["Microscope", "inventions", "R", "L'infiniment petit rendu visible."],
  ["Avion", "inventions", "C", "Le rêve de voler devenu réalité."],
  // Espace
  ["Lune", "espace", "U", "Notre unique satellite naturel."],
  ["Mars", "espace", "R", "La planète rouge et ses volcans géants."],
  ["Saturne", "espace", "E", "Géante gazeuse aux anneaux de glace."],
  ["Trou noir", "espace", "S", "Même la lumière ne peut s'en échapper."],
  ["Comète de Halley", "espace", "R", "Revient tous les 76 ans."],
  ["Voie lactée", "espace", "L", "Notre galaxie et ses 200 milliards d'étoiles."],
  ["Soleil", "espace", "E", "Étoile naine jaune au centre du système."],
  ["Station spatiale", "espace", "U", "Un laboratoire en orbite à 400 km."],
  ["Nébuleuse", "espace", "C", "Nuage de gaz où naissent les étoiles."],
  ["Jupiter", "espace", "C", "La plus grosse planète du système solaire."],
  // Nature
  ["Aurore boréale", "nature", "E", "Rideaux de lumière dans le ciel polaire."],
  ["Séquoia géant", "nature", "R", "Arbre de plus de 80 mètres de haut."],
  ["Volcan", "nature", "U", "La Terre qui crache sa lave."],
  ["Grand Canyon", "nature", "R", "Gorge creusée par le fleuve Colorado."],
  ["Grande barrière de corail", "nature", "L", "La plus grande structure vivante du monde."],
  ["Everest", "nature", "E", "Le toit du monde, 8 849 mètres."],
  ["Amazonie", "nature", "M", "La plus vaste forêt tropicale de la planète."],
  ["Geyser", "nature", "U", "Jet d'eau bouillante jaillissant du sol."],
  ["Désert du Sahara", "nature", "C", "Mer de sable grande comme un continent."],
  ["Chutes du Niagara", "nature", "C", "Des millions de litres par seconde."],
  // Mythes
  ["Dragon", "mythes", "E", "Créature ailée qui crache le feu."],
  ["Phénix", "mythes", "L", "Oiseau qui renaît de ses cendres."],
  ["Kraken", "mythes", "R", "Monstre des profondeurs qui engloutit les navires."],
  ["Licorne", "mythes", "R", "Cheval blanc à la corne magique."],
  ["Minotaure", "mythes", "U", "Mi-homme, mi-taureau, gardien du labyrinthe."],
  ["Atlantide", "mythes", "S", "Cité engloutie dont on cherche encore la trace."],
  ["Sphinx", "mythes", "R", "Pose des énigmes aux voyageurs."],
  ["Golem", "mythes", "C", "Géant d'argile animé par un mot."],
  ["Pégase", "mythes", "U", "Cheval ailé né de la mer."],
  ["Hydre", "mythes", "C", "Deux têtes repoussent pour chacune coupée."],
];

window.RARITIES = {
  C: { label: "Commune",     weight: 50,   sell: 10 },
  U: { label: "Peu commune", weight: 25,   sell: 20 },
  R: { label: "Rare",        weight: 14,   sell: 40 },
  E: { label: "Épique",      weight: 7.5,  sell: 100 },
  L: { label: "Légendaire",  weight: 2.6,  sell: 300 },
  M: { label: "Mythique",    weight: 0.75, sell: 900 },
  S: { label: "Secrète",     weight: 0.15, sell: 3000 },
};

window.SETTINGS = {
  gameName: "Cartothèque",
  currency: "éclats",
  cardsPerPack: 5,
  maxFreePacks: 10,
  minutesPerFreePack: 30,
  packPrice: 150,
  startCoins: 500,
  maxListings: 5,
};
