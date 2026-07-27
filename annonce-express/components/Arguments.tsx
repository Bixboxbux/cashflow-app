const ARGUMENTS = [
  {
    emoji: "⚡",
    titre: "30 secondes au lieu de 10 minutes",
    texte:
      "Fini la page blanche devant le champ description. Tu prends la photo, l'annonce s'écrit toute seule.",
  },
  {
    emoji: "💶",
    titre: "Un prix réaliste, pas au hasard",
    texte:
      "Une fourchette de prix cohérente avec l'état et la marque de ton objet, pour vendre vite sans brader.",
  },
  {
    emoji: "📋",
    titre: "Copier-coller, c'est tout",
    texte:
      "Chaque champ a son bouton Copier. Titre, description, mots-clés : tout est prêt pour Vinted ou Leboncoin.",
  },
];

export default function Arguments() {
  return (
    <section className="flex flex-col gap-4">
      {ARGUMENTS.map((arg) => (
        <div
          key={arg.titre}
          className="rounded-2xl border border-stone-200 bg-white p-5"
        >
          <p className="text-2xl">{arg.emoji}</p>
          <h2 className="mt-2 font-semibold">{arg.titre}</h2>
          <p className="mt-1 text-sm leading-relaxed text-stone-600">
            {arg.texte}
          </p>
        </div>
      ))}
    </section>
  );
}
