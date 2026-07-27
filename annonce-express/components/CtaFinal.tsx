import Link from "next/link";

export default function CtaFinal() {
  return (
    <section className="flex flex-col gap-3 rounded-2xl bg-stone-900 p-6 text-center text-white">
      <h2 className="text-xl font-bold">Ton placard vaut de l&apos;argent</h2>
      <p className="text-sm leading-relaxed text-stone-300">
        Commence avec 3 annonces gratuites. Ensuite, 20 annonces pour 4,99 €
        ou 60 pour 9,99 €. Pas d&apos;abonnement.
      </p>
      <Link
        href="/generer"
        className="mt-2 rounded-xl bg-brand px-6 py-4 font-semibold active:bg-brand-dark"
      >
        Générer ma première annonce
      </Link>
    </section>
  );
}
