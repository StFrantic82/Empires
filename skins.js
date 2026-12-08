/* Versions du jeu (même moteur, autre thème) : La Roue des Vies, La Grande Roue (Belle Époque), La Roue des Saveurs (cuisine).
   Choix : ?v=vies|belle|cuisine dans l'adresse, sinon le dernier choix enregistré dans ce navigateur.
   Le thème remplace les noms des cartes et des Sanctuaires, les icônes, les illustrations, les couleurs,
   et passe tout texte affiché au filtre de vocabulaire (règles, tutoriel, journal, effets). */
(function () {
  const E = window.Empires;
  const ICONS = ['age1', 'age2', 'age3', 'prosperite', 'devotion', 'connaissance', 'arts', 'mar', 'art', 'eru', 'voy', 'sanctuaire', 'eveil', 'pv', 'filigrane', 'samsara', 'drapeaux'];
  const R = (re, to) => [re, to];
  // Expressions communes : les noms d'autels et d'âges avant les mots isolés
  const SKINS = {
    vies: { id: 'vies', title: 'La Roue des Vies', short: 'Réincarnation', blurb: 'Des âmes de vie en vie, jusqu’à l’Éveil.' },

    cuisine: {
      id: 'cuisine', title: 'La Roue des Saveurs', short: 'Cuisine', blurb: 'Un restaurant gastronomique, du plongeur au chef étoilé.',
      lead: 'Dirigez votre restaurant gastronomique, du plongeur au chef. Chaque service rend vos toques plus créatives ; leurs recettes composent votre menu, et les plus grandes toques décrochent leur Étoile dans les restaurants étoilés.',
      iconWords: { mar: 'Poste d’embauche', art: 'Poste de formation', eru: 'Poste des épices', voy: 'Chef invité', sanct: 'Restaurants? étoilés?', eveil: 'Étoile', karma: '(?<!Poste des )[ÉéE]pices?(?![\\wÀ-ÿ])', P: 'Entrées?', M: '(?<![\\wÀ-ÿ])Plats?(?![\\wÀ-ÿ])', S: 'Dessert', C: 'Boisson', ame: '(?<![\\wÀ-ÿ])toques?(?![\\wÀ-ÿ])' },
      guideName: 'La cheffe', guide: '<svg class="tb-monk" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="31" fill="#f6efe2" stroke="#8e2a1e" stroke-width="2"/><path d="M10 60c2-14 10-22 22-22s20 8 22 22z" fill="#fffaf0" stroke="#bdb3a0"/><path d="M26 40l6 6 6-6" fill="#8e2a1e"/><circle cx="28" cy="50" r="1.2" fill="#8e2a1e"/><circle cx="36" cy="50" r="1.2" fill="#8e2a1e"/><circle cx="32" cy="28" r="10" fill="#e6b183" stroke="#7a4a2a" stroke-width="1.2"/><path d="M27 28q2 1.6 4 0M33 28q2 1.6 4 0" fill="none" stroke="#5a3218" stroke-width="1.3" stroke-linecap="round"/><path d="M29 33q3 2 6 0" fill="none" stroke="#5a3218" stroke-width="1.2" stroke-linecap="round"/><path d="M20 18c-6 0-6-9 0-9 0-7 9-8 12-3 3-5 12-4 12 3 6 0 6 9 0 9z" fill="#fffaf0" stroke="#7a6a55" stroke-width="1.2"/><rect x="21" y="16" width="22" height="5" fill="#fffaf0" stroke="#7a6a55" stroke-width="1.2"/></svg>', pdf: 'pnp-cuisine.pdf', karmaCol: ['#c0502a', '#5a1f10', '#ffd9b8', '#fff'], anySoul: '#8f8f8f', soulPath: 'M4.2 21V13C1.6 12.6.6 9.8 2.2 8 1.6 5.2 4.3 3.3 6.8 4.4 7.6 1.7 12.4 1.7 13.2 4.4 15.7 3.3 18.4 5.2 17.8 8 19.4 9.8 18.4 12.6 15.8 13V21Z', soulHi: 'M4.2 13h11.6v1.3H4.2z',
      css: ':root{--bg:light-dark(#f3ead8,#1c1714);--P:#2e7d5b;--M:#b3261e;--S:#d9a400;--C:#2b5aa8;--J:#8a8a8a}',
      tags: { P: 'Entrée', M: 'Plat', S: 'Dessert', C: 'Boisson' },
      names: {
        a29: 'Soupe au pistou',
        a5: 'Rillettes',
        a56: 'Quiche lorraine',
        a27: 'Œufs mimosa',
        a28: 'Salade niçoise',
        a7: 'Soupe à l’oignon',
        a11: 'Poireaux vinaigrette',
        a55: 'Steak-frites',
        a9: 'Cassoulet',
        a57: 'Couscous',
        a38: 'Hachis parmentier',
        a60: 'Blanquette de veau',
        a10: 'Tartiflette',
        a35: 'Rougail saucisse',
        a61: 'Clafoutis aux cerises',
        a53: 'Profiteroles',
        a42: 'Crème brûlée',
        a1: 'Crêpes',
        a34: 'Mousse au chocolat',
        a44: 'Riz au lait',
        a40: 'Tarte Tatin',
        a51: 'Café gourmand',
        a16: 'Chocolat chaud',
        a46: 'Citronnade maison',
        a20: 'Diabolo menthe',
        a15: 'Ti-punch',
        a52: 'Panaché',
        a14: 'Thé à la menthe',
        a6: 'Plateau de charcuterie',
        a12: 'Potée auvergnate',
        a43: 'Millefeuille',
        a49: 'Vin chaud',
        a50: 'Casse-croûte',
        a45: 'Croque-monsieur',
        a25: 'Ratatouille',
        a62: 'Pain de campagne',
        b5: 'Saint-Jacques à la bretonne',
        b38: 'Caviar d’Aquitaine',
        b8: 'Plateau de fruits de mer',
        b33: 'Bœuf bourguignon',
        b44: 'Méchoui',
        b6: 'Aligot géant',
        b14: 'Baba au rhum',
        b28: 'Saint-Honoré',
        b45: 'Fraisier',
        b4: 'Cocktail moléculaire',
        b60: 'Kir royal',
        b51: 'Punch planteur',
        b12: 'Trilogie d’amuse-bouches',
        b16: 'Bouillabaisse',
        b3: 'Croquembouche',
        b18: 'Café brûlot flambé',
        b26: 'Pot-au-feu',
        b10: 'Foie gras au pain d’épices',
        b11: 'Huîtres au champagne',
        b31: 'Canard à l’orange',
        b13: 'Coq au vin',
        b7: 'Café liégeois',
        b23: 'Carbonade flamande',
        b62: 'Plateau de fromages',
        b21: 'Tajine aux épices',
        b63: 'Déjeuner du dimanche',
        b61: 'Choucroute royale',
        b19: 'Fondue',
        b32: 'Pâté en croûte',
        b56: 'Œuf parfait à la truffe',
      },
      wonders: {
        M1: 'Le Firmament', M2: 'La Cocotte d’Or', M3: 'L’Amuse-Bouche', M4: 'Le Sucre d’Orge', M5: 'Le Grand Cru', M6: 'Le Menu Dégustation', M7: 'Le Coup de Maître', M8: 'La Rose des Vents', M9: 'Les Vieux Fourneaux', M10: 'La Belle Équipe', M11: 'L’Écho des Saveurs', M12: 'Le Safran Bleu', M13: 'Le Coup de Main', M14: 'La Pépinière', M15: 'L’Ascension', M16: 'Les Deux Sœurs',
      },
      text: [
        R('<strong>Vie</strong> : une âme s’incarne', '<strong>Vie</strong> : Embauchez une âme'), R('<strong>Enseignement</strong> : des niveaux pour une âme', '<strong>Enseignement</strong> : Faites progresser une de vos âmes'), R('<strong>Karma</strong> : du Karma', '<strong>Karma</strong> : Gagnez du Karma'),
        R('Elle n’a pas de texte : sa bénédiction dépend', 'Son bonus dépend'), R(/\b([Ss])a bénédiction/g, '$1on bonus'), R(/\bLa bénédiction/g, 'Le bonus'), R(/\bla bénédiction/g, 'le bonus'), R('Aucune bénédiction', 'Aucun bonus'), R('son bonus est forte', 'son bonus est fort'),
        R(/Déposez une offrande/g, 'Piochez une offrande'), R('À vous : déposez une offrande', 'À vous : piochez une offrande'), R('parmi les 4 visibles, sur l’autel qu’elle représente', 'parmi les 4 visibles et posez-le sur l’autel qu’elle représente'),
        R('elle rejoint aussitôt le Sanctuaire de votre choix', 'elle est aussitôt recrutée par le Sanctuaire de votre choix'), R('et rejoint aussitôt le Sanctuaire {sanct} de votre choix', 'et est aussitôt recrutée par le Sanctuaire {sanct} de votre choix'),
        // phrases d'ambiance
        R(/Guidez des âmes de vie en vie\.[^<]*sanctuaires\./g, 'Dirigez votre restaurant gastronomique, du plongeur au chef. Chaque service rend vos toques plus créatives ; leurs recettes composent votre menu, et les plus grandes toques décrochent leur Étoile dans les restaurants étoilés.'),
        R(/Vous guidez des (<strong>)?âmes(<\/strong>)? sur la roue du Samsara\. À chaque vie, elles gagnent en sagesse\. Elles accomplissent des (<strong>)?œuvres(<\/strong>)? qui forment votre (<strong>)?mandala(<\/strong>)?, meurent et renaissent ; les plus anciennes atteignent l’(<strong>)?Éveil(<\/strong>)? et rejoignent les grands (<strong>)?sanctuaires(<\/strong>)?\./g,
          'Vous dirigez un <strong>restaurant gastronomique</strong> : vos toques tournent sur la roue des saveurs. Leur niveau représente leur <strong>créativité</strong> : à chaque service, elles gagnent en inspiration. Elles mettent leur créativité en commun pour créer des <strong>recettes</strong> qui composent votre <strong>menu</strong>, puis retournent au niveau 0 ; les plus grandes toques décrochent <strong>l’Étoile</strong> et rejoignent les Restaurants étoilés.'),
        R('Vous guidez des âmes {ame} à travers la roue des renaissances. Leurs œuvres forment votre mandala de 9 cases, et les plus sages atteignent l’Éveil {eveil}.', 'Vous dirigez un restaurant gastronomique : vos toques {ame} tournent sur la roue des saveurs. Leurs recettes composent votre menu de 9 cases, et les meilleures décrochent l’Étoile {eveil}.'),
        R('La roue du Samsara', 'La roue du service'), R('Le vieux moine', 'La cheffe'),
        R('c’est leur sagesse et leur valeur', 'c’est leur créativité et leur valeur'),
        R(/toutes vos âmes vivent une vie de plus et gagnent un niveau/g, 'toutes vos toques font un service de plus et gagnent un niveau de créativité'),
        R(/additionnez les niveaux des âmes que vous y consacrez/g, 'additionnez la créativité (les niveaux) des toques que vous y mobilisez'),
        R(/ces âmes meurent et renaissent au niveau 0/g, 'ces toques ont épuisé leur créativité et retournent au niveau 0'),
        R(/Les âmes consacrées meurent et renaissent au niveau 0(<\/strong>)? : on perd leur sagesse, pas les âmes elles-mêmes\./g, 'Les toques mobilisées retournent au niveau 0$1 : leur créativité est épuisée par la recette, pas les toques elles-mêmes.'),
        R(/Consacrez-y des âmes dont la somme des niveaux atteint ce chiffre/g, 'Mobilisez des toques dont la créativité cumulée (somme de leurs niveaux) atteint ce chiffre'),
        R(/somme des niveaux des âmes dépensées/g, 'créativité cumulée (somme des niveaux) des toques mobilisées'),
        R('l’âme ancienne quitte le cycle', 'la grande toque quitte votre cuisine'), R('Les âges de l’âme', 'Les rangs en cuisine'), R('La roue a trois âges', 'Vos toques ont trois rangs'),
        R(/Prospérité<\/strong> : fait grandir la lignée \(de nouvelles âmes\)/g, 'Entrée</strong> : fait grandir l’équipe (nouvelles toques)'),
        R(/Dévotion<\/strong> : conduit à l’Éveil/g, 'Plat</strong> : mène à l’Étoile'), R(/Connaissance<\/strong> : fait tourner le cycle/g, 'Dessert</strong> : fait tourner la roue'),
        R(/Arts<\/strong> : embellit le mandala/g, 'Boisson</strong> : met en valeur le menu'),
        R(/Karma\.(<\/strong>)? Il se cumule\. Il se dépense/g, 'Épices.$1 Elles se cumulent. Elles se dépensent'), R(/Le Karma (\S* ?)se dépense/g, 'Les épices $1se dépensent'),
        R(/Karma\.(<\/strong>)? Il se cumule et sert/g, 'Épices.$1 Elles se cumulent et servent'), R('identiques : elles sont défaussées', 'identiques : ils sont défaussés'), R('sont identiques</strong>, elles sont aussitôt défaussées et l’on en révèle 4 nouvelles', 'sont identiques</strong>, ils sont aussitôt défaussés et l’on en révèle 4 nouveaux'), R(/Le Karma (\S* ?)se cumule\. Certaines œuvres en demandent/g, 'Les épices $1se cumulent. Certaines recettes en demandent'), R('S’il y a du Karma dessous, dépensez-le aussi', 'S’il y a des épices dessous, dépensez-les aussi'), R('et son Karma si elle en demande', 'et ses épices si elle en demande'), R('demandent du Karma', 'demandent des épices'), R('avec un coût en Karma', 'avec un coût en épices'), R(/Quand vous réalisez une (?:œuvre|recette) ?/g, 'À chaque recette '), R(/Quand vous déposez une offrande sur /g, 'À chaque offrande sur '),
        R(/Le Karma ne vaut aucun point/g, 'Les épices ne valent aucun point'), R('le Karma en trop n’est pas dépensé', 'les épices en trop ne sont pas dépensées'),
        R(/Le( ?)Karma restant en fin de partie ne vaut rien/g, 'Les$1épices restantes en fin de partie ne valent rien'), R(/Karma non dépensé/g, 'épice non dépensée'), R(/Karma gagné/g, 'épices gagnées'),
        R('(utilisés automatiquement)', '(utilisées automatiquement)'), R(/Sanctuaires tirés/g, 'Restaurants étoilés tirés'),
        R(/flammes/g, 'toques'), R(/flamme/g, 'toque'), R(/Flamme/g, 'Toque'),
        R(/[Ss]acrifice/g, m => m[0] === 'S' ? 'Départ' : 'départ'), R(/SACRIFICE/g, 'DÉPART'),
      ],
      offerNames: { mar: 'Candidature', art: 'Masterclass', eru: 'Livraison d’épices', voy: 'Chef invité' },
      words: {
        ame: ['toque', 'toques', 'Toque', 'Toques'], jeune: ['jeune toque', 'jeunes toques'], mure: ['toque confirmée', 'toques confirmées'], anc: ['grande toque', 'grandes toques'],
        eveil: 'Étoile', eveilAdj: ['étoilée', 'étoilées'], atteint: 'décroche', atteignent: 'décrochent', incarne: 'est embauchée',
        sanct: { s: 'Restaurant étoilé', p: 'Restaurants étoilés' }, oeuvre: ['recette', 'recettes', 'Recette', 'Recettes'], accomplir: ['cuisiner', 'cuisinez', 'Cuisinez', 'cuisinée', 'cuisinées', 'Cuisiner', 'cuisinent'],
        mandala: ['menu', 'Menu'], autel: { s: 'poste', p: 'postes', S: 'Poste', m: true }, offrande: ['renfort', 'renforts', 'Renfort', 'Renforts'], offrandeM: true, bened: ['bonus', 'bonus'],
        honore: ['approvisionné', 'approvisionnés', 'approvisionner', 'Approvisionner'], sagesse: 'créativité',
        vie: 'Embauche', ens: 'Formation', karma: { f: true, s: 'épice', p: 'épices', label: 'Épices' }, moine: ['Chef invité', 'chef invité'],
        autelVie: 'Poste d’embauche', autelEns: 'Poste de formation', autelKarma: 'Poste des épices',
        age: { s: 'rang', m: true, exige: 'exigé' },
        ages: { jeunesse: ['de commis', 'Commis'], maturite: ['de chef de partie', 'Chef de partie'], sage: ['de chef', 'Chef'] },
      },
    },

    belle: {
      id: 'belle', title: 'La Grande Roue', short: 'Belle Époque', blurb: 'Paris 1900 : bâtir la ville de l’Exposition.',
      lead: 'Paris, 1900. Embauchez des ouvrières, formez-les et faites tourner la Grande Roue : leurs constructions façonnent votre quartier, et les meilleures ingénieures décrochent la Médaille sur les grands Monuments de l’Exposition.',
      iconWords: { mar: 'Bureau d’embauche', art: 'Bureau de formation', eru: 'Bureau des finances', voy: 'Compagnon itinérant', sanct: 'Monuments?', eveil: 'Médaille', karma: '(?<![\\wÀ-ÿ])[Ff]rancs?(?![\\wÀ-ÿ])', P: 'Commerce', M: 'Industrie', S: 'Sciences', C: '(?<![\\wÀ-ÿ])Arts(?![\\wÀ-ÿ])', ame: '(?<![\\wÀ-ÿ])ouvrières?(?![\\wÀ-ÿ])' },
      guideName: 'Le contremaître', guide: '<svg class="tb-monk" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="31" fill="#eef1e6" stroke="#2f5d50" stroke-width="2"/><path d="M10 60c2-14 10-22 22-22s20 8 22 22z" fill="#3d5a7a"/><path d="M28 40l4 8 4-8" fill="#f3e3c0"/><path d="M30 42h4l-1 6h-2z" fill="#a8322a"/><circle cx="32" cy="28" r="10" fill="#e6b183" stroke="#7a4a2a" stroke-width="1.2"/><path d="M27 27q2 1.4 4 0M33 27q2 1.4 4 0" fill="none" stroke="#5a3218" stroke-width="1.3" stroke-linecap="round"/><path d="M25 32q7 -3 14 0q-3 3 -7 1q-4 2 -7 -1z" fill="#5a3218"/><path d="M20 22c0-8 6-11 12-11s12 3 12 11z" fill="#2f3a33"/><path d="M18 22h30q3 0 2 2H19q-2 0-1-2z" fill="#2f3a33"/></svg>', pdf: 'pnp-belle.pdf', karmaCol: ['#e3b744', '#7a5a12', '#fff2c4', '#4a3510'], anySoul: '#8f8f8f', soulPath: 'M3.4 20V15.8C1.2 15.4.4 13.4 1.6 11.6 3 9 6.6 7.4 10.6 7.4c4.4 0 8 2.4 8.4 5.6.2 1.6-.6 2.6-2 2.9V17h2.6c.4 0 .6.5.3.9-.8 1.3-2.2 2.1-3.8 2.1Z', soulHi: 'M3.4 15.8h13.6v1.1H3.4z',
      tags: { P: 'Commerce', M: 'Industrie', S: 'Sciences', C: 'Arts' },
      names: {
        a61: 'Le Jardin des Plantes', a62: 'Le Marché aux fleurs', 
        b61: 'L’Opéra Garnier', b62: 'Le Palais de l’Électricité', b63: 'Le Quai des Nations', 
        a60: 'La Fonderie', a1: 'L’École communale', a5: 'La Boulangerie', a6: 'La Brasserie', a7: 'Les Halles', a9: 'L’Atelier de mécanique',
        a10: 'La Verrerie', a11: 'Le Grand Magasin', a12: 'L’Usine à gaz', a14: 'Le Kiosque à musique', a15: 'Le Cabaret', a16: 'L’Atelier du peintre',
        a20: 'Le Théâtre de quartier', a25: 'Le Dépôt de matériaux', a27: 'Le Marché couvert', a28: 'L’Épicerie fine', a29: 'Le Bureau de poste',
        a34: 'La Bibliothèque municipale', a35: 'L’Imprimerie', a38: 'La Centrale électrique', a40: 'La Pharmacie', a42: 'Le Laboratoire',
        a43: 'Le Lycée', a44: 'Le Château d’eau', a45: 'Le Studio de photographie', a46: 'Le Crédit municipal', a49: 'La Galerie d’art',
        a50: 'Le Passage couvert', a56: 'Le Lavoir', a57: 'La Briqueterie', a51: 'La Guinguette', a52: 'L’Entrepôt', a53: 'L’Immeuble d’angle', a55: 'La Filature',
        b60: 'Le Grand Théâtre', b3: 'La Sorbonne', b4: 'Le Moulin-Rouge', b5: 'Le Port de Bercy', b6: 'Les Forges de Levallois', b7: 'L’Observatoire',
        b8: 'Le Canal Saint-Martin', b10: 'L’Hôpital moderne', b11: 'Le Grand Café', b12: 'La Galerie des Machines', b13: 'La Manufacture des Gobelins',
        b14: 'Le Muséum d’histoire naturelle', b16: 'Le Dépôt des locomotives', b18: 'Le Théâtre des Champs-Élysées', b19: 'L’Hôtel de Ville',
        b21: 'La Banque de France', b23: 'La Cité ouvrière', b26: 'La Gare de l’Est', b28: 'L’Institut Pasteur', b31: 'L’École de physique et chimie',
        b32: 'Les Galeries du Boulevard', b33: 'L’Usine de la Villette', b38: 'La Banque d’affaires', b44: 'Le Funiculaire de Montmartre',
        b45: 'L’École des Mines', b51: 'Le Cirque d’Hiver', b56: 'Le Quartier haussmannien',
      },
      wonders: {
        M1: 'La Tour Eiffel', M2: 'La Gare d’Orsay', M3: 'Les Halles Baltard', M4: 'Le Conservatoire des Arts et Métiers', M5: 'L’Opéra Garnier',
        M6: 'Les Grands Boulevards', M7: 'Le Grand Palais', M8: 'Le Petit Palais', M9: 'Le Panthéon', M10: 'Le Pont Alexandre-III',
        M11: 'Le Métropolitain', M12: 'Le Palais Brongniart', M13: 'Le Trocadéro', M14: 'Le Sacré-Cœur', M15: 'Le Palais de l’Électricité', M16: 'La Gare de Lyon',
      },
      text: [
        R(/Guidez des âmes de vie en vie\.[^<]*sanctuaires\./g, 'Paris, 1900. Embauchez des ouvrières, formez-les et faites tourner la Grande Roue : leurs constructions façonnent votre quartier, et les meilleures ingénieures décrochent la Médaille sur les grands Monuments de l’Exposition.'),
        R(/Vous guidez des (<strong>)?âmes(<\/strong>)? sur la roue du Samsara\. À chaque vie, elles gagnent en sagesse\. Elles accomplissent des (<strong>)?œuvres(<\/strong>)? qui forment votre (<strong>)?mandala(<\/strong>)?, meurent et renaissent ; les plus anciennes atteignent l’(<strong>)?Éveil(<\/strong>)? et rejoignent les grands (<strong>)?sanctuaires(<\/strong>)?\./g,
          'Paris, 1900. Vous dirigez des <strong>ouvrières</strong> qui montent à bord de la Grande Roue de l’Exposition. À chaque tour, elles gagnent en savoir-faire. Elles bâtissent des <strong>constructions</strong> qui forment votre <strong>quartier</strong>, puis repartent comme nouvelles recrues ; les ingénieures décrochent <strong>la Médaille</strong> et rejoignent les grands Monuments.'),
        R('Vous guidez des âmes {ame} à travers la roue des renaissances. Leurs œuvres forment votre mandala de 9 cases, et les plus sages atteignent l’Éveil {eveil}.', 'Vous dirigez des ouvrières {ame} à bord de la Grande Roue. Leurs constructions forment votre quartier de 9 cases, et les meilleures décrochent la Médaille {eveil}.'),
        R('La roue du Samsara', 'La Grande Roue'), R('Le vieux moine', 'Le contremaître'),
        R('c’est leur sagesse et leur valeur', 'c’est leur savoir-faire et leur valeur'),
        R(/toutes vos âmes vivent une vie de plus et gagnent un niveau/g, 'toutes vos ouvrières font un tour de plus et gagnent un niveau'),
        R(/ces âmes meurent et renaissent au niveau 0/g, 'ces ouvrières repartent comme recrues, au niveau 0'),
        R(/Les âmes consacrées meurent et renaissent au niveau 0(<\/strong>)? : on perd leur sagesse, pas les âmes elles-mêmes\./g, 'Les ouvrières employées repartent comme recrues, au niveau 0$1 : on perd leur savoir-faire, pas les ouvrières elles-mêmes.'),
        R('l’âme ancienne quitte le cycle', 'l’ingénieure prend sa retraite'), R('Les âges de l’âme', 'Les qualifications'), R('La roue a trois âges', 'Il y a trois qualifications'),
        R(/Prospérité<\/strong> : fait grandir la lignée \(de nouvelles âmes\)/g, 'Commerce</strong> : attire la main-d’&#339;uvre (nouvelles ouvrières)'),
        R(/Dévotion<\/strong> : conduit à l’Éveil/g, 'Industrie</strong> : mène à la Médaille'), R(/Connaissance<\/strong> : fait tourner le cycle/g, 'Sciences</strong> : fait tourner la Grande Roue'),
        R(/Arts<\/strong> : embellit le mandala/g, 'Arts</strong> : embellit le quartier'),
        R(/Karma\.(<\/strong>)? Il se cumule\. Il se dépense/g, 'Francs.$1 Ils se cumulent. Ils se dépensent'), R(/Le Karma (\S* ?)se dépense/g, 'Les francs $1se dépensent'),
        R(/Karma\.(<\/strong>)? Il se cumule et sert/g, 'Francs.$1 Ils se cumulent et servent'), R(/Le Karma (\S* ?)se cumule\. Certaines œuvres en demandent/g, 'Les francs $1se cumulent. Certaines constructions en demandent'), R('S’il y a du Karma dessous, dépensez-le aussi', 'S’il y a des francs dessous, dépensez-les aussi'), R('et son Karma si elle en demande', 'et ses francs si elle en demande'), R('demandent du Karma', 'demandent des francs'), R('avec un coût en Karma', 'avec un coût en francs'),
        R(/Le Karma ne vaut aucun point/g, 'Les francs ne valent aucun point'), R('le Karma en trop n’est pas dépensé', 'les francs en trop ne sont pas dépensés'),
        R(/Le( ?)Karma restant en fin de partie ne vaut rien/g, 'Les$1francs restants en fin de partie ne valent rien'), R(/Karma non dépensé/g, 'franc non dépensé'), R(/Karma gagné/g, 'francs gagnés'),
        R(/flammes/g, 'casquettes'), R(/flamme/g, 'casquette'), R(/Flamme/g, 'Casquette'),
        R(/[Ss]acrifice/g, m => m[0] === 'S' ? 'Retraite' : 'retraite'), R(/SACRIFICE/g, 'RETRAITE'),
      ],
      words: {
        ame: ['ouvrière', 'ouvrières', 'Ouvrière', 'Ouvrières'], jeune: ['apprentie', 'apprenties'], mure: ['ouvrière qualifiée', 'ouvrières qualifiées'], anc: ['ingénieure', 'ingénieures'],
        eveil: 'Médaille', eveilArt: 'la ', eveilAdj: ['médaillée', 'médaillées'], atteint: 'décroche', atteignent: 'décrochent', incarne: 'est embauchée',
        sanct: { s: 'Monument', p: 'Monuments' }, oeuvre: ['construction', 'constructions', 'Construction', 'Constructions'], accomplir: ['bâtir', 'bâtissez', 'Bâtissez', 'bâtie', 'bâties', 'Bâtir', 'bâtissent'],
        mandala: ['quartier', 'Quartier'], autel: { s: 'bureau', p: 'bureaux', S: 'Bureau', m: true }, offrande: ['commande', 'commandes', 'Commande', 'Commandes'], bened: ['prime', 'primes'],
        honore: ['sollicité', 'sollicités', 'solliciter', 'Solliciter'], sagesse: 'savoir-faire',
        vie: 'Embauche', ens: 'Formation', karma: { s: 'franc', p: 'francs', label: 'Francs' }, moine: ['Compagnon itinérant', 'compagnon itinérant'],
        autelVie: 'Bureau d’embauche', autelEns: 'Bureau de formation', autelKarma: 'Bureau des finances',
        age: { s: 'qualification', m: false, exige: 'exigée' },
        ages: { jeunesse: ['d’apprenties', 'Apprentissage'], maturite: ['qualifiée', 'Qualification'], sage: ['d’ingénieure', 'Ingénierie'] },
      },
    },
  };

  // Versions proposées sur l’accueil (les autres restent accessibles par ?v=vies / ?v=belle, pour les auteurs)
  const PUBLIC_SKINS = ['cuisine']; window.PUBLIC_SKINS = PUBLIC_SKINS;
  function pick() {
    let q = null; try { q = new URLSearchParams(location.search).get('v'); } catch (e) { }
    if (q && SKINS[q]) { try { localStorage.setItem('rdv-skin', q); } catch (e) { } return q; }
    try { const s = localStorage.getItem('rdv-skin'); if (s && PUBLIC_SKINS.includes(s)) return s; } catch (e) { }
    return PUBLIC_SKINS[0];
  }
  const S = SKINS[pick()];
  // Langue : ?lang=fr|en|it, sinon le dernier choix de ce navigateur (données de traduction dans i18n-en.js / i18n-it.js)
  const LANG = (() => { let q = null; try { q = new URLSearchParams(location.search).get('lang'); } catch (e) { }
    const ok = l => l === 'fr' || (window.I18N && window.I18N[l]);
    if (q && ok(q)) { try { localStorage.setItem('rdv-lang', q); } catch (e) { } return q; }
    try { const l = localStorage.getItem('rdv-lang'); if (l && ok(l)) return l; } catch (e) { } return 'fr'; })();
  window.LANG = LANG;
  S.pdfName = `pnp${S.id === 'vies' ? '' : '-' + S.id}${LANG === 'fr' ? '' : '-' + LANG}.pdf`;
  const L = LANG !== 'fr' ? ((window.I18N[LANG].skins || {})[S.id] || {}) : null; // noms et titre de la version dans la langue
  if (L) for (const k of ['title', 'short', 'blurb', 'lead', 'guideName', 'iconWords']) if (L[k]) S[k] = L[k];
  for (const k of Object.keys(SKINS)) { const LL = LANG !== 'fr' && window.I18N[LANG].skins && window.I18N[LANG].skins[k]; if (LL && k !== S.id) for (const f of ['title', 'short', 'blurb']) if (LL[f]) SKINS[k][f] = LL[f]; }
  window.setLang = l => { try { localStorage.setItem('rdv-lang', l); } catch (e) { } const u = new URL(location.href); u.searchParams.set('lang', l); location.href = u.toString(); };
  window.SKINS = SKINS; window.SKIN = S; window.SKIN_ICONS = ICONS;
  window.setSkin = id => { try { localStorage.setItem('rdv-skin', id); } catch (e) { } const u = new URL(location.href); u.searchParams.set('v', id); location.href = u.toString(); };
  window.skinText = s => s;
  if (S.id !== 'vies' || L) {

  document.documentElement.dataset.skin = S.id;
  let rules = [];
  if (!L) {
  // ---- Filtre de vocabulaire, construit à partir de S.words ----
  const w = S.words; rules = [...S.text];
  const add = (re, to) => rules.push([re, to]);
  const lb = '(?<![\\w/\\-])'; // pas dans un chemin d'image ni un identifiant
  // noms d'autels complets
  add(/l’Autel de la Vie/g, (w.autel.m ? 'le ' : 'la ') + w.autelVie); add(/l’Autel de l’Enseignement/g, (w.autel.m ? 'le ' : 'la ') + w.autelEns); add(/l’Autel du Karma/g, (w.autel.m ? 'le ' : 'la ') + w.autelKarma);
  add(/Autel de la Vie/g, w.autelVie[0].toUpperCase() + w.autelVie.slice(1)); add(/Autel de l’Enseignement/g, w.autelEns[0].toUpperCase() + w.autelEns.slice(1)); add(/Autel du Karma/g, w.autelKarma[0].toUpperCase() + w.autelKarma.slice(1));
  add(/[Mm]oine errant/g, m => m[0] === 'M' ? w.moine[0] : w.moine[1]);
  // âges des âmes (avant le mot âme seul)
  add(/âme\(s\) mûre\(s\)/g, w.mure[0].replace(/(\S+)( ?)(\S*)$/, (m, a, sp, b) => b ? `${a}(s) ${b}(s)` : `${a}(s)`));
  add(/âme\(s\) ancienne\(s\)/g, w.anc[0].replace(/(\S+)( ?)(\S*)$/, (m, a, sp, b) => b ? `${a}(s) ${b}(s)` : `${a}(s)`));
  add(/jeune\(s\) âme\(s\)/g, w.jeune[0].replace(/(\S+)( ?)(\S*)$/, (m, a, sp, b) => b ? `${a}(s) ${b}(s)` : `${a}(s)`));
  add(/âmes mûres/g, w.mure[1]); add(/âme mûre/g, w.mure[0]); add(/âmes anciennes/g, w.anc[1]); add(/âme ancienne/g, w.anc[0]);
  add(/jeunes âmes/g, w.jeune[1]); add(/jeune âme/g, w.jeune[0]);
  add(/âmes éveillées/g, w.ame[1] + ' ' + w.eveilAdj[1]); add(/âme éveillée/g, w.ame[0] + ' ' + w.eveilAdj[0]); add(/Âmes éveillées/g, w.ame[3] + ' ' + w.eveilAdj[1]);
  add(/s’incarne/g, w.incarne);
  for (const [k, [low, cap]] of Object.entries(w.ages)) {
    const base = { jeunesse: 'jeunesse', maturite: 'maturité', sage: 'sage' }[k], Cap = { jeunesse: 'Jeunesse', maturite: 'Maturité', sage: 'Sagesse' }[k];
    add(new RegExp(`(œuvres?|Œuvres?) de ${base}`, 'g'), (m, o) => `${o} ${low}`);
    add(new RegExp(lb + Cap + '(?![\\wÀ-ÿ])', 'g'), cap);
  }
  { const g = w.age, le = g.m ? 'le ' : 'la ', un = g.m ? 'un ' : 'une ', ce = g.m ? 'ce ' : 'cette ', G0 = g.s[0].toUpperCase() + g.s.slice(1);
    add(/Âge exigé/g, `${G0} ${g.exige}`); add(/l’âge exigé/g, `${le}${g.s} ${g.exige}`); add(/l’âge/g, le + g.s); add(/un âge/g, un + g.s); add(/cet âge/g, ce + g.s); add(/trois âges/g, `trois ${g.s}s`); }
  add(/atteindre l’Éveil/g, 'décrocher ' + (w.eveilArt != null ? w.eveilArt : 'l’') + w.eveil);
  add(/\(jeunesse, maturité, sagesse\)/g, `(${w.ages.jeunesse[1].toLowerCase()}, ${w.ages.maturite[1].toLowerCase()}, ${w.ages.sage[1].toLowerCase()})`);
  // Éveil
  const evArt = w.eveilArt != null ? w.eveilArt : 'l’';
  add(/atteint l’(<strong>)?Éveil/g, (m, b) => w.atteint + ' ' + evArt + (b || '') + w.eveil); add(/atteignent l’(<strong>)?Éveil/g, (m, b) => w.atteignent + ' ' + evArt + (b || '') + w.eveil);
  add(/l’(<strong>)?Éveil/g, (m, b) => evArt + (b || '') + w.eveil); add(/Éveil/g, w.eveil); add(/éveillées/g, w.eveilAdj[1]); add(/éveillée/g, w.eveilAdj[0]);
  // Sanctuaires
  const sc = w.sanct;
  if (sc.f) {
    add(/tous les Sanctuaires/g, 'toutes les ' + sc.p);
    for (const [a, b] of [['un', 'une'], ['Un', 'Une'], ['le', 'la'], ['Le', 'La'], ['aucun', 'aucune'], ['ce', 'cette'], ['du', 'de la'], ['au', 'à la']]) add(new RegExp(`\\b${a} Sanctuaire\\b`, 'g'), `${b} ${sc.s}`);
  }
  add(/Sanctuaires/g, sc.p); add(/Sanctuaire/g, sc.s); add(new RegExp(lb + 'sanctuaires', 'g'), sc.p.toLowerCase()); add(new RegExp(lb + 'sanctuaire\\b', 'g'), sc.s.toLowerCase());
  // œuvres
  const [ac0, acV, AcV, acPP, acPPs, AcInf, ac3p] = w.accomplir;
  add(/accomplissent/g, ac3p); add(/Accomplissez/g, AcV); add(/accomplissez/g, acV); add(/Accomplir/g, AcInf); add(/accomplir/g, ac0); add(/accomplies/g, acPPs); add(/accomplie/g, acPP);
  add(/œuvres/g, w.oeuvre[1]); add(/œuvre/g, w.oeuvre[0]); add(/Œuvres/g, w.oeuvre[3]); add(/Œuvre/g, w.oeuvre[2]);
  add(/mandala/g, w.mandala[0]); add(/Mandala/g, w.mandala[1]);
  // autels
  const at = w.autel, art = at.m ? 'le ' : 'la ';
  add(/l’autel/g, art + at.s); add(/L’autel/g, (at.m ? 'Le ' : 'La ') + at.s); add(/d’autel/g, 'de ' + at.s); add(/autels/g, at.p); add(/autel/g, at.s); add(/Autel/g, at.S);
  if (w.offrandeM) { // offrande (féminin) → mot masculin : accords
    const o = w.offrande[0], os = w.offrande[1];
    add(/La prochaine offrande/g, 'Le prochain ' + o); add(/la prochaine offrande/g, 'le prochain ' + o);
    add(/\b([Uu])ne des offrandes/g, (m, u) => u + 'n des ' + os); add(/\b([Uu])ne offrande/g, (m, u) => u + 'n ' + o); add(/qu’une offrande/g, 'qu’un ' + o); add(/qu'une offrande/g, "qu'un " + o);
    add(/\bl’offrande/g, 'le ' + o); add(/\bL’offrande/g, 'Le ' + o); add(/\bd’offrandes/g, 'de ' + os); add(/\bd’offrande/g, 'de ' + o);
    add(/offrandes déjà posées/g, os + ' déjà posés'); add(/(\d)re offrande/g, '$1er ' + o); add(/selon le rang qu'elle/g, "selon le rang qu'il");
    add(/Prendre l’offrande/g, 'Prendre le ' + o); add(/qu’elle représente/g, 'qu’il représente'); add(/(offrande|renfort) suivante est puissante/g, '$1 suivant est puissant'); add(/choisissez-en une parmi les offrandes/g, 'choisissez-en un parmi les offrandes'); add(/(offrandes ou la pioche[^.]*?) épuisées/g, '$1 épuisés'); add(/\(posée\)/g, '(posé)'); add(/Plus d’offrandes/g, 'Plus de ' + os); add(/Plus d’offrande/g, 'Plus de ' + o);
  }
  add(/offrandes/g, w.offrande[1]); add(/offrande/g, w.offrande[0]); add(/Offrandes/g, w.offrande[3]); add(/Offrande/g, w.offrande[2]);
  add(/bénédictions/g, w.bened[1]); add(/bénédiction/g, w.bened[0]);
  add(/honorés/g, w.honore[1]); add(/honoré/g, w.honore[0]); add(/Honorer/g, w.honore[3]); add(/honorer/g, w.honore[2]); add(/honore les trois/g, 'sollicite les trois');
  add(/sagesse/g, w.sagesse); add(/plus sages/g, 'plus habiles');
  // ressources et autels courts
  add(/l’Enseignement/g, 'la ' + w.ens); add(/\bEnseignement\b/g, w.ens);
  add(/la Vie\b/g, (/^[AEÉIOU]/.test(w.vie) ? 'l’' : 'la ') + w.vie); add(/\bVie\b/g, w.vie);
  const k = w.karma, kArt = k.f ? 'les ' : 'les ';
  add(/\bpar Karma\b/g, 'par ' + k.s); add(/\b(\d+) Karma\b/g, (m, n) => `${n} ${+n > 1 ? k.p : k.s}`); add(/\bX Karma\b/g, 'X ' + k.p); add(/\bdu Karma\b/g, 'des ' + k.p); add(/\bde Karma\b/g, (/^[aeéiou]/.test(k.p) ? 'd’' : 'de ') + k.p);
  add(/\ble Karma\b/g, kArt + k.p); add(/\bLe Karma\b/g, 'Les ' + k.p); add(/\bKarma\b/g, k.label); add(new RegExp(lb + 'karma\\b', 'g'), k.p);
  // âmes (en dernier)
  add(/l’âme/g, 'l’' + w.ame[0]); add(/L’âme/g, 'L’' + w.ame[0]);
  add(/âmes/g, w.ame[1]); add(/âme/g, w.ame[0]); add(/Âmes/g, w.ame[3]); add(/Âme/g, w.ame[2]);
  // tags
  const TB = { P: 'Prospérité', M: 'Dévotion', S: 'Connaissance', C: 'Arts' };
  for (const t of ['P', 'M', 'S', 'C']) if (S.tags[t] !== TB[t]) add(new RegExp(TB[t], 'g'), S.tags[t]);
  add(/Empires\/pnp\.pdf/g, 'Empires/' + S.pdf); add(/La Roue des Vies/g, S.title); add(/Roue des Vies/g, S.title.replace(/^La /, ''));
  // accords après remplacement (l’toque → la toque, de Entrée → d’Entrée…)
  add(/\bson (?=commande|astuce|prime)/g, m => w.offrande[0] === 'commande' ? 'sa ' : m);
  add(/\bde le (?=(?:poste|renfort|rang)s?\b)/g, 'du '); add(/\bà le (?=(?:poste|renfort|rang)s?\b)/g, 'au ');
  add(/\bsa (?=[aeéiouâê])/g, 'son '); add(/\b(la|La) (?=[aeéiouâê])/g, (m, l) => l[0] + '’');
  // l’ devant consonne après remplacement (l’toque → la toque)
  add(/([lL])’(?=[bcdfgjklmnpqrstvwxzBCDFGJKLMNPQRSTVWXZ])/g, (m, l) => l === 'l' ? 'la ' : 'La ');
  add(/([dD])’(?=[bcdfgjklmnpqrstvwxz])/g, (m, d) => d + 'e ');
  add(/\b(de|De) (?=[aeéiouâêAEÉIOUÂ])/g, (m, d) => d[0] + '’');
  // images de l'interface
  add(new RegExp(`(["(])img/(${ICONS.join('|')})\\.svg`, 'g'), `$1img/${S.id}/$2.svg`);

  // On ne touche pas aux balises <script>/<style> ni aux noms d'icônes
  // Un nom de la version ne doit pas être retraduit par le filtre : on encode ses voyelles
  function rawName(t) { return t.replace(/[aeiouâéèêœ]/g, c => '&#' + c.charCodeAt(0) + ';'); }
  function skinText(s) {
    if (typeof s !== 'string' || !s) return s;
    for (const [re, to] of rules) {
      if (typeof re === 'string') { if (s.includes(re)) s = s.split(re).join(to); }
      else s = s.replace(re, to);
    }
    return s;
  }
  window.skinText = skinText;
  }

  // Noms de cartes et de Sanctuaires cités dans les textes (règles) : ancien nom → nom de la version, en tête du filtre
  if (!L) {
  const ren = [];
  for (const c of E.CARDS) if (S.names[c.id] && c.name !== S.names[c.id]) ren.push([c.name, S.names[c.id]]);
  for (const W of E.WONDERS) if (S.wonders[W.id] && W.name !== S.wonders[W.id]) ren.push([W.name, S.wonders[W.id]]);
  ren.sort((a, b) => b[0].length - a[0].length);
  rules.unshift(...ren.map(([a, b]) => [a, rawName(b)]));
  }
  // ---- Données : noms des cartes et des Sanctuaires ----
  window.BASE_NAMES = {}; for (const c of E.CARDS) BASE_NAMES[c.name] = c.id; for (const W of E.WONDERS) BASE_NAMES[W.name] = W.id; // noms français d'origine (cités dans les textes)
  const NM = (L && L.names) || S.names || {}, WN = (L && L.wonders) || S.wonders || {};
  for (const c of E.CARDS) if (NM[c.id]) c.name = NM[c.id];
  for (const c of E.BASE_CARDS || []) if (NM[c.id]) c.name = NM[c.id];
  for (const W of E.WONDERS) if (WN[W.id]) W.name = WN[W.id];
  for (const W of E.BASE_WONDERS || []) if (WN[W.id]) W.name = WN[W.id];
  const ON = (L && L.offerNames) || S.offerNames; if (ON) for (const c of E.GCARDS) if (ON[c.g]) c.name = ON[c.g];
  window.offerName = g => (ON && ON[g]) || E.GUILD_NAMES[g];

  }
  // ---- Affichage : tout HTML posé dans la page passe par le filtre ----
  const F = v => (window.textFilter || window.skinText)(v);
  const d = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML');
  Object.defineProperty(Element.prototype, 'innerHTML', { configurable: true, get() { return d.get.call(this); }, set(v) { d.set.call(this, this.tagName === 'SCRIPT' || this.tagName === 'STYLE' ? v : F(String(v))); } });
  const ia = Element.prototype.insertAdjacentHTML; Element.prototype.insertAdjacentHTML = function (p, h) { return ia.call(this, p, F(h)); };
  const tc = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent');
  Object.defineProperty(Node.prototype, 'textContent', { configurable: true, get() { return tc.get.call(this); }, set(v) { tc.set.call(this, this.nodeName === 'SCRIPT' || this.nodeName === 'STYLE' ? v : F(String(v))); } });
  const sa = Element.prototype.setAttribute; Element.prototype.setAttribute = function (n, v) { return sa.call(this, n, (n === 'title' || n === 'aria-label' || n === 'alt') ? F(String(v)) : v); };
  const ttl = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'title'); Object.defineProperty(HTMLElement.prototype, 'title', { configurable: true, get() { return ttl.get.call(this); }, set(v) { ttl.set.call(this, F(String(v))); } });
  const al = window.alert, cf = window.confirm; window.alert = m => al(F(String(m))); window.confirm = m => cf(F(String(m)));

  // Illustrations et feuille de style
  document.addEventListener('DOMContentLoaded', () => {
    if (window['SCENES_' + S.id]) window.SCENES = window['SCENES_' + S.id];
    if (window['WSCENES_' + S.id]) window.WSCENES = window['WSCENES_' + S.id];
    document.title = F(document.title);
    // Textes écrits en dur dans la page (en-tête, pied de page)
    for (const root of document.querySelectorAll('body > header, body > footer, body > nav')) { // le reste est rendu par l'app, déjà filtré
      const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      for (let n; (n = tw.nextNode());) { const v = F(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; }
    }
    document.documentElement.dataset.skin = S.id;
    if (S.id !== 'vies') for (const st of document.querySelectorAll('style')) st.textContent = st.textContent.replace(new RegExp(`url\\(img/(${ICONS.join('|')})\\.svg\\)`, 'g'), `url(img/${S.id}/$1.svg)`);
    for (const im of document.querySelectorAll('img[src^="img/"]')) im.setAttribute('src', F('"' + im.getAttribute('src')).slice(1));
  });
  // Les scripts d'illustration sont chargés avant celui-ci : on remplace tout de suite
  if (window['SCENES_' + S.id]) window.SCENES = window['SCENES_' + S.id];
  if (window['WSCENES_' + S.id]) window.WSCENES = window['WSCENES_' + S.id];
})();
