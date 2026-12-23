import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { getHomeData } from "@/lib/catalog.functions";

const directoryQueryOptions = queryOptions({
  queryKey: ["home-data"],
  queryFn: () => getHomeData(),
  staleTime: 60_000,
});

export const Route = createFileRoute("/categories")({
  loader: ({ context }) => context.queryClient.ensureQueryData(directoryQueryOptions),
  head: () => ({
    meta: [
      { title: "Categories & Brands – GAJANANA" },
      {
        name: "description",
        content: "Browse all shopping categories and trusted brands at GAJANANA.",
      },
      { property: "og:title", content: "Categories & Brands – GAJANANA" },
      {
        property: "og:description",
        content: "Watches, sunglasses, Prestige kitchenware, and Wildcraft travel gear.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  errorComponent: ({ error }) => (
    <div className="p-10 text-center" role="alert">
      {error instanceof Error ? error.message : String(error)}
    </div>
  ),
  notFoundComponent: () => <div className="p-10 text-center">Not found.</div>,
  component: CategoriesDirectoryPage,
});

function CategoriesDirectoryPage() {
  const { data } = useSuspenseQuery(directoryQueryOptions);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-3xl font-bold text-primary sm:text-4xl">Shop by Category</h1>
      <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {data.categories.map((cat) => (
          <Link
            key={cat.id}
            to="/c/$category"
            params={{ category: cat.slug }}
            className="overflow-hidden rounded-lg border border-border bg-card hover:shadow-md"
          >
            <div className="aspect-[4/3] bg-surface-subtle">
              <img
                src={cat.image_url}
                alt={cat.name}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="p-3">
              <p className="font-display text-lg font-bold text-primary">{cat.name}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">{cat.description}</p>
            </div>
          </Link>
        ))}
      </div>

      <h2 className="mt-10 text-2xl font-bold text-primary sm:text-3xl">Our Trusted Brands</h2>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {data.brands.map((brand) => (
          <Link
            key={brand.id}
            to="/brand/$brand"
            params={{ brand: brand.slug }}
            className="rounded-lg border border-border bg-card p-4 transition-colors hover:border-gold hover:bg-accent"
          >
            <p className="font-display text-xl font-bold text-primary">{brand.name}</p>
            <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{brand.description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
