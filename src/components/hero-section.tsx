import { siteConfig } from "@/lib/site-config";

export function HeroSection() {
  return (
    <section className="hero-gradient -mx-4 mb-10 rounded-[var(--radius)] px-4 py-10 text-center sm:py-14">
      <h1 className="font-heading text-4xl font-bold tracking-tight sm:text-5xl">
        {siteConfig.name}
      </h1>
      <p className="mx-auto mt-3 max-w-xl text-base text-muted-foreground sm:text-lg">
        {siteConfig.tagline}
      </p>
    </section>
  );
}
