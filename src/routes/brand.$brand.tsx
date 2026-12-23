import { createFileRoute, notFound } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { getCatalogByBrand } from "@/lib/catalog.functions";
import { CatalogBrowser } from "@/components/CatalogBrowser";

const brandQueryOptions = (brandSlug: string) =>
  queryOptions({
    queryKey: ["brand", brandSlug],
    queryFn: () => getCatalogByBrand({ data: { brandSlug } }),
    staleTime: 60_000,
  });

export const Route = createFileRoute("/brand/$brand")({
  loader: async ({ params, context }) => {
    const data = await context.queryClient.ensureQueryData(brandQueryOptions(params.brand));
    if (!data.brand) throw notFound();
    return data;
  },
  head: ({ loaderData }) => {
    const title = loaderData?.brand ? `${loaderData.brand.name} – GAJANANA` : "Brand – GAJANANA";
    const desc = loaderData?.brand?.description ?? "Shop authentic brand collections at GAJANANA.";
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  errorComponent: ({ error }) => (
    <div className="mx-auto max-w-xl px-4 py-16 text-center" role="alert">
      <h1 className="text-2xl font-bold text-primary">Unable to load brand</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {error instanceof Error ? error.message : String(error)}
      </p>
    </div>
  ),
  notFoundComponent: () => (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <h1 className="text-2xl font-bold text-primary">Brand not found</h1>
      <p className="mt-2 text-sm text-muted-foreground">This brand page is unavailable.</p>
    </div>
  ),
  component: BrandPage,
});

function BrandPage() {
  const { brand } = Route.useParams();
  const { data } = useSuspenseQuery(brandQueryOptions(brand));
  if (!data.brand) return null;

  return (
    <CatalogBrowser
      title={data.brand.name}
      subtitle={data.brand.description}
      products={data.products}
      hideBrandFilter
    />
  );
}
