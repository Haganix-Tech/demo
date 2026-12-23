import { createFileRoute, notFound } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { getCatalogByCategory } from "@/lib/catalog.functions";
import { CatalogBrowser } from "@/components/CatalogBrowser";

const categoryQueryOptions = (categorySlug: string) =>
  queryOptions({
    queryKey: ["category", categorySlug],
    queryFn: () => getCatalogByCategory({ data: { categorySlug } }),
    staleTime: 60_000,
  });

export const Route = createFileRoute("/c/$category")({
  loader: async ({ params, context }) => {
    const data = await context.queryClient.ensureQueryData(categoryQueryOptions(params.category));
    if (!data.category) throw notFound();
    return data;
  },
  head: ({ loaderData }) => {
    const title = loaderData?.category
      ? `${loaderData.category.name} – GAJANANA`
      : "Category – GAJANANA";
    const desc =
      loaderData?.category?.description ??
      "Explore genuine branded products stocked by Gajanana Group.";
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
      <h1 className="text-2xl font-bold text-primary">Unable to load category</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {error instanceof Error ? error.message : String(error)}
      </p>
    </div>
  ),
  notFoundComponent: () => (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <h1 className="text-2xl font-bold text-primary">Category not found</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        This category does not exist or is no longer active.
      </p>
    </div>
  ),
  component: CategoryPage,
});

function CategoryPage() {
  const { category } = Route.useParams();
  const { data } = useSuspenseQuery(categoryQueryOptions(category));
  if (!data.category) return null;

  return (
    <CatalogBrowser
      title={data.category.name}
      subtitle={data.category.description}
      products={data.products}
    />
  );
}
