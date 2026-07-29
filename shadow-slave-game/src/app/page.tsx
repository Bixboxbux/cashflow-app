import Link from "next/link";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-5 py-12">
      <div className="w-full max-w-md flex flex-col items-center text-center gap-8">
        <header className="flex flex-col gap-3">
          <p className="text-sm uppercase tracking-[0.3em] text-muted">
            Titre de travail
          </p>
          <h1 className="text-4xl font-semibold leading-tight text-foreground">
            Shadow Slave
            <span className="block text-2xl font-normal text-accent mt-2">
              Nightmare Awakening
            </span>
          </h1>
        </header>

        <p className="prose-scene text-muted">
          Le monde a cessé de dormir tranquille. Bientôt, le Cauchemar viendra
          te chercher — et tu devras t&apos;éveiller, ou disparaître.
        </p>

        <Link
          href="/play"
          className="w-full min-h-[44px] rounded-lg bg-accent-deep px-6 py-4 text-lg font-medium text-foreground transition-colors hover:bg-accent-deep/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
        >
          Entrer dans le Cauchemar
        </Link>

        <footer className="mt-8 text-xs leading-relaxed text-muted/80">
          <p>
            Jeu de fan non officiel, gratuit et non commercial, sans lien avec
            l&apos;auteur ou l&apos;éditeur.
          </p>
          <p className="mt-1">
            Shadow Slave © Guiltythree. Aucune affiliation.
          </p>
        </footer>
      </div>
    </main>
  );
}
