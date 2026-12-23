import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { searchCatalog } from "@/lib/catalog.functions";
import { CatalogBrowser } from "@/components/CatalogBrowser";

const searchQueryOptions = (q?: string) =>
  queryOptions({
    queryKey: ["search", q ?? ""],
    queryFn: () => searchCatalog({ data: q ? { q } : {} }),
    staleTime: 30_000,
  });

export const Route = createFileRoute("/search")({
  validateSearch: (search: Record<string, unknown>): { q?: string } => {
    const raw = search["q"];
    return typeof raw === "string" && raw.trim() ? { q: raw.trim() } : {};
  },
  loaderDeps: ({ search }) => ({ q: search.q }),
  loader: ({ deps, context }) => context.queryClient.ensureQueryData(searchQueryOptions(deps.q)),
  head: () => ({
    meta: [
      { title: "Search – GAJANANA" },
      {
        name: "description",
        content: "Search watches, sunglasses, Prestige cookware, and Wildcraft bags at GAJANANA.",
      },
      { property: "og:title", content: "Search – GAJANANA" },
      {
        property: "og:description",
        content: "Find genuine branded products stocked by Gajanana Group.",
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
  notFoundComponent: () => <div className="p-10 text-center">No results found.</div>,
  component: SearchPage,
});

function SearchPage() {
  const { q } = Route.useSearch();
  const { data } = useSuspenseQuery(searchQueryOptions(q));

  return (
    <CatalogBrowser
      title={q ? `Results for “${q}”` : "All Products"}
      subtitle={
        q
          ? `${data.products.length} matching item(s) in our catalogue`
          : "Browse the complete GAJANANA catalogue"
      }
      products={data.products}
    />
  );
}
