"use client";

import { UpdatePartForm } from "./update-part-form";
import { notFound, useParams } from "next/navigation";
import { useEffect, useState } from "react";

// Define a comprehensive Part type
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
  status: string;
  specifications: { name: string; value: string }[];
  features: string[];
  compatibility: { make: string; model: string; yearFrom: string; yearTo: string }[];
  createdAt: string;
  updatedAt: string;
}

async function getPartData(id: string): Promise<Part | null> {
  try {
    // This fetch needs to be authenticated if the endpoint is protected
    const res = await fetch(`https://sparely.onrender.com/api/parts/${id}`, {
      cache: "no-store",
    });
    if (!res.ok) {
      return null;
    }
    const data = await res.json();
    return data.part; // Assuming the API returns { part: {...} }
  } catch (error) {
    console.error("Failed to fetch part data:", error);
    return null;
  }
}

export default function ManagePartPage() {
  const { id } = useParams<{ id: string }>();
  const [part, setPart] = useState<Part | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      getPartData(id).then((data) => {
        if (data) {
          setPart(data);
        } else {
          // If data is null, it means not found
          notFound();
        }
        setLoading(false);
      });
    }
  }, [id]);

  if (loading) {
    return (
      <div className="container py-8">
        <h1 className="text-2xl font-bold mb-4">Loading...</h1>
      </div>
    );
  }

  if (!part) {
    // This case will be handled by notFound(), but as a fallback
    return notFound();
  }

  return (
    <div className="container py-8">
      <h1 className="text-2xl font-bold mb-4">Manage: {part.title}</h1>
      <UpdatePartForm part={part} />
    </div>
  );
}

