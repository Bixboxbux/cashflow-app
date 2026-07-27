import Hero from "@/components/Hero";
import Arguments from "@/components/Arguments";
import AvantApres from "@/components/AvantApres";
import CtaFinal from "@/components/CtaFinal";

export default function Home() {
  return (
    <main className="mx-auto flex max-w-md flex-col gap-12 px-5 py-10">
      <Hero />
      <Arguments />
      <AvantApres />
      <CtaFinal />
      <footer className="pb-6 text-center text-xs text-stone-400">
        Annonce Express — 3 générations offertes, sans carte bancaire.
      </footer>
    </main>
  );
}
