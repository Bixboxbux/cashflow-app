import type { AspectCategory, Rank } from '@/types/game';

// Table d'Aspects tirés à l'Éveil (fin du Premier Cauchemar).
//
// Le `descriptor` est volontairement elliptique : un Aspect se révèle en
// jouant, jamais d'un bloc. Les `abilities` sont débloquées AUX PALIERS de
// rang (jamais via un arbre de talents).
//
// `awakeningAnswer` et `nightUse` donnent à CHAQUE Aspect son moment propre
// dans les scènes marquées `aspectExpression`, sans dupliquer les scènes.
//
// Certains Aspects font écho à l'univers de Shadow Slave (Ombre, Flamme,
// Regard) ; les autres sont des créations originales dans le même esprit.
// Aucun n'est une transcription du texte de Guiltythree.

export interface AspectExpression {
  label: string; // libellé du bouton
  text: string;  // issue narrative
}

export interface AspectDef {
  id: string;
  name: string;
  descriptor: string;
  category: AspectCategory;
  weight: number;
  abilities: Partial<Record<Rank, string>>;
  awakeningAnswer: AspectExpression;
  nightUse: AspectExpression;
}

export const ASPECTS: AspectDef[] = [
  // ————————————————————————————— FURTIVITÉ —————————————————————————————
  {
    id: 'shadow',
    name: 'Ombre',
    descriptor: "Un fil noir sous les côtes. Il tire quand la lumière baisse, et ton ombre ne t'obéit qu'à moitié — le reste du temps, elle décide.",
    category: 'furtivite',
    weight: 14,
    abilities: {
      Awakened: "Pas d'Ombre — glisser d'une ombre à l'autre sans être vu",
      Ascended: 'Manteau de Nuit — porter la pénombre comme une seconde peau',
      Transcendent: "Cortège — les ombres des morts marchent derrière toi",
    },
    awakeningAnswer: {
      label: 'Laisser ton ombre répondre à ta place',
      text: "À tes pieds, ton ombre se redresse à demi — et parle. Pas avec des mots : avec des découpes de nuit que la voix semble lire couramment. Quand c'est fini, elle se recouche, et tu jurerais qu'elle est plus dense qu'avant. « Curieux arrangement, dit la voix. Prenez soin l'un de l'autre. »",
    },
    nightUse: {
      label: 'Envoyer ton ombre glisser sous la porte, explorer le couloir à ta place',
      text: "Tu t'assois dos au mur et tu la laisses filer. Ton ombre s'aplatit, passe sous la porte comme une eau noire — et te revient avec des choses que tu n'as pas vues mais que tu SAIS : le voisin qui ne dort pas, la minuterie grillée, les huit pas du couloir. Voir sans yeux. Marcher sans corps. Les possibilités te donnent le vertige.",
    },
  },
  {
    id: 'mist',
    name: 'Brume',
    descriptor: "Tes contours tiennent mal. Par moments, quelqu'un qui te regarde doit fournir un effort pour continuer à te voir.",
    category: 'furtivite',
    weight: 10,
    abilities: {
      Awakened: "Voile Bas — un banc de brume naît là où tu retiens ton souffle",
      Ascended: 'Dissolution — devenir difficile à viser, difficile à croire',
    },
    awakeningAnswer: {
      label: 'Répondre en te dispersant, un mot par lambeau de brume',
      text: "Ta réponse ne sort pas de ta bouche : elle se condense autour de toi, syllabe par syllabe, en gouttelettes froides qui restent en suspens. La voix les traverse lentement, comme on relit. « Une réponse qu'il faut habiter pour comprendre. Efficace. »",
    },
    nightUse: {
      label: 'Emplir la chambre de brume et apprendre à disparaître dans dix mètres carrés',
      text: "La brume monte du parquet jusqu'à effacer les meubles. Tu marches dedans, comptes tes pas, cherches l'angle où même toi tu ne te retrouves plus. Au bout d'une heure, tu tends la main devant ton visage et tu ne la vois pas. Un jour, une créature tendra sa griffe là où tu étais, et frappera de la vapeur.",
    },
  },
  {
    id: 'silence',
    name: 'Silence',
    descriptor: 'Autour de toi, les sons arrivent une fraction de seconde trop tard, comme s’ils demandaient la permission.',
    category: 'furtivite',
    weight: 9,
    abilities: {
      Awakened: 'Sourdine — étouffer le bruit de tes pas, de ton souffle, de ton cœur',
      Ascended: "Chape — voler le son d'une zone entière, et le garder",
    },
    awakeningAnswer: {
      label: 'Répondre en volant à la voix son propre écho',
      text: "Tu ouvres la main et le noir devient muet : plus de battement, plus de ressac, plus rien. La voix se tait avec le reste — obligée. Quand tu rends le son au monde, elle met un temps avant de reparler. « Personne ne m'avait fait taire depuis très longtemps. »",
    },
    nightUse: {
      label: 'Voler le tic-tac du réveil et voir combien de temps tu peux le garder',
      text: "Tu prends le tic-tac comme on prend une pièce sur une table. La chambre devient une pièce sous vide, et le silence, à force, se met à peser sur tes tympans. Tu tiens onze minutes. En le relâchant, tu comprends la vraie leçon : ce n'est pas le silence qui est une arme, c'est le moment où tu le rends.",
    },
  },
  {
    id: 'dust',
    name: 'Poussière',
    descriptor: 'Une fine cendre grise te suit, se pose partout, et te rapporte ce qu’elle a touché.',
    category: 'furtivite',
    weight: 8,
    abilities: {
      Awakened: 'Tapis Gris — sentir tout ce qui foule la poussière que tu as semée',
      Ascended: 'Nuée — te défaire en poussière le temps d’un coup porté',
    },
    awakeningAnswer: {
      label: 'Laisser la poussière écrire ta réponse sur le sol',
      text: "Elle se répand en couche mince et s'ordonne toute seule : le rivage vu d'en haut, tes trajets, tes hésitations, tracés en gris sur le noir. La voix étudie longuement la carte de ta propre peur. « Voilà un compte rendu honnête. »",
    },
    nightUse: {
      label: 'Semer une pellicule de poussière dans tout l’appartement et fermer les yeux',
      text: "Yeux clos, tu sens la pièce d'un coup entière : le pas du chat au-dessus, la vibration du frigo, une araignée qui traverse la plinthe. Ce n'est pas voir — c'est occuper. Tu comprends que dans un Cauchemar, il te suffira d'arriver le premier quelque part pour ne plus jamais y être surpris.",
    },
  },

  // ————————————————————————————— PERCEPTION ————————————————————————————
  {
    id: 'mirror',
    name: 'Reflet',
    descriptor: 'Les surfaces polies te regardent une seconde de trop, et ton reflet cligne parfois après toi.',
    category: 'perception',
    weight: 12,
    abilities: {
      Awakened: "Écho de Verre — montrer à l'ennemi son propre geste, une seconde avant",
      Ascended: 'Double Poli — laisser un reflet tenir ta place un instant',
    },
    awakeningAnswer: {
      label: 'Tendre ton reflet à la voix, qu’elle y lise elle-même',
      text: "Tu lèves les mains en coupe, et dans leur creux, l'air se polit comme un miroir. La voix s'y penche — tu la sens s'y pencher — et y regarde longtemps ton Rivage à toi. « Voilà qui est plus honnête que la vérité », dit-elle enfin.",
    },
    nightUse: {
      label: 'Incliner deux miroirs face à face et regarder dans le tunnel qu’ils creusent',
      text: "Entre le miroir de poche et celui de l'armoire, le tunnel de reflets s'enfonce à l'infini — et au douzième reflet, l'image cesse d'être ta chambre. Tu y vois la rue sous un autre angle, le toit d'en face, l'arrière-cour fermée à clef. Chaque surface polie est une fenêtre, et la ville en est couverte.",
    },
  },
  {
    id: 'echo',
    name: 'Écho',
    descriptor: 'Les lieux te rendent ce qui s’y est passé, à retardement, comme une pièce qui radote.',
    category: 'perception',
    weight: 9,
    abilities: {
      Awakened: 'Rémanence — entendre le dernier cri poussé dans une salle vide',
      Ascended: 'Répétition — rejouer devant toi la scène qu’un lieu a retenue',
    },
    awakeningAnswer: {
      label: 'Rendre à la voix les mots qu’elle a dits à ceux d’avant toi',
      text: "Tu n'inventes rien : tu répètes. Des bribes remontent, prononcées dans ce même noir par d'autres bouches, il y a longtemps — des promesses, des refus, un nom de femme. La voix écoute son propre passé sans t'interrompre. « Personne n'avait encore osé me citer. »",
    },
    nightUse: {
      label: 'Écouter ce que ta chambre a retenu des nuits d’avant',
      text: "Tu poses la paume sur le mur et la pièce se met à radoter : ta propre respiration d'hier, une dispute d'il y a trois ans qui n'était pas la tienne, un chant très ancien sous le plâtre. Aucun lieu n'est neutre, comprends-tu. Dans un Cauchemar, chaque salle te dira qui y est mort, et comment.",
    },
  },
  {
    id: 'lantern',
    name: 'Lanterne',
    descriptor: 'Au creux de ta main, une lueur bat. Personne d’autre ne la voit, et elle n’éclaire pas ce que tu crois.',
    category: 'perception',
    weight: 10,
    abilities: {
      Awakened: 'Lueur Fidèle — une lumière que toi seul vois éclaire le vrai chemin',
      Ascended: 'Phare Intérieur — ta lueur guide ou aveugle, à ton choix',
    },
    awakeningAnswer: {
      label: 'Lever ta paume et laisser ta lueur parler',
      text: "La lueur au creux de ta main s'élève, minuscule dans l'immense noir, et se met à battre — retraçant, pulsation par pulsation, chaque peur traversée et chaque pas quand même fait. « Une lumière qui se souvient, dit la voix. Rare. Ne la laisse jamais s'éteindre par paresse. »",
    },
    nightUse: {
      label: 'Éteindre toutes les lampes et demander à ta lueur de retrouver ce que tu as perdu',
      text: "Dans le noir complet, tu penses très fort à la clef égarée depuis des mois — et ta lueur se lève de ta paume, traverse la chambre, se pose sur la plinthe disjointe où la clef dormait. Elle ne montre pas ce qui est : elle montre ce qui compte. Tu songes aux carrefours piégés des Cauchemars.",
    },
  },
  {
    id: 'salt',
    name: 'Sel',
    descriptor: 'Tu goûtes le vrai du faux. Le mensonge a une saveur, et elle est infecte.',
    category: 'perception',
    weight: 7,
    abilities: {
      Awakened: 'Langue de Sel — savoir, au goût de l’air, qu’on te ment',
      Ascended: 'Cercle — une ligne de sel que rien de faux ne franchit',
    },
    awakeningAnswer: {
      label: 'Goûter l’air avant de répondre, pour savoir à qui tu parles',
      text: "Tu prends le temps de goûter le noir : sel vieux, fer, et sous tout ça, quelque chose d'immense et de parfaitement sincère. Tu réponds alors sans prudence, puisque la voix, elle, ne ment pas. Elle apprécie visiblement d'avoir été vérifiée. « Prudent. Vis longtemps. »",
    },
    nightUse: {
      label: 'Tracer une ligne de sel devant ta porte et attendre de voir ce qui s’arrête',
      text: "Tu verses le sel du placard en un trait net sur le seuil. Rien ne se passe pendant deux heures. Puis, à quatre heures du matin, quelque chose s'arrête juste derrière la porte, hésite, et s'en va. Tu n'ouvres pas. Au matin, le sel est intact — mais noirci sur dix centimètres.",
    },
  },

  // —————————————————————————————— FORCE ————————————————————————————————
  {
    id: 'flame',
    name: 'Flamme',
    descriptor: 'Une chaleur droite dans la poitrine, qui ne réchauffe pas — qui exige.',
    category: 'force',
    weight: 12,
    abilities: {
      Awakened: 'Braise Blanche — une flamme qui ne consume que ce que tu désignes',
      Ascended: 'Colonne — une lame de feu qui tient debout tant que tu tiens debout',
      Transcendent: "Aube — brûler ce qui, dans un Cauchemar, n'aurait jamais dû exister",
    },
    awakeningAnswer: {
      label: 'Répondre par une flamme droite, sans un mot',
      text: "Tu ouvres la main et une flamme blanche s'y tient, parfaitement verticale, sans mèche et sans fumée. Elle ne vacille pas — pas une fois. La voix la regarde brûler jusqu'au bout. « Il n'y a rien à ajouter à ça », dit-elle enfin, et tu sens que c'était un compliment.",
    },
    nightUse: {
      label: 'Allumer une flamme dans ta paume et lui interdire de te brûler',
      text: "La flamme naît au creux de ta main et la première seconde est une agonie. Puis tu comprends : elle ne t'obéit pas, elle te teste. Tu cesses de la supplier, tu lui ordonnes. La douleur s'éteint d'un coup. Ce feu-là ne brûlera que ce que tu auras nommé — et il faudra le nommer très clairement.",
    },
  },
  {
    id: 'storm',
    name: 'Orage',
    descriptor: 'Une pression sous le sternum, comme un ciel bas qui attend un prétexte.',
    category: 'force',
    weight: 9,
    abilities: {
      Awakened: 'Décharge — un arc bleu de la main à la cible, court et brutal',
      Ascended: 'Front — la pression qui précède la foudre, et fait plier les rangs',
    },
    awakeningAnswer: {
      label: 'Laisser l’air se charger jusqu’à ce que la réponse crépite d’elle-même',
      text: "Tu ne dis rien. La pression monte, tes cheveux se dressent, et le noir se met à sentir le métal chaud. Quand la décharge part enfin — un seul arc, sec, aveuglant — elle a la forme exacte de tout ce que tu ne voulais pas dire. « Bien. Ça, je le comprends. »",
    },
    nightUse: {
      label: 'Provoquer une étincelle entre tes doigts, et essayer de la garder petite',
      text: "La première décharge fait sauter les plombs de l'immeuble entier. Assis dans le noir, un peu honteux, tu recommences en visant le millième de ça : une étincelle bleue entre le pouce et l'index, pas plus. Il te faut trois heures. La leçon n'est pas la puissance — c'est la retenue, et elle est beaucoup plus difficile.",
    },
  },
  {
    id: 'weight',
    name: 'Pesanteur',
    descriptor: 'Les choses tombent un peu plus vite près de toi. Toi aussi, parfois.',
    category: 'force',
    weight: 8,
    abilities: {
      Awakened: 'Fardeau — clouer au sol ce qui pesait une plume',
      Ascended: 'Puits — un point du sol où tout, désormais, veut tomber',
    },
    awakeningAnswer: {
      label: 'Faire peser ta réponse jusqu’à ce que le noir s’incline',
      text: "Tu ne parles pas plus fort : tu parles plus lourd. Chaque mot tombe et reste posé, et le noir autour finit par s'affaisser légèrement sous l'accumulation. La voix, pour la première fois, semble faire un effort pour se tenir droite. « Voilà une réponse dont on ne se relève pas facilement. »",
    },
    nightUse: {
      label: 'Rendre ton verre d’eau trop lourd pour être soulevé',
      text: "Le verre reste collé à la table comme s'il pesait une enclume ; le bois gémit. Tu relâches, tu recommences, tu apprends à doser — un livre, une clef, ton propre bras. Puis tu essaies l'inverse, et pendant une demi-seconde le verre flotte. C'est cette demi-seconde-là que tu passeras des années à rallonger.",
    },
  },
  {
    id: 'bone',
    name: 'Os',
    descriptor: 'Ton squelette te paraît plus présent qu’avant — et plus disposé à discuter.',
    category: 'force',
    weight: 8,
    abilities: {
      Awakened: 'Ossature — durcir un os jusqu’à parer une lame avec l’avant-bras',
      Ascended: 'Ramure — faire pousser de l’os hors de toi, en armes ou en armure',
    },
    awakeningAnswer: {
      label: 'Répondre en tendant la main : une lame d’os y pousse',
      text: "L'os sort de ton poignet en une seconde, lisse et pâle, incurvé comme une faux d'atelier. Ça fait mal. Tu ne bronches pas. La voix examine la lame avec ce qui ressemble à de la curiosité professionnelle. « Tu porteras toujours ton arme. Certains paient très cher ce privilège. »",
    },
    nightUse: {
      label: 'Faire pousser une lame d’os, la casser, et la refaire — dix fois',
      text: "La première pousse te met en sueur. La cinquième te fait vomir. La dixième prend deux secondes et ne coûte presque rien. Au matin, ton avant-bras est marbré de blanc, et tu sais quelque chose que peu d'Éveillés savent aussi vite : ton corps est une réserve, et une réserve, ça se gère.",
    },
  },
  {
    id: 'tide',
    name: 'Marée',
    descriptor: 'Quelque chose en toi monte et redescend selon des horaires qui ne sont pas les tiens.',
    category: 'force',
    weight: 7,
    abilities: {
      Awakened: 'Flux — ta force croît tant que tu avances, décroît si tu recules',
      Ascended: 'Reflux — rendre d’un coup tout ce que tu as encaissé',
    },
    awakeningAnswer: {
      label: 'Attendre que ta marée monte, et répondre à son sommet',
      text: "Tu attends. La voix attend avec toi — elle a l'habitude d'attendre. Puis ça monte : une poussée lente qui te redresse la colonne, et ta réponse sort portée par elle, ample, inévitable. Quand ça redescend, tu es vidé. « Le monde est fait de rythmes, dit la voix. Tu viens d'apprendre le tien. »",
    },
    nightUse: {
      label: 'Noter à quelle heure ta force monte, et à quelle heure elle t’abandonne',
      text: "Tu passes la nuit à mesurer : pompes, souffle retenu, poids soulevé, heure par heure. Le graphique qui se dessine sur ta feuille n'a rien à voir avec le sommeil ni la fatigue — il suit une horloge étrangère, avec un creux terrifiant vers cinq heures. Tu sais désormais quand ne jamais entrer dans un Cauchemar.",
    },
  },

  // —————————————————————————————— SANG —————————————————————————————————
  {
    id: 'thorn',
    name: 'Épine',
    descriptor: 'Une ligne verte court sous ta peau. Elle cherche la terre, et parfois la trouve.',
    category: 'sang',
    weight: 10,
    abilities: {
      Awakened: 'Ronce Vive — le sang versé près de toi prend racine',
      Ascended: 'Haie Hurlante — dresser un mur de ronces là où tu as saigné',
    },
    awakeningAnswer: {
      label: 'Presser ton pouce contre une épine qui n’existait pas hier',
      text: "Une goutte de ton sang tombe dans le noir — et y prend racine. Quelque chose y pousse en une seconde : une tige, une fleur sombre, un fruit que la voix cueille avec ce qui lui sert de main. « Une réponse vivante. Il y a longtemps qu'on ne m'en avait pas offert. »",
    },
    nightUse: {
      label: 'Offrir une goutte de sang à la plante morte du rebord de la fenêtre',
      text: "Le pot n'était plus qu'une tige grise. Ta goutte tombe sur la terre sèche — et la plante boit, se redresse, verdit, pousse une vrille qui s'enroule autour de ton doigt comme une poignée de main. Des lianes-échelles, des racines qui ouvrent les murs, une haie qui n'obéit qu'à ton sang : tout est déjà là.",
    },
  },
  {
    id: 'blood',
    name: 'Sang',
    descriptor: 'Tu entends battre le cœur des autres avant d’entendre leur voix.',
    category: 'sang',
    weight: 8,
    abilities: {
      Awakened: 'Pouls — sentir chaque cœur vivant à trente pas, et ce qu’il ressent',
      Ascended: 'Serment Rouge — lier deux êtres par une goutte, pour le meilleur et le pire',
    },
    awakeningAnswer: {
      label: 'Chercher le pouls de la voix — et lui dire ce que tu y trouves',
      text: "Tu écoutes, et le vertige te prend : la voix a un cœur. Immense, lent, à des kilomètres sous le rivage. Tu le lui dis. Un très long silence suit. « Personne ne m'avait jamais entendue vivre », répond-elle enfin, et il y a dans ce ton quelque chose que tu n'oublieras pas.",
    },
    nightUse: {
      label: 'Écouter les cœurs de l’immeuble, un étage après l’autre',
      text: "Ils sont vingt-huit. Le vieux du troisième dort mal. Quelqu'un au sixième pleure sans bruit. Une femme, au rez-de-chaussée, a un pouls que tu ne sais pas nommer — trop lent, trop régulier. Tu n'iras pas frapper. Mais tu sais maintenant qu'un Éveillé ne dort jamais dans une maison inconnue par hasard.",
    },
  },
  {
    id: 'hunger',
    name: 'Faim',
    descriptor: 'Un creux sous les côtes qui n’a rien à voir avec la nourriture, et qui se souvient de tout ce qu’il a avalé.',
    category: 'sang',
    weight: 7,
    abilities: {
      Awakened: 'Morsure Froide — prendre un peu de la force de ce que tu blesses',
      Ascended: 'Gouffre — avaler une capacité, et la porter un moment',
    },
    awakeningAnswer: {
      label: 'Demander à la voix ce qu’elle t’offre à manger',
      text: "La question sort avant que tu puisses la retenir, et elle est laide. La voix ne s'en offusque pas. « Tu es franc. C'est plus qu'on ne peut dire de la plupart. » Quelque chose de tiède descend en toi comme une bouchée — et le creux, une seconde, se tait. Une seconde seulement.",
    },
    nightUse: {
      label: 'Apprendre à refuser ce que le creux réclame, une heure durant',
      text: "Le creux veut la lumière de l'ampoule, la chaleur du radiateur, le sommeil du voisin — tout, indistinctement. Tu tiens une heure, la mâchoire serrée, à lui dire non. Il finit par se recoucher, boudeur. Tu as compris la vraie règle : cet Aspect ne te rendra pas plus fort. Il te rendra plus discipliné, ou il te mangera.",
    },
  },
  {
    id: 'rust',
    name: 'Rouille',
    descriptor: 'Les métaux vieillissent plus vite dans ta main, et les serrures grincent quand tu passes.',
    category: 'sang',
    weight: 7,
    abilities: {
      Awakened: 'Morsure d’Âge — vieillir d’un siècle ce que tu touches longuement',
      Ascended: 'Effondrement — rendre friable une lame, une chaîne, une porte',
    },
    awakeningAnswer: {
      label: 'Poser la main sur la pierre de l’arche et voir si elle vieillit',
      text: "Tu poses ta paume sur le seuil et tu pousses — et la pierre noire, pour la première fois depuis on ne sait combien de temps, prend une ride. Une seule, minuscule. Le noir devient tout à fait attentif. « Fais attention à ce que tu touches, dit la voix, très bas. Tu viens de blesser quelque chose de très vieux. »",
    },
    nightUse: {
      label: 'Vieillir la vieille clef de ton grand-père jusqu’à ce qu’elle s’effrite',
      text: "La clef brunit sous tes doigts, se pique, se creuse, et finit par tomber en écailles sur la table. Tu regrettes aussitôt : elle n'ouvrait plus rien, mais elle était à lui. Tu passes le reste de la nuit à apprendre l'arrêt — le geste qui retire la main à temps. Cet Aspect-là ne pardonne pas la distraction.",
    },
  },

  // —————————————————————————————— ESPRIT ———————————————————————————————
  {
    id: 'memory',
    name: 'Mémoire',
    descriptor: 'Tu ranges les instants comme des objets, et certains ne sont pas les tiens.',
    category: 'esprit',
    weight: 8,
    abilities: {
      Awakened: 'Archive — revoir avec une netteté parfaite ce que tu as vécu une fois',
      Ascended: 'Emprunt — porter un instant vécu par un autre, et ce qu’il savait faire',
    },
    awakeningAnswer: {
      label: 'Rendre à la voix, mot pour mot, tout ce qu’elle vient de dire',
      text: "Tu récites. Pas le sens : les mots, les silences, les hésitations — jusqu'à l'inflexion sur « qu'emportes-tu ». La restitution dure longtemps et tu ne te trompes pas une fois. « Alors rien de ce que je dirai ne sera perdu, constate la voix. C'est une responsabilité. Tu le sauras bientôt. »",
    },
    nightUse: {
      label: 'Rouvrir le Rivage dans ta tête, et le parcourir une seconde fois',
      text: "Tu fermes les yeux et tu y retournes. Pas un souvenir : une salle où tu peux marcher. Tu retournes à la fresque, tu comptes les silhouettes que tu n'avais pas comptées, tu relis le mot gravé dans l'arche. Trois détails t'avaient échappé. Aucun Cauchemar, comprends-tu, ne te sera jamais donné une seule fois.",
    },
  },
  {
    id: 'name',
    name: 'Nom',
    descriptor: 'Les choses te disent comment elles s’appellent, et n’aiment pas beaucoup ça.',
    category: 'esprit',
    weight: 6,
    abilities: {
      Awakened: 'Appel — connaître le vrai nom d’une chose que tu as vue mourir',
      Ascended: 'Injonction — un ordre bref auquel ce que tu as nommé doit obéir une fois',
    },
    awakeningAnswer: {
      label: 'Demander à la voix son nom',
      text: "La question tombe dans le noir et y reste très longtemps. Puis la voix répond — et son nom entre en toi comme une aiguille, trop grand pour ta tête, déjà en train de s'effacer. Il ne t'en reste, au réveil, qu'une syllabe et un saignement de nez. « Tu n'étais pas prêt. Mais tu as osé demander. »",
    },
    nightUse: {
      label: 'Nommer à voix haute chaque objet de la chambre, et écouter lequel proteste',
      text: "Table. Lampe. Réveil. Fenêtre. Chaque mot se pose sans histoire — jusqu'au vieux miroir de l'entrée, qui, quand tu le nommes, refuse. Ce n'est pas un miroir. Tu ne sais pas encore ce que c'est, mais tu sais désormais qu'il y a des choses, dans le monde ordinaire, qui portent un faux nom.",
    },
  },
  {
    id: 'thread',
    name: 'Fil',
    descriptor: 'Tu vois ce qui relie les choses : les intentions, les trajets, les dettes.',
    category: 'esprit',
    weight: 8,
    abilities: {
      Awakened: 'Trame — voir les liens entre ce qui bouge, et deviner le prochain pas',
      Ascended: 'Tirer — infléchir un lien, dévier une trajectoire, retarder une rencontre',
    },
    awakeningAnswer: {
      label: 'Suivre le fil qui relie la voix à toi, et lui décrire son tracé',
      text: "Il y en a un. Épais, torsadé, ancien — il part de ton sternum, plonge sous le rivage, et rejoint quelque chose d'énorme. Tu le décris à voix haute, nœud par nœud. La voix te laisse finir. « Peu de gens regardent la laisse, dit-elle. Encore moins osent la commenter. »",
    },
    nightUse: {
      label: 'Regarder les fils de la rue depuis ta fenêtre, à trois heures du matin',
      text: "La ville devient un métier à tisser : le taxi et son client qui ne le sait pas encore, le chat et le pigeon, la fenêtre allumée du quatrième et celle du deuxième. Rien ne se passe au hasard, ou plutôt : le hasard, lui aussi, a des fils. Tu te promets de ne jamais parier contre quelqu'un qui voit ça.",
    },
  },
  {
    id: 'glass',
    name: 'Verre',
    descriptor: 'Ta peau, par instants, laisse passer la lumière — et ce n’est pas rassurant.',
    category: 'esprit',
    weight: 6,
    abilities: {
      Awakened: 'Transparence — devenir clair comme une vitre, un souffle durant',
      Ascended: 'Éclat — te briser volontairement, et couper tout ce qui est près',
    },
    awakeningAnswer: {
      label: 'Devenir transparent, et laisser la voix regarder à travers toi',
      text: "Tu ne réponds rien : tu t'effaces. Ta peau, tes côtes, tout devient clair, et le noir te traverse sans obstacle. La voix regarde ce qu'il y a derrière toi, puis en toi, puis se tait. « Aucun mensonge n'est possible dans cet état. C'est une réponse dangereuse, et une réponse totale. »",
    },
    nightUse: {
      label: 'Tenir ta main devant la lampe et la rendre translucide, doigt par doigt',
      text: "Le pouce d'abord, puis l'index. La lumière passe à travers ta chair, dessine tes propres os en ombre chinoise sur le mur. Ça ne fait pas mal — ça fait froid, et ça fait peur, parce qu'à mi-chemin tu sens très bien qu'un choc, là, maintenant, te briserait comme une vitre.",
    },
  },

  // ————————————————————————————— MATIÈRE ———————————————————————————————
  {
    id: 'ash',
    name: 'Cendre',
    descriptor: 'Une chaleur grise dans les paumes, comme un feu déjà éteint qui refuse de l’admettre.',
    category: 'matiere',
    weight: 10,
    abilities: {
      Awakened: 'Braise Dormante — tes mains ne craignent ni le feu ni le froid',
      Ascended: 'Souffle Gris — éteindre une flamme, une colère, une vie qui vacille',
    },
    awakeningAnswer: {
      label: 'Ouvrir la main : la cendre grise y dessine ta réponse',
      text: "De ta paume ouverte s'élève une cendre fine, tiède, qui dessine dans le noir la grève entière — galets, flaques, tour, arche — puis retombe en pluie douce. « Tout finit ainsi, dit la voix. Peu savent le dire aussi joliment. »",
    },
    nightUse: {
      label: 'Souffler la bougie, puis la faire renaître de sa propre cendre',
      text: "La flamme meurt sous ton souffle — et tu retiens la chaleur au creux de ta paume, comme on retient une note de musique. Puis tu la rends à la mèche carbonisée, qui reprend feu à l'envers, cendre d'abord, flamme ensuite. Éteindre n'est donc pas détruire : c'est mettre de côté.",
    },
  },
  {
    id: 'frost',
    name: 'Givre',
    descriptor: 'Le froid t’écoute. Il s’installe où tu poses les yeux, un peu avant que tu le décides.',
    category: 'matiere',
    weight: 9,
    abilities: {
      Awakened: 'Gel Court — figer une serrure, une plaie, une seconde de mouvement',
      Ascended: 'Hiver Bref — imposer à une salle entière le froid d’une nuit sans fin',
    },
    awakeningAnswer: {
      label: 'Laisser le givre écrire ta réponse sur la pierre de l’arche',
      text: "Les cristaux courent sur la pierre noire et s'organisent en une phrase courte, nette, que tu n'as pas choisie — ta réponse écrite par le froid, plus honnête que ce que tu aurais dit. Elle fond aussitôt lue. « Le givre ne sait pas mentir, dit la voix. Il ne sait pas non plus se taire. Souviens-t'en. »",
    },
    nightUse: {
      label: 'Geler l’eau de ton verre, puis la dégeler, sans casser le verre',
      text: "Geler est facile — le verre éclate à la troisième tentative. Le difficile, c'est la lenteur : refroidir juste assez, laisser la place à la glace, revenir en arrière au bon moment. À l'aube, tu tiens un cylindre de glace parfait dans un verre intact, et tu comprends que ton Aspect est une question de patience, pas de puissance.",
    },
  },
  {
    id: 'chain',
    name: 'Chaîne',
    descriptor: 'Un poids familier aux poignets, absent quand tu regardes — et présent quand tu en as besoin.',
    category: 'matiere',
    weight: 7,
    abilities: {
      Awakened: 'Maillon — matérialiser une longueur de chaîne froide, docile',
      Ascended: 'Entrave — lier une créature à un lieu tant que tu tiens debout',
    },
    awakeningAnswer: {
      label: 'Faire tomber une chaîne dans le noir, et écouter le bruit qu’elle fait',
      text: "Elle se déroule de ton poignet, cliquette, s'immobilise. Dans ce silence, le son est énorme et parfaitement clair. La voix le laisse mourir avant de parler. « Une chaîne peut lier deux choses ou en retenir une. Tu choisiras. Personne ne choisit toujours bien. »",
    },
    nightUse: {
      label: 'Faire naître une chaîne et essayer de t’attacher toi-même au radiateur',
      text: "Tu la matérialises, tu boucles ton propre poignet, tu tires — et tu comprends l'essentiel en dix secondes : la chaîne ne se dissout pas parce que tu le veux, elle se dissout quand tu cesses d'y croire. Trois quarts d'heure plus tard, tu es libre, en sueur, et beaucoup plus prudent.",
    },
  },
  {
    id: 'threshold',
    name: 'Seuil',
    descriptor: 'Les portes te reconnaissent. Certaines s’ouvrent trop volontiers.',
    category: 'destin',
    weight: 6,
    abilities: {
      Awakened: 'Passe — franchir une porte close comme si elle t’avait été ouverte',
      Ascended: 'Interdit — sceller un seuil que rien ne franchira sans ton nom',
    },
    awakeningAnswer: {
      label: 'Demander à l’arche, poliment, si tu peux ressortir plus tard',
      text: "Tu poses la question à la pierre, pas à la voix. Et la pierre — c'est le plus étrange — répond : une chaleur brève sous ta paume, comme une poignée de main. La voix observe l'échange avec un intérêt marqué. « Tu viens de te faire un allié plus vieux que ma propre mémoire. Sois-en digne. »",
    },
    nightUse: {
      label: 'Traverser la porte fermée de ta salle de bain, sans l’ouvrir',
      text: "Tu poses le front contre le bois, tu demandes — et tu passes, sans sensation particulière, sinon celle d'avoir été autorisé. De l'autre côté, tu te rends compte que tu as laissé la poignée verrouillée derrière toi. Une porte fermée ne sera plus jamais un argument. Ni pour toi, ni contre toi.",
    },
  },

  // —————————————————————————————— DESTIN ———————————————————————————————
  {
    id: 'sight',
    name: 'Regard',
    descriptor: 'Tu vois par instants ce qui n’est pas encore arrivé, et jamais ce qui te concerne.',
    category: 'destin',
    weight: 8,
    abilities: {
      Awakened: 'Aperçu — un éclair de ce qui va se produire dans quelques secondes',
      Ascended: 'Augure — la forme générale d’un désastre, sans son heure ni son lieu',
      Transcendent: 'Fil des Jours — voir où un chemin mène, et ce qu’il coûte',
    },
    awakeningAnswer: {
      label: 'Répondre par ce que tu vois de la voix, plus tard',
      text: "L'aperçu te tombe dessus sans prévenir : la voix, un jour, se taira. Tu le dis. Le noir se contracte autour de toi, et pendant un instant tu crois avoir commis une faute irréparable. Puis : « Oui, dit-elle simplement. Merci de ne pas avoir menti là-dessus. »",
    },
    nightUse: {
      label: 'Fixer la porte et attendre de voir qui va frapper avant qu’on frappe',
      text: "Tu attends une heure, deux, en fixant le bois. À trois heures dix, l'image te traverse : un poing, une manche grise, deux coups secs. Onze secondes plus tard, on frappe. Deux coups. Tu n'ouvres pas. Ce n'est pas beaucoup, onze secondes — mais dans un Cauchemar, onze secondes, c'est une vie entière.",
    },
  },
];

export const ASPECT_BY_ID = new Map(ASPECTS.map((a) => [a.id, a]));
