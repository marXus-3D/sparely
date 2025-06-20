import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ArrowRight,
  Car,
  CheckCircle,
  ChevronRight,
  Package,
  Search,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { FeaturedProductCard } from "@/components/featured-product-card";

export const dynamic = "force-dynamic";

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

async function getFeaturedProducts(): Promise<Part[]> {
  try {
    const res = await fetch("https://sparely.onrender.com/api/parts/featured", {
      cache: "no-store", // Use 'no-store' for dynamic data or revalidate for periodic updates
    });
    if (res.ok) {
      return res.json();
    }
    console.error("Error fetching featured parts:", res.statusText);
    return [];
  } catch (error) {
    console.error("Error fetching featured parts:", error);
    return [];
  }
}

export default async function Home() {
  const featuredProducts = await getFeaturedProducts();

  return (
    <main className="flex-1 flex flex-col items-center justify-center">
      {/* Hero Section */}
      <section className="relative">
        <div className="absolute inset-0 bg-gradient-to-r from-primary to-primary/90 mix-blend-multiply" />
        <div className="container relative flex min-h-[500px] flex-col items-center justify-center space-y-8 py-24 text-center text-white">
          <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl">
            Find the Right Parts for Your Vehicle
          </h1>
          <p className="mx-auto max-w-[600px] text-lg text-white/90 md:text-xl">
            Over 100,000 genuine spare parts for all major vehicle brands. Fast
            delivery and expert support.
          </p>
          <form
            action="/search"
            method="GET"
            className="flex w-full max-w-lg gap-2 p-1"
          >
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search parts by name, brand, or model..."
                className="w-full bg-secondary pl-9 "
                name="q"
              />
            </div>
            <Button variant={"secondary"} className="px-8" type="submit">
              Search
            </Button>
          </form>
        </div>
      </section>

      {/* Popular Categories */}
      <section className="container py-16">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-bold tracking-tight">
            Popular Categories
          </h2>
          <Button variant="ghost" className="hidden sm:flex">
            View All Categories <ChevronRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => (
            <Link
              key={category.name}
              href={category.href}
              className="group relative overflow-hidden rounded-lg bg-muted px-6 py-8 transition-colors hover:bg-muted/80"
            >
              <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-lg bg-background">
                {category.icon}
              </div>
              <h3 className="mb-2 font-semibold">{category.name}</h3>
              <p className="text-sm text-muted-foreground">
                {category.description}
              </p>
              <ArrowRight className="absolute bottom-4 right-4 h-6 w-6 opacity-0 transition-opacity group-hover:opacity-100" />
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="border-t bg-muted/50 px-8">
        <div className="container py-16">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold tracking-tight">
              Featured Products
            </h2>
            <Button variant="ghost" className="hidden sm:flex">
              View All Products <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.map((product) => (
              <FeaturedProductCard key={product._id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="container py-16">
        <h2 className="text-3xl font-bold tracking-tight text-center mb-12">
          Why Choose Sparely
        </h2>
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <div key={feature.name} className="text-center">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary mx-auto">
                {feature.icon}
              </div>
              <h3 className="mb-2 font-semibold">{feature.name}</h3>
              <p className="text-sm text-muted-foreground">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Newsletter */}
      {/* <section className="border-t">
        <div className="container py-16">
          <div className="rounded-2xl bg-muted bg-zinc-900 px-6 py-12 sm:px-12 sm:py-16">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-bold tracking-tight">Stay Updated</h2>
              <p className="mt-4 text-muted-foreground">
                Subscribe to our newsletter for exclusive deals, new arrivals, and expert car maintenance tips.
              </p>
              <form className="mt-8 flex max-w-md mx-auto gap-2">
                <Input placeholder="Enter your email" type="email" className="flex-1" />
                <Button>Subscribe</Button>
              </form>
            </div>
          </div>
        </div>
      </section> */}
    </main>
  );
}

const categories = [
  {
    name: "Engine Parts",
    description: "Essential components for your engine's performance",
    href: "/tags/engine",
    icon: <Car className="h-6 w-6" />,
  },
  {
    name: "Brake System",
    description: "High-quality brake pads, rotors, and calipers",
    href: "/tags/brakes",
    icon: <Car className="h-6 w-6" />,
  },
  {
    name: "Transmission",
    description: "Automatic and manual transmission parts",
    href: "/tags/transmission",
    icon: <Car className="h-6 w-6" />,
  },
  {
    name: "Suspension",
    description: "Shocks, struts, and suspension systems",
    href: "/tags/suspension",
    icon: <Car className="h-6 w-6" />,
  },
];

const features = [
  {
    name: "Genuine Parts",
    description: "100% authentic parts sourced directly from manufacturers",
    icon: <ShieldCheck className="h-6 w-6 text-black" />,
  },
  {
    name: "Fast Delivery",
    description: "Quick shipping with real-time order tracking",
    icon: <Truck className="h-6 w-6 text-black" />,
  },
  {
    name: "Expert Support",
    description: "Professional assistance from automotive experts",
    icon: <CheckCircle className="h-6 w-6 text-black" />,
  },
  {
    name: "Easy Returns",
    description: "Hassle-free returns within 30 days",
    icon: <Package className="h-6 w-6 text-black" />,
  },
];
