import { Suspense } from "react"

export default function SearchPage({
  searchParams,
}: {
  searchParams: { q: string }
}) {
  const query = searchParams.q

  return (
    <div className="container py-8">
      <h1 className="text-2xl font-bold mb-4">Search Results for: {query}</h1>
      <Suspense fallback={<div>Loading...</div>}>{/* Add your search results component here */}</Suspense>
    </div>
  )
}

