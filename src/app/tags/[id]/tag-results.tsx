"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star } from "lucide-react";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import Link from "next/link";

interface Part {
  _id: string;
  title: string;
  condition: string;
  images: string[];
  category: string;
  price: number;
  description: string;
  make: string;
  model: string;
  year: number;
  location: string;
  phone: string;
  specifications: { name: string; value: string }[];
  features: string[];
  postedBy: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
  compatibility: { make: string; models: string[] }[];
}

export default function TagResults({
  parts,
  page,
}: {
  parts: Part[];
  page: number;
}) {
  const router = useRouter();

  const ITEMS_PER_PAGE = 9;
  const currentPage = Number(page) || 1;
  const totalPages = Math.ceil(parts.length / ITEMS_PER_PAGE);
  const paginatedProducts = parts.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  return (
    <div className="container">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold mb-2">
            Results for &quot;{parts.length > 0 && parts[0].category}&quot;
          </h1>
          <p className="text-muted-foreground">
            Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1}-
            {Math.min(currentPage * ITEMS_PER_PAGE, parts.length)} of{" "}
            {parts.length} results
          </p>
        </div>
      </div>
      <div className="">
        <div>
          {parts.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {paginatedProducts.map((product) => (
                <Card key={product.title} className="group overflow-hidden">
                  <CardContent className="p-0">
                  <Link href={`/parts/${product._id}`}>
                    <div className="aspect-square relative">
                      <Image
                        src={product.images[0] || "/placeholder.svg"}
                        alt={product.title}
                        fill
                        className="object-cover transition-transform group-hover:scale-105"
                        unoptimized={product.images[0]?.includes("placehold")}
                      />
                      {/* {product.badge && <Badge className="absolute right-2 top-2">{product.badge}</Badge>} */}
                    </div>
                    <div className="p-4">
                      <div className="mb-2 flex items-center gap-2">
                        <Badge variant="outline">{product.make}</Badge>
                        <Badge variant="outline">{product.category}</Badge>
                      </div>
                      <h3 className="font-semibold">{product.title}</h3>
                      <p className="text-sm text-muted-foreground mb-3">
                        {product.description}
                      </p>
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="font-semibold">
                            ${product.price}
                          </span>
                          <div className="flex items-center gap-1 text-sm text-muted-foreground">
                            <Star className="h-4 w-4 fill-primary text-primary" />
                            {/* {product.rating} */}5
                          </div>
                        </div>
                        <Button size="sm" onClick={() => window.open(`tel:${product.phone}`)}>Call Seller</Button>
                      </div>
                    </div>
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <h2 className="text-xl font-semibold mb-2">No results found</h2>
              <p className="text-muted-foreground mb-4">
                Try adjusting your search or filters to find what you&apos;re
                looking for.
              </p>
              <Button onClick={() => router.push("/search")}>
                Clear Filters
              </Button>
            </div>
          )}
          {parts.length > 0 && (
            <div className="mt-8 flex justify-center">
              <Pagination>
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious
                      href={`/search?${new URLSearchParams({
                        page: String(currentPage - 1),
                      }).toString()}`}
                      isActive={currentPage > 1}
                    />
                  </PaginationItem>
                  {[...Array(totalPages)].map((_, i) => (
                    <PaginationItem key={i + 1}>
                      <PaginationLink
                        href={`/search?${new URLSearchParams({
                          page: String(i + 1),
                        }).toString()}`}
                        isActive={currentPage === i + 1}
                      >
                        {i + 1}
                      </PaginationLink>
                    </PaginationItem>
                  ))}
                  <PaginationItem>
                    <PaginationNext
                      href={`/search?${new URLSearchParams({
                        page: String(currentPage + 1),
                      }).toString()}`}
                      isActive={currentPage < totalPages}
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
