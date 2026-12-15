import { getLocale, getTranslations } from "next-intl/server";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { ThemeToggle } from "@/components/theme-toggle";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { getReelPhotoUrls } from "@/lib/photos";
import { cn } from "@/lib/utils";

function reelFrames(urls: string[], shift: number, count = 8) {
  if (urls.length === 0) return [];
  const offset = shift % urls.length;
  const rotated = urls.slice(offset).concat(urls.slice(0, offset));
  const frames: string[] = [];
  while (frames.length < count) frames.push(...rotated);
  return frames.slice(0, count);
}

export async function LandingPage() {
  const t = await getTranslations("landing");
  const locale = await getLocale();
  const photos = await getReelPhotoUrls(18);
  const rows = [0, 1, 2].map((row) => {
    const slice = photos.filter((_, index) => index % 3 === row);
    return reelFrames(slice.length > 0 ? slice : photos, row * 2);
  });

  return (
    <section className="fixed inset-0 overflow-hidden bg-black">
      {rows.some((row) => row.length > 0) && (
        <div className="film-stage" aria-hidden="true">
          {rows.map((frames, row) => (
            <div className="film-row" key={row}>
              <div className={cn("film-track", row === 1 && "film-track-rtl")}>
                {[0, 1].map((copy) => (
                  <div className="film-strip" key={copy}>
                    <div className="film-edge" />
                    <div className="film-frames">
                      {frames.map((src, index) => (
                        <div className="film-frame" key={index}>
                          <div className="film-window">
                            <img src={src} alt="" width={400} height={300} decoding="async" />
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="film-edge" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
      <div className="absolute inset-0 bg-black/25" />
      <div className="absolute top-4 right-4 z-20 flex items-center gap-1 rounded-[var(--radius)] bg-background/90 px-1">
        <LocaleSwitcher />
        <ThemeToggle />
      </div>
      <div className="relative z-10 flex h-full flex-col items-center justify-center px-4">
        <h1 className="w-full max-w-xl">
          <img
            src="/brand/draftminis-logo.png"
            alt="DraftMinis"
            width={1024}
            height={512}
            fetchPriority="high"
            decoding="async"
            className="mx-auto h-auto max-h-[38vh] w-auto max-w-full"
          />
        </h1>
        <div className="mt-6 flex w-full max-w-xs flex-col items-stretch gap-3 sm:w-auto sm:max-w-none sm:flex-row sm:items-center sm:justify-center">
          <Link
            href="/collection"
            className={cn(buttonVariants({ variant: "primary", size: "lg" }), "min-h-12")}
          >
            {t("ctaCollection")}
          </Link>
          {locale === "pt" && (
            <Link
              href="/afiliados"
              className={cn(
                buttonVariants({ variant: "secondary", size: "lg" }),
                "min-h-12 bg-white text-black hover:bg-white/90",
              )}
            >
              {t("ctaAffiliates")}
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
