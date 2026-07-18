import type { Metadata } from "next";
import { SearchResults } from "./SearchResults";

export const metadata: Metadata = {
  title: "Axtarış",
};

type Props = { searchParams: Promise<{ q?: string }> };

export default async function AxtarisPage({ searchParams }: Props) {
  const { q = "" } = await searchParams;
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-3xl font-bold mb-6">Axtarış</h1>
      <SearchResults initialQuery={q} />
    </div>
  );
}
