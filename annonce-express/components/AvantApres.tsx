export default function AvantApres() {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-center text-2xl font-bold">Avant / après</h2>

      <div className="rounded-2xl border border-stone-200 bg-white p-5">
        <p className="text-xs font-medium uppercase tracking-wide text-stone-400">
          Ce que tu écris d&apos;habitude
        </p>
        <p className="mt-2 rounded-lg bg-stone-100 p-3 text-sm text-stone-500">
          « vends pull bon état »
        </p>
      </div>

      <div className="rounded-2xl border-2 border-brand bg-white p-5">
        <p className="text-xs font-medium uppercase tracking-wide text-brand-dark">
          Ce qu&apos;Annonce Express génère
        </p>
        <div className="mt-2 flex flex-col gap-3 text-sm">
          <p className="font-semibold">
            Pull en laine Sézane col roulé beige — Taille M — Très bon état
          </p>
          <p className="leading-relaxed text-stone-600">
            Pull col roulé Sézane en laine mélangée, coloris beige. Porté
            quelques fois seulement, aucune trace d&apos;usure ni bouloche. La
            coupe est légèrement oversize, parfaite avec un jean. Envoi rapide
            et soigné.
          </p>
          <p>
            <span className="font-semibold">Prix conseillé :</span> 35 – 45 €
          </p>
          <p className="text-stone-500">
            #sézane #pull #laine #colroulé #beige
          </p>
        </div>
      </div>
    </section>
  );
}
