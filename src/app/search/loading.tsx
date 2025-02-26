import { Skeleton } from "@/components/ui/skeleton";

export function SearchSkeleton() {
  return (
    <div>
      <div className="mb-8">
        <Skeleton className="h-8 w-[300px] mb-2" />
        <Skeleton className="h-4 w-[200px]" />
      </div>
      <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
        <div className="hidden lg:block space-y-6">
          <div>
            <Skeleton className="h-4 w-[100px] mb-4" />
            <Skeleton className="h-8 w-full" />
          </div>
          <div>
            <Skeleton className="h-4 w-[100px] mb-4" />
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-6 w-full" />
              ))}
            </div>
          </div>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="space-y-4">
              <Skeleton className="aspect-square w-full" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default SearchSkeleton;

