// =====================================================================
//  LISTE DES CARTES — remplace ces cartes d'exemple par les tiennes.
// =====================================================================
//  Champs d'une carte :
//    id       : identifiant unique (texte, sans espace)
//    name     : nom affiché
//    type     : "creature" ou "sort"
//    cost     : coût en énergie
//    atk, hp  : attaque et points de vie (créatures seulement)
//    rarity   : "commune" | "rare" | "epique" | "legendaire"
//    element  : libre (sert à la couleur du cadre, voir css/theme.css)
//    image    : chemin d'une image (ex: "assets/cards/dragon.png"), ou "" pour un dégradé
//    text     : texte de la carte
//    effects  : liste d'effets (voir la liste plus bas)
//    copies   : nombre d'exemplaires dans le deck (par défaut 2)
//
//  Effets disponibles (le moteur les applique automatiquement) :
//    { when: "jouee", do: "degats_heros", value: N }      -> inflige N au héros adverse
//    { when: "jouee", do: "degats_cible", value: N }      -> inflige N à une créature adverse au hasard
//    { when: "jouee", do: "degats_tous", value: N }       -> inflige N à toutes les créatures adverses
//    { when: "jouee", do: "soin_heros", value: N }        -> soigne ton héros de N
//    { when: "jouee", do: "piocher", value: N }           -> pioche N cartes
//    { when: "jouee", do: "buff_allies", value: N }       -> +N/+N à tes autres créatures
//    { when: "jouee", do: "energie", value: N }           -> gagne N énergie ce tour
//    { when: "mort",  do: <n'importe quel effet ci-dessus> }  -> déclenché quand la créature meurt
//    { when: "debut_tour", do: <effet> }                  -> au début de chacun de tes tours
//  Mots-clés (champ keywords: [...]) :
//    "gardien" : doit être attaqué en premier
//    "charge"  : peut attaquer le tour où il est joué
//    "vol_de_vie" : soigne ton héros des dégâts infligés
// =====================================================================

window.CARDS = [
  { id: "eclaireur", name: "Éclaireur des Pages", type: "creature", cost: 1, atk: 1, hp: 2,
    rarity: "commune", element: "air", image: "", text: "Charge.", keywords: ["charge"] },
  { id: "archiviste", name: "Archiviste", type: "creature", cost: 2, atk: 1, hp: 3,
    rarity: "commune", element: "terre", image: "", text: "Jouée : pioche 1 carte.",
    effects: [{ when: "jouee", do: "piocher", value: 1 }] },
  { id: "golem", name: "Golem de Cire", type: "creature", cost: 3, atk: 2, hp: 5,
    rarity: "commune", element: "terre", image: "", text: "Gardien.", keywords: ["gardien"] },
  { id: "lame", name: "Lame Furtive", type: "creature", cost: 2, atk: 3, hp: 1,
    rarity: "commune", element: "ombre", image: "", text: "" },
  { id: "flamme", name: "Esprit de Flamme", type: "creature", cost: 3, atk: 3, hp: 2,
    rarity: "rare", element: "feu", image: "", text: "Jouée : inflige 1 dégât au héros adverse.",
    effects: [{ when: "jouee", do: "degats_heros", value: 1 }] },
  { id: "vampire", name: "Sangsue Nocturne", type: "creature", cost: 4, atk: 3, hp: 4,
    rarity: "rare", element: "ombre", image: "", text: "Vol de vie.", keywords: ["vol_de_vie"] },
  { id: "banniere", name: "Porte-Bannière", type: "creature", cost: 4, atk: 2, hp: 3,
    rarity: "rare", element: "lumiere", image: "", text: "Jouée : +1/+1 à tes autres créatures.",
    effects: [{ when: "jouee", do: "buff_allies", value: 1 }] },
  { id: "phenix", name: "Phénix Cendré", type: "creature", cost: 5, atk: 4, hp: 3,
    rarity: "epique", element: "feu", image: "", text: "Mort : inflige 2 dégâts à toutes les créatures adverses.",
    effects: [{ when: "mort", do: "degats_tous", value: 2 }], copies: 1 },
  { id: "titan", name: "Titan Maître", type: "creature", cost: 7, atk: 7, hp: 7,
    rarity: "legendaire", element: "lumiere", image: "", text: "Gardien. Début de tour : soigne ton héros de 2.",
    keywords: ["gardien"], effects: [{ when: "debut_tour", do: "soin_heros", value: 2 }], copies: 1 },
  { id: "eclair", name: "Éclair", type: "sort", cost: 1, rarity: "commune", element: "air", image: "",
    text: "Inflige 3 dégâts à une créature adverse au hasard.",
    effects: [{ when: "jouee", do: "degats_cible", value: 3 }] },
  { id: "potion", name: "Potion de Soin", type: "sort", cost: 2, rarity: "commune", element: "eau", image: "",
    text: "Soigne ton héros de 5.", effects: [{ when: "jouee", do: "soin_heros", value: 5 }] },
  { id: "savoir", name: "Savoir Interdit", type: "sort", cost: 3, rarity: "rare", element: "eau", image: "",
    text: "Pioche 2 cartes.", effects: [{ when: "jouee", do: "piocher", value: 2 }] },
  { id: "tempete", name: "Tempête de Feu", type: "sort", cost: 5, rarity: "epique", element: "feu", image: "",
    text: "Inflige 3 dégâts à toutes les créatures adverses.",
    effects: [{ when: "jouee", do: "degats_tous", value: 3 }], copies: 1 },
];

// Règles générales — modifiables
window.RULES = {
  heroHp: 25,
  startingHand: 4,
  maxHand: 8,
  maxBoard: 6,
  maxEnergy: 10,
};
