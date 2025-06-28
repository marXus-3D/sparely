import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Calendar, Edit, Eye, Plus } from "lucide-react"

export default function ManageListingsPage() {
  return (
    <div className="container py-8">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold">Manage Listings</h1>
          <p className="mt-2 text-muted-foreground">View and manage all your part listings</p>
        </div>
        <Button asChild>
          <Link href="/list">
            <Plus className="mr-2 h-4 w-4" />
            Add New Listing
          </Link>
        </Button>
      </div>

      <Tabs defaultValue="active" className="space-y-6">
        <TabsList>
          <TabsTrigger value="active">Active</TabsTrigger>
          <TabsTrigger value="inactive">Inactive</TabsTrigger>
          <TabsTrigger value="sold">Sold</TabsTrigger>
          <TabsTrigger value="all">All Listings</TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {mockListings
              .filter((listing) => listing.status === "active")
              .map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
          </div>
        </TabsContent>

        <TabsContent value="inactive" className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {mockListings
              .filter((listing) => listing.status === "inactive")
              .map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
          </div>
        </TabsContent>

        <TabsContent value="sold" className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {mockListings
              .filter((listing) => listing.status === "sold")
              .map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
          </div>
        </TabsContent>

        <TabsContent value="all" className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {mockListings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}

interface Listing {
  id: string
  title: string
  category: string
  condition: string
  price: string
  status: string
  image: string
  updatedAt: string
  stats: {
    views: number
    inquiries: number
  }
}

function ListingCard({ listing }: { listing: Listing }) {
  return (
    <Card className="overflow-hidden">
      <div className="relative aspect-video">
        <Image src={listing.image || "/placeholder.svg"} alt={listing.title} fill className="object-cover" unoptimized={listing.image.includes("placehold")}/>
        <div className="absolute right-2 top-2">
          <Badge
            className={
              listing.status === "active"
                ? "bg-green-500 hover:bg-green-600"
                : listing.status === "sold"
                  ? "bg-blue-500 hover:bg-blue-600"
                  : "bg-amber-500 hover:bg-amber-600"
            }
          >
            {listing.status === "active" ? "Active" : listing.status === "sold" ? "Sold" : "Inactive"}
          </Badge>
        </div>
      </div>
      <CardHeader className="p-4 pb-0">
        <CardTitle className="line-clamp-1 text-lg">{listing.title}</CardTitle>
        <CardDescription className="line-clamp-1 mt-1">
          {listing.category} • {listing.condition}
        </CardDescription>
      </CardHeader>
      <CardContent className="p-4 pt-2">
        <div className="flex items-center justify-between">
          <div className="text-lg font-bold">${listing.price}</div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Eye className="h-4 w-4" />
            {listing.stats.views} views
          </div>
        </div>
        <div className="mt-2 flex items-center gap-1 text-sm text-muted-foreground">
          <Calendar className="h-4 w-4" />
          Updated {new Date(listing.updatedAt).toLocaleDateString()}
        </div>
      </CardContent>
      <CardFooter className="p-4 pt-0">
        <Button variant="outline" className="w-full" asChild>
          <Link href={`/manage/${listing.id}`}>
            <Edit className="mr-2 h-4 w-4" />
            Manage Listing
          </Link>
        </Button>
      </CardFooter>
    </Card>
  )
}

// Mock data for listings
const mockListings = [
  {
    id: "toyota-2jz-engine",
    title: "Toyota 2JZ-GTE Engine",
    category: "Engine",
    condition: "Used",
    price: "6500",
    status: "active",
    image: "/placeholder.svg?height=300&width=400&text=2JZ+Engine",
    updatedAt: "2024-02-15T12:00:00Z",
    stats: {
      views: 342,
      inquiries: 15,
    },
  },
  {
    id: "nissan-rb26-engine",
    title: "Nissan RB26DETT Skyline Engine",
    category: "Engine",
    condition: "Used",
    price: "7200",
    status: "active",
    image: "/placeholder.svg?height=300&width=400&text=RB26+Engine",
    updatedAt: "2024-02-10T12:00:00Z",
    stats: {
      views: 289,
      inquiries: 12,
    },
  },
  {
    id: "bmw-m3-suspension",
    title: "BMW M3 E46 Suspension Kit",
    category: "Suspension",
    condition: "New",
    price: "1200",
    status: "active",
    image: "/placeholder.svg?height=300&width=400&text=M3+Suspension",
    updatedAt: "2024-02-05T12:00:00Z",
    stats: {
      views: 156,
      inquiries: 4,
    },
  },
  {
    id: "honda-k20-engine",
    title: "Honda K20A Type R Engine",
    category: "Engine",
    condition: "Used",
    price: "3800",
    status: "sold",
    image: "/placeholder.svg?height=300&width=400&text=K20+Engine",
    updatedAt: "2024-01-25T12:00:00Z",
    stats: {
      views: 210,
      inquiries: 8,
    },
  },
  {
    id: "toyota-supra-wheels",
    title: "Toyota Supra MK4 OEM Wheels",
    category: "Wheels",
    condition: "Used",
    price: "850",
    status: "inactive",
    image: "/placeholder.svg?height=300&width=400&text=Supra+Wheels",
    updatedAt: "2024-01-20T12:00:00Z",
    stats: {
      views: 98,
      inquiries: 2,
    },
  },
  {
    id: "subaru-sti-brakes",
    title: "Subaru STI Brembo Brake Kit",
    category: "Brakes",
    condition: "Used",
    price: "950",
    status: "active",
    image: "/placeholder.svg?height=300&width=400&text=STI+Brakes",
    updatedAt: "2024-01-15T12:00:00Z",
    stats: {
      views: 153,
      inquiries: 5,
    },
  },
]

