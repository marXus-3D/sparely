"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Car, MapPin, Phone, Star, Store, Timer } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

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

export function PartDetails({ part, similarParts }: { part: Part, similarParts: Part[] }) {
  const [selectedImage, setSelectedImage] = React.useState(0);
  const [selectedMake, setSelectedMake] = React.useState<string>("");

  const makes = Array.from(new Set(part.compatibility.map((c) => c.make)));
  const models = selectedMake
    ? part.compatibility.find((c) => c.make === selectedMake)?.models || []
    : [];

  return (
    <div className="container py-8">
      <div className="grid gap-8 lg:grid-cols-2">
        {/* Image Gallery */}
        <div className="space-y-4">
          <Dialog>
            <DialogTrigger asChild>
              <div className="relative aspect-square cursor-zoom-in overflow-hidden rounded-lg border bg-muted">
                <Image
                  src={part.images[selectedImage] || "/placeholder.svg"}
                  alt={part.title}
                  fill
                  className="object-cover"
                  unoptimized={part.images[selectedImage].includes("placehold")}
                />
              </div>
            </DialogTrigger>
            <DialogContent className="max-w-3xl">
              <DialogHeader>
                <DialogTitle>{part.title}</DialogTitle>
                <DialogDescription>Click to close</DialogDescription>
              </DialogHeader>
              <div className="relative aspect-square">
                <Image
                  src={part.images[selectedImage] || "/placeholder.svg"}
                  alt={part.title}
                  fill
                  className="object-contain"
                  unoptimized={part.images[selectedImage].includes("placehold")}
                />
              </div>
            </DialogContent>
          </Dialog>
          <div className="grid grid-cols-5 gap-4">
            {part.images.map((image, i) => (
              <button
                key={i}
                className={`relative aspect-square overflow-hidden rounded-lg border ${
                  selectedImage === i ? "ring-2 ring-primary" : ""
                }`}
                onClick={() => setSelectedImage(i)}
              >
                <Image
                  src={image || "/placeholder.svg"}
                  alt={`${part.title} ${i + 1}`}
                  fill
                  className="object-cover"
                  unoptimized={image.includes("placehold")}
                />
              </button>
            ))}
          </div>
        </div>

        {/* Part Info */}
        <div className="space-y-6">
          <div>
            <div className="flex items-start justify-between">
              <h1 className="text-3xl font-bold">{part.title}</h1>
              <div className="text-3xl font-bold">
                ${part.price.toLocaleString()}
              </div>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Badge variant="secondary" className="text-base">
                {part.condition}
              </Badge>
              {/* MIleage not used moved to description */}
              {/* <Badge variant="outline" className="text-base">
                {part.mileage}
              </Badge> */}
              <div className="flex items-center gap-1 text-muted-foreground">
                <MapPin className="h-4 w-4" />
                {part.location}
              </div>
            </div>
          </div>

          {/* Seller Info */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-xl font-semibold">{"Abebe"}</h2>
                  <div className="mt-1 flex items-center gap-4">
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 fill-primary text-primary" />
                      <span>{5.0}</span>
                    </div>
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <Store className="h-4 w-4" />
                      {"1+"} parts listed
                    </div>
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <Timer className="h-4 w-4" />
                      Member since {2019}
                    </div>
                  </div>
                </div>
                <Button
                    size="lg"
                    className="gap-2"
                    onClick={() => window.open(`tel:${part.phone}`)}
                >
                    <Phone className="h-5 w-5" />
                    Call Seller
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-4 rounded-lg border p-4">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Car className="h-5 w-5" />
              Check Vehicle Compatibility
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="make">Make</Label>
                <Select value={selectedMake} onValueChange={setSelectedMake}>
                  <SelectTrigger id="make">
                    <SelectValue placeholder="Select make" />
                  </SelectTrigger>
                  <SelectContent>
                    {makes.map((make) => (
                      <SelectItem key={make} value={make}>
                        {make}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="model">Model</Label>
                <Select disabled={!selectedMake}>
                  <SelectTrigger id="model">
                    <SelectValue placeholder="Select model" />
                  </SelectTrigger>
                  <SelectContent>
                    {models.map((model) => (
                      <SelectItem key={model} value={model}>
                        {model}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <Tabs defaultValue="description" className="w-full">
            <TabsList className="w-full">
              <TabsTrigger value="description" className="flex-1">
                Description
              </TabsTrigger>
              <TabsTrigger value="specifications" className="flex-1">
                Specifications
              </TabsTrigger>
              <TabsTrigger value="features" className="flex-1">
                Features
              </TabsTrigger>
            </TabsList>
            <TabsContent value="description" className="mt-4">
              <p className="text-muted-foreground">{part.description}</p>
            </TabsContent>
            <TabsContent value="specifications" className="mt-4">
              <Table>
                <TableBody>
                  {part.specifications.map((spec) => (
                    <TableRow key={spec.name}>
                      <TableCell className="font-medium">{spec.name}</TableCell>
                      <TableCell>{spec.value}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TabsContent>
            <TabsContent value="features" className="mt-4">
              <ul className="list-inside list-disc space-y-2 text-muted-foreground">
                {part.features.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Similar Parts */}
      <div className="mt-16">
        <h2 className="mb-8 text-2xl font-bold">Similar Parts</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {similarParts.map((similar) => (
            <Card key={similar._id} className="overflow-hidden">
              <CardContent className="p-0">
                <Link href={`/parts/${similar._id}`}>
                  <div className="aspect-square relative">
                    <Image
                      src={similar.images[0] || "/placeholder.svg"}
                      alt={similar.title}
                      fill
                      className="object-cover transition-transform hover:scale-105"
                      unoptimized={similar.images[0].includes("placehold")}
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold">{similar.title}</h3>
                    <div className="mt-2 space-y-2">
                      <div className="flex items-center justify-between">
                        <Badge variant="secondary">{similar.condition}</Badge>
                        <span className="font-semibold">
                          ${similar.price.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <MapPin className="h-4 w-4" />
                        {similar.location}
                      </div>
                    </div>
                  </div>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
