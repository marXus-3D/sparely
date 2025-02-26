"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import SearchResults from "./search-results";
import { SearchSkeleton } from "./loading";

export default function SearchPage() {
  const searchParams = useSearchParams();

  const params = {
    q: searchParams.get("q") || "",
    sort: searchParams.get("sort") || undefined,
    price: searchParams.get("price") || undefined,
    brand: searchParams.get("brand") || undefined,
    category: searchParams.get("category") || undefined,
    rating: searchParams.get("rating") || undefined,
    page: searchParams.get("page") || undefined,
  };

  return (
    <div className="py-8 w-full flex flex-col items-center justify-center">
      <Suspense fallback={<SearchSkeleton />}>
        <SearchResults searchParams={params} />
      </Suspense>
    </div>
  );
}

