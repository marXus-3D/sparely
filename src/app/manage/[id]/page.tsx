import { notFound } from "next/navigation"
import { UpdatePartForm } from "./update-part-form"

interface PageProps {
  params: {
    id: string
  }
}

export default function UpdatePartPage({ params }: PageProps) {
  // In a real app, fetch part data here
  const part = parts.find((p) => p.id === params.id)

  if (!part) {
    notFound()
  }

  return (
    <div className="container py-8">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Update Listing</h1>
          <p className="mt-2 text-muted-foreground">Make changes to your part listing</p>
        </div>
        <UpdatePartForm part={part} />
      </div>
    </div>
  )
}

// Mock data - In a real app, this would come from your database
const parts = [
  {
    id: "toyota-2jz-engine",
    title: "Toyota 2JZ-GTE Engine",
    condition: "used",
    category: "engine",
    price: "6500",
    description:
      "Complete 2JZ-GTE engine removed from a 1998 Toyota Supra. Engine is in excellent condition with documented maintenance history. Includes all accessories, turbo, and wiring harness.",
    make: "toyota",
    model: "supra",
    year: "1998",
    location: "Los Angeles, CA",
    phone: "555-123-4567",
    status: "active",
    images: [
      "/placeholder.svg?height=600&width=600&text=Engine+Main",
      "/placeholder.svg?height=600&width=600&text=Engine+Left",
      "/placeholder.svg?height=600&width=600&text=Engine+Right",
    ],
    specifications: [
      { name: "Part Number", value: "2JZ-GTE-98" },
      { name: "Engine Size", value: "3.0L" },
      { name: "Turbo", value: "Twin-turbo" },
      { name: "Compression Ratio", value: "8.5:1" },
      { name: "Power Output", value: "320hp" },
    ],
    features: [
      "Complete engine assembly",
      "Includes turbochargers",
      "Original wiring harness",
      "All accessories included",
      "Documented maintenance history",
    ],
    compatibility: [
      { make: "toyota", model: "supra", yearFrom: "1993", yearTo: "1998" },
      { make: "toyota", model: "aristo", yearFrom: "1997", yearTo: "2005" },
      { make: "lexus", model: "gs300", yearFrom: "1997", yearTo: "2005" },
    ],
    createdAt: "2024-02-15T12:00:00Z",
    updatedAt: "2024-02-15T12:00:00Z",
  },
]

