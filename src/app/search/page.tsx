import type { Metadata } from "next";
import { searchIndex } from "@/services/catalog";
import { SearchClient } from "@/components/SearchClient";

export const metadata: Metadata = { title: "Search" };

export default async function SearchPage() {
  const index = await searchIndex();
  return (
    <div className="wrap pt-14">
      <p className="kicker !text-accent-hi mb-3">Search</p>
      <SearchClient index={index} />
    </div>
  );
}
