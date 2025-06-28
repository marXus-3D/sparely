"use client";

import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface Part {
  _id: string;
  title: string;
  images: string[];
  createdAt: string;
  description: string;
  price: number;
  phone: string;
}

function isWithin30Hours(dateString: string): boolean {
  const inputDate = new Date(dateString);
  const now = new Date();
  const diffInMs = Math.abs(now.getTime() - inputDate.getTime());
  const thirtyHoursInMs = 30 * 60 * 60 * 1000; // 30 hours in milliseconds
  return diffInMs < thirtyHoursInMs;
}

export function FeaturedProductCard({ product }: { product: Part }) {
  return (
    <Card key={product._id} className="group overflow-hidden">
      <CardContent className="p-0">
        <div className="aspect-square relative">
          <Image
            src={product.images[0] || "/placeholder.svg"}
            alt={product.title}
            fill
            className="object-cover transition-transform group-hover:scale-105"
            unoptimized={product.images[0]?.includes("placehold")}
          />
          {isWithin30Hours(product.createdAt) && (
            <Badge className="absolute right-2 top-2">{"New Part"}</Badge>
          )}
        </div>
        <div className="p-4">
          <h3 className="font-semibold">{product.title}</h3>
          <p className="text-sm text-muted-foreground mb-3">
            {product.description}
          </p>
          <div className="flex items-center justify-between">
            <span className="font-semibold">${product.price}</span>
            <Button
              size="sm"
              onClick={() => window.open(`tel:${product.phone}`)}
            >
              Call Seller
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
