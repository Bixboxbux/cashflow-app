import Link from "next/link";

export default function Play() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-5 py-12">
      <div className="w-full max-w-md flex flex-col items-center text-center gap-6">
        <h2 className="text-2xl font-semibold text-foreground">
          Le Premier Cauchemar approche…
        </h2>
        <p className="prose-scene text-muted">
          Le moteur de jeu arrive en Phase 1 : scènes, choix et conséquences.
          Pour l&apos;instant, le Rivage Oublié attend dans le noir.
        </p>
        <Link
          href="/"
          className="min-h-[44px] rounded-lg border border-accent-deep px-6 py-3 text-accent transition-colors hover:bg-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
        >
          Retour à l&apos;accueil
        </Link>
      </div>
    </main>
  );
}
