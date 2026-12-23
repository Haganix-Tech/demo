import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldX } from "lucide-react";

export const Route = createFileRoute("/unauthorized")({
  head: () => ({
    meta: [
      { title: "Access Denied – GAJANANA" },
      {
        name: "description",
        content: "This GAJANANA administration area requires an approved admin role.",
      },
      { property: "og:title", content: "Access Denied – GAJANANA" },
      {
        property: "og:description",
        content: "Administrator permission is required for this page.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: UnauthorizedPage,
});

function UnauthorizedPage() {
  return (
    <section className="mx-auto max-w-xl px-4 py-16 text-center">
      <ShieldX className="mx-auto h-10 w-10 text-destructive" />
      <h1 className="mt-4 text-3xl font-bold text-primary">Admin access required</h1>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        Your customer account is signed in, but it does not have administrator permission.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          to="/account"
          className="rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
        >
          Go to My Account
        </Link>
        <Link
          to="/"
          className="rounded-md border border-border px-5 py-2.5 text-sm font-semibold text-primary"
        >
          Return Home
        </Link>
      </div>
    </section>
  );
}
