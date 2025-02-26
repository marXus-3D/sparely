import { Suspense } from "react"
import SearchResults from "./search-results"
import { SearchSkeleton } from "./loading"

export default function SearchPage({
  searchParams,
}: {
  searchParams: {
    q: string
    sort?: string
    price?: string
    brand?: string
    category?: string
    rating?: string
    page?: string
  }
}) {
  return (
    <div className="py-8 w-full flex flex-col items-center justify-center">
      <Suspense fallback={<SearchSkeleton />}>
        <SearchResults searchParams={searchParams} />
      </Suspense>
    </div>
  )
}

