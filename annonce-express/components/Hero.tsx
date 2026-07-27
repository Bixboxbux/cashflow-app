import Link from "next/link";

export default function Hero() {
  return (
    <section className="flex flex-col gap-5 pt-4 text-center">
      <p className="mx-auto w-fit rounded-full bg-orange-100 px-3 py-1 text-xs font-medium text-brand-dark">
        Pour Vinted &amp; Leboncoin
      </p>
      <h1 className="text-4xl font-bold leading-tight tracking-tight">
        Une photo.
        <br />
        Une annonce prête.
      </h1>
      <p className="text-base leading-relaxed text-stone-600">
        Photographie l&apos;objet que tu veux revendre. Annonce Express écrit
        pour toi le titre, la description, le prix et la catégorie. Tu n&apos;as
        plus qu&apos;à copier-coller.
      </p>
      <Link
        href="/generer"
        className="rounded-xl bg-brand px-6 py-4 text-lg font-semibold text-white shadow-lg shadow-orange-200 active:bg-brand-dark"
      >
        Essayer gratuitement
      </Link>
      <p className="text-xs text-stone-400">
        3 annonces offertes · aucune carte demandée
      </p>
    </section>
  );
}
