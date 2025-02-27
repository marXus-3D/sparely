import { notFound } from "next/navigation"
import { PartDetails } from "./part-details"

interface PageProps {
  params: {
    id: string
  }
}

export default function PartPage({ params }: PageProps) {
  // In a real app, fetch part data here
  const part = parts.find((p) => p.id === params.id)

  if (!part) {
    notFound()
  }

  return <div className="w-full flex justify-center items-center"><PartDetails part={part} /></div>
}

// Mock data - In a real app, this would come from your database
const parts = [
  {
    id: "used-engine-2jz",
    name: "Toyota 2JZ-GTE Engine",
    condition: "Used",
    mileage: "80,000 km",
    description:
      "Complete 2JZ-GTE engine removed from a 1998 Toyota Supra. Engine is in excellent condition with documented maintenance history. Includes all accessories, turbo, and wiring harness.",
    price: 6500,
    location: "Los Angeles, CA",
    seller: {
      name: "Mike's Auto Parts",
      rating: 4.8,
      memberSince: "2019",
      phone: "+1 (555) 123-4567",
      otherParts: 45,
    },
    specifications: [
      { name: "Part Number", value: "2JZ-GTE-98" },
      { name: "Manufacturer", value: "Toyota" },
      { name: "Year", value: "1998" },
      { name: "Engine Size", value: "3.0L" },
      { name: "Turbo", value: "Twin-turbo" },
      { name: "Compression Ratio", value: "8.5:1" },
      { name: "Power Output", value: "320hp" },
    ],
    compatibility: [
      { make: "Toyota", models: ["Supra (1993-1998)", "Aristo (1997-2005)"] },
      { make: "Lexus", models: ["GS300 (1997-2005)"] },
    ],
    features: [
      "Complete engine assembly",
      "Includes turbochargers",
      "Original wiring harness",
      "All accessories included",
      "Documented maintenance history",
      "Compression tested",
      "Video of running condition available",
    ],
    images: [
      "/placeholder.svg?height=600&width=600&text=Engine+Main",
      "/placeholder.svg?height=600&width=600&text=Engine+Left",
      "/placeholder.svg?height=600&width=600&text=Engine+Right",
      "/placeholder.svg?height=600&width=600&text=Engine+Top",
      "/placeholder.svg?height=600&width=600&text=Documentation",
    ],
    similarParts: [
      {
        id: "used-engine-rb26",
        name: "Nissan RB26DETT Engine",
        price: 7200,
        image: "/placeholder.svg?height=200&width=200",
        condition: "Used",
        location: "San Diego, CA",
      },
      {
        id: "used-engine-1jz",
        name: "Toyota 1JZ-GTE Engine",
        price: 4500,
        image: "/placeholder.svg?height=200&width=200",
        condition: "Used",
        location: "Seattle, WA",
      },
      {
        id: "used-engine-vr38",
        name: "Nissan VR38DETT Engine",
        price: 8900,
        image: "/placeholder.svg?height=200&width=200",
        condition: "Used",
        location: "Miami, FL",
      },
    ],
  },
]

