import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Megaphone, Expand } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import type { BannerDTO } from "@/lib/catalog.functions";
import { getDailyAdvertisementIndex } from "@/lib/advertisement-rotation";
import watches from "@/assets/gajanana-watches-poster.png.asset.json";
import kitchen from "@/assets/gajanana-kitchen-poster.png.asset.json";
import travel from "@/assets/gajanana-travel-poster.png.asset.json";
import film from "@/assets/gajanana-watch-film.mp4.asset.json";

type Advertisement = {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  video?: string;
  href: string;
  sample: boolean;
  poster: boolean;
};
const samples: Advertisement[] = [
  {
    id: "watch-film",
    title: "GAJANANA Watches",
    subtitle: "Company film",
    image: watches.url,
    video: film.url,
    href: "/c/watches",
    sample: true,
    poster: false,
  },
  {
    id: "watches",
    title: "Watches You Can Trust",
    subtitle: "GAJANANA · Watches",
    image: watches.url,
    href: "/c/watches",
    sample: true,
    poster: true,
  },
  {
    id: "kitchen",
    title: "Home & Kitchen",
    subtitle: "GAJANANA · Kitchen essentials",
    image: kitchen.url,
    href: "/c/home-kitchen",
    sample: true,
    poster: true,
  },
  {
    id: "travel",
    title: "Bags & Travel",
    subtitle: "GAJANANA · Travel essentials",
    image: travel.url,
    href: "/c/bags-travel",
    sample: true,
    poster: true,
  },
];

export function CompanyAdvertisements({ banners }: { banners: BannerDTO[] }) {
  const items: Advertisement[] = [
    ...samples,
    ...banners.map((banner) => ({
      id: banner.id,
      title: banner.title,
      subtitle: banner.subtitle,
      image: banner.image_url,
      href: banner.cta_href,
      sample: banner.placement === "promo",
      poster: false,
    })),
  ];
  const [index, setIndex] = useState(0);
  const [previewOpen, setPreviewOpen] = useState(false);
  const count = items.length;
  useEffect(() => {
    let lastDailyIndex = getDailyAdvertisementIndex(new Date(), count);
    setIndex(lastDailyIndex);
    const timer = window.setInterval(() => {
      const next = getDailyAdvertisementIndex(new Date(), count);
      if (next !== lastDailyIndex) {
        lastDailyIndex = next;
        setPreviewOpen(false);
        setIndex(next);
      }
    }, 15_000);
    return () => window.clearInterval(timer);
  }, [count]);
  const item = items[index] ?? items[0];
  if (!item) return null;
  const category = item.href.startsWith("/c/") ? item.href.slice(3) : null;
  const brand = item.href.startsWith("/brand/") ? item.href.slice(7) : null;

  return (
    <section
      aria-label="Company Advertisements"
      className="border-y border-border bg-surface-subtle py-8 sm:py-10"
    >
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase text-muted-foreground">
              <Megaphone className="h-4 w-4 text-primary" /> Company spotlight
            </p>
            <h2 className="text-xl font-bold text-primary sm:text-3xl">Company Advertisements</h2>
          </div>
          <div className="flex shrink-0 gap-2">
            <Button
              variant="outline"
              size="icon"
              aria-label="Previous advertisement"
              title="Previous advertisement"
              onClick={() => setIndex((current) => (current - 1 + count) % count)}
            >
              <ArrowLeft />
            </Button>
            <Button
              variant="outline"
              size="icon"
              aria-label="Next advertisement"
              title="Next advertisement"
              onClick={() => setIndex((current) => (current + 1) % count)}
            >
              <ArrowRight />
            </Button>
          </div>
        </div>
        <div
          className="mt-5 overflow-hidden rounded-lg border border-border bg-card"
          aria-roledescription="carousel"
        >
          <div
            className={`relative flex items-center justify-center bg-navy-deep ${
              item.poster
                ? "h-[clamp(280px,58svh,420px)] sm:h-[clamp(360px,58svh,520px)]"
                : "aspect-video"
            }`}
          >
            {item.video ? (
              <video
                key={item.id}
                src={item.video}
                poster={item.image}
                controls
                muted
                playsInline
                preload="metadata"
                aria-label={item.title}
                className="h-full w-full object-contain"
              />
            ) : (
              <img
                src={item.image}
                alt={item.title}
                loading="lazy"
                className={`h-full w-full ${item.poster ? "object-contain" : "object-cover"}`}
              />
            )}
            <span className="absolute left-3 top-3 rounded bg-card px-2 py-1 text-xs font-medium text-muted-foreground">
              {item.sample ? "Sample advertisement" : "Advertisement"}
            </span>
            {!item.video && (
              <Button
                variant="secondary"
                size="icon"
                className="absolute right-3 top-3"
                aria-label="View full poster"
                title="View full poster"
                onClick={() => setPreviewOpen(true)}
              >
                <Expand />
              </Button>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-6">
            <div className="min-w-0" aria-live="polite" aria-atomic="true">
              <h3 className="text-xl font-bold text-primary sm:text-2xl">{item.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{item.subtitle}</p>
            </div>
            {category ? (
              <Button asChild>
                <Link to="/c/$category" params={{ category }}>
                  Shop now
                  <ArrowRight />
                </Link>
              </Button>
            ) : brand ? (
              <Button asChild>
                <Link to="/brand/$brand" params={{ brand }}>
                  Explore brand
                  <ArrowRight />
                </Link>
              </Button>
            ) : (
              <Button asChild>
                <Link to="/categories">
                  Explore collections
                  <ArrowRight />
                </Link>
              </Button>
            )}
          </div>
        </div>
        <p className="mt-3 text-center text-xs text-muted-foreground">
          {index + 1} / {count}
        </p>
        <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
          <DialogContent className="max-w-3xl">
            <DialogTitle>{item.title}</DialogTitle>
            <DialogDescription>{item.subtitle}</DialogDescription>
            <img
              src={item.image}
              alt={item.title}
              className="max-h-[70dvh] w-full object-contain"
            />
          </DialogContent>
        </Dialog>
      </div>
    </section>
  );
}
