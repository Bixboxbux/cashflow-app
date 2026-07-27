import Link from "next/link";

// Page provisoire : l'upload + la génération arrivent à l'étape 2.
export default function Generer() {
  return (
    <main className="mx-auto flex max-w-md flex-col items-center gap-4 px-5 py-20 text-center">
      <p className="text-4xl">🚧</p>
      <h1 className="text-2xl font-bold">Bientôt disponible</h1>
      <p className="text-stone-600">
        La génération d&apos;annonces arrive à la prochaine étape.
      </p>
      <Link href="/" className="font-medium text-brand-dark underline">
        Retour à l&apos;accueil
      </Link>
    </main>
  );
}
