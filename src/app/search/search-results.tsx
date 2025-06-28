"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import Link from "next/link";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { SlidersHorizontal, Star } from "lucide-react";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { auth } from "@/firebase-config";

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

export default function SearchResults({
  searchParams,
}: {
  searchParams: {
    q: string;
    sort?: string;
    price?: string;
    brand?: string;
    category?: string;
    rating?: string;
    page?: string;
  };
}) {
  const router = useRouter();
  const [priceRange, setPriceRange] = React.useState([0, 10000]);
  const [selectedBrands, setSelectedBrands] = React.useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = React.useState<string[]>(
    []
  );
  const [selectedRating, setSelectedRating] = React.useState<string>("");
  const [products, setProducts] = React.useState<Part[]>([]);

  React.useEffect(() => {
    // Set initial price range
    if (searchParams.price) {
      const [min, max] = searchParams.price.split("-").map(Number);
      setPriceRange([min, max]);
    }

    // Set initial brands
    if (searchParams.brand) {
      const brands = Array.isArray(searchParams.brand)
        ? searchParams.brand
        : [searchParams.brand];
      setSelectedBrands(brands);
    }

    // Set initial categories
    if (searchParams.category) {
      const categories = Array.isArray(searchParams.category)
        ? searchParams.category
        : [searchParams.category];
      setSelectedCategories(categories);
    }

    // Set initial rating
    if (searchParams.rating) {
      setSelectedRating(searchParams.rating);
    }
  }, [
    searchParams.price,
    searchParams.brand,
    searchParams.category,
    searchParams.rating,
  ]);

  React.useEffect(() => {
    (async () => {
      const user = auth.currentUser;
      try {
        const res = await fetch(
          `https://sparely.onrender.com/api/parts/search/all?q=${searchParams.q}`,
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${await user?.getIdToken()}`,
              uid: user?.uid || "",
            },
          }
        );
        if (res.ok) {
          const data = await res.json();
          console.log("res", data);
          setProducts(data);
        } else {
          setProducts([]);
          throw new Error("Error fetching parts" + res.statusText);
        }
      } catch (error) {
        console.error("Error fetching parts:", error);
        setProducts([]);
      }
    })();
  }, [searchParams.q]);

  const updateSearchParams = (
    params: Record<string, string | string[] | null>
  ) => {
    const current = new URLSearchParams(window.location.search);
    Object.entries(params).forEach(([key, value]) => {
      if (value === null) {
        current.delete(key);
      } else if (Array.isArray(value)) {
        current.delete(key);
        value.forEach((v) => current.append(key, v));
      } else {
        current.set(key, value);
      }
    });
    router.push(`/search?${current.toString()}`);
  };

  const uniqueProducts = React.useMemo(() => {
    return [...new Map(products.map((p) => [p._id, p])).values()];
  }, [products]);

  const filteredProducts = React.useMemo(() => {
    return uniqueProducts
      .filter((product) => {
        const [min, max] = priceRange;
        if (product.price < min || product.price > max) return false;
        if (selectedBrands.length > 0 && !selectedBrands.includes(product.make))
          return false;
        if (
          selectedCategories.length > 0 &&
          !selectedCategories.includes(product.category)
        )
          return false;
        return true;
      })
      .sort((a, b) => {
        switch (searchParams.sort) {
          case "price-asc":
            return a.price - b.price;
          case "price-desc":
            return b.price - a.price;
          case "newest":
            return 0;
          default:
            return 0;
        }
      });
  }, [
    searchParams.sort,
    priceRange,
    selectedBrands,
    selectedCategories,
    uniqueProducts,
  ]);

  const ITEMS_PER_PAGE = 9;
  const currentPage = Number(searchParams.page) || 1;
  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);
  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  return (
    <div className="container">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold mb-2">
            Search Results for &quot;{searchParams.q}&quot;
          </h1>
          <p className="text-muted-foreground">
            Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1}-
            {Math.min(currentPage * ITEMS_PER_PAGE, filteredProducts.length)} of{" "}
            {filteredProducts.length} results
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" className="lg:hidden">
                <SlidersHorizontal className="mr-2 h-4 w-4" />
                Filters
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[300px]">
              <SheetHeader>
                <SheetTitle>Filters</SheetTitle>
              </SheetHeader>
              <FilterOptions
                priceRange={priceRange}
                setPriceRange={setPriceRange}
                selectedBrands={selectedBrands}
                setSelectedBrands={setSelectedBrands}
                selectedCategories={selectedCategories}
                setSelectedCategories={setSelectedCategories}
                selectedRating={selectedRating}
                setSelectedRating={setSelectedRating}
                updateSearchParams={updateSearchParams}
              />
            </SheetContent>
          </Sheet>
          <Select
            defaultValue={searchParams.sort || "relevance"}
            onValueChange={(value) => updateSearchParams({ sort: value })}
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="relevance">Relevance</SelectItem>
              <SelectItem value="price-asc">Price: Low to High</SelectItem>
              <SelectItem value="price-desc">Price: High to Low</SelectItem>
              <SelectItem value="rating">Highest Rated</SelectItem>
              <SelectItem value="newest">Newest First</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
        <div className="hidden lg:block">
          <FilterOptions
            priceRange={priceRange}
            setPriceRange={setPriceRange}
            selectedBrands={selectedBrands}
            setSelectedBrands={setSelectedBrands}
            selectedCategories={selectedCategories}
            setSelectedCategories={setSelectedCategories}
            selectedRating={selectedRating}
            setSelectedRating={setSelectedRating}
            updateSearchParams={updateSearchParams}
          />
        </div>
        <div>
          {filteredProducts.length > 0 ? (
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
          {filteredProducts.length > 0 && (
            <div className="mt-8 flex justify-center">
              <Pagination>
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious
                      href={`/search?${new URLSearchParams({
                        ...searchParams,
                        page: String(currentPage - 1),
                      }).toString()}`}
                      isActive={currentPage > 1}
                    />
                  </PaginationItem>
                  {[...Array(totalPages)].map((_, i) => (
                    <PaginationItem key={i + 1}>
                      <PaginationLink
                        href={`/search?${new URLSearchParams({
                          ...searchParams,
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
                        ...searchParams,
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

function FilterOptions({
  priceRange,
  setPriceRange,
  selectedBrands,
  setSelectedBrands,
  selectedCategories,
  setSelectedCategories,
  selectedRating,
  setSelectedRating,
  updateSearchParams,
}: {
  priceRange: number[];
  setPriceRange: (value: number[]) => void;
  selectedBrands: string[];
  setSelectedBrands: (value: string[]) => void;
  selectedCategories: string[];
  setSelectedCategories: (value: string[]) => void;
  selectedRating: string;
  setSelectedRating: (value: string) => void;
  updateSearchParams: (
    params: Record<string, string | string[] | null>
  ) => void;
}) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="mb-4 text-sm font-semibold">Price Range</h3>
        <Slider
          defaultValue={priceRange}
          max={10000}
          step={10}
          onValueChange={setPriceRange}
          onValueCommit={(value) =>
            updateSearchParams({ price: value.join("-") })
          }
        />
        <div className="mt-2 flex items-center justify-between text-sm text-muted-foreground">
          <span>${priceRange[0]}</span>
          <span>${priceRange[1]}</span>
        </div>
      </div>
      <div>
        <h3 className="mb-4 text-sm font-semibold">Brand</h3>
        <div className="space-y-3">
          {brands.map((brand) => (
            <div key={brand} className="flex items-center space-x-2">
              <Checkbox
                id={`brand-${brand}`}
                checked={selectedBrands.includes(brand)}
                onCheckedChange={(checked) => {
                  const newBrands = checked
                    ? [...selectedBrands, brand]
                    : selectedBrands.filter((b) => b !== brand);
                  setSelectedBrands(newBrands);
                  updateSearchParams({
                    brand: newBrands.length ? newBrands : null,
                  });
                }}
              />
              <label
                htmlFor={`brand-${brand}`}
                className="text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                {brand}
              </label>
            </div>
          ))}
        </div>
      </div>
      <div>
        <h3 className="mb-4 text-sm font-semibold">Category</h3>
        <div className="space-y-3">
          {categories.map((category) => (
            <div key={category} className="flex items-center space-x-2">
              <Checkbox
                id={`category-${category}`}
                checked={selectedCategories.includes(category)}
                onCheckedChange={(checked) => {
                  const newCategories = checked
                    ? [...selectedCategories, category]
                    : selectedCategories.filter((c) => c !== category);
                  setSelectedCategories(newCategories);
                  updateSearchParams({
                    category: newCategories.length ? newCategories : null,
                  });
                }}
              />
              <label
                htmlFor={`category-${category}`}
                className="text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                {category}
              </label>
            </div>
          ))}
        </div>
      </div>
      {false && (
        <div>
          <h3 className="mb-4 text-sm font-semibold">Rating</h3>
          <Select
            value={selectedRating}
            onValueChange={(value) => {
              setSelectedRating(value);
              updateSearchParams({ rating: value || null });
            }}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select rating" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="any">Any rating</SelectItem>
              <SelectItem value="4">4+ Stars</SelectItem>
              <SelectItem value="3">3+ Stars</SelectItem>
              <SelectItem value="2">2+ Stars</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}
    </div>
  );
}

const brands = ["Toyota", "Honda", "Nissan", "BMW", "Mercedes", "Valeo", "Lexus"];
const categories = [
  "Engine",
  "Transmission",
  "Suspension",
  "Brakes",
  "Body Parts",
  "Interior",
  "Electrical",
];
