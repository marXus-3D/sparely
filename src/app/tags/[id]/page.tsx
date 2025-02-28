"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useUser } from "@/context/UserContext";
import { auth } from "@/firebase-config";
import TagResults from "./tag-results";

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

export default function PartPage() {
  const { id } = useParams(); // useParams now gives you the route parameters
  const searchParams = useSearchParams();
  const page = Number(searchParams.get("page")) || 1;
  const { user } = useUser();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [parts, setParts] = useState<Part[]>([]);

  useEffect(() => {
    async function fetchPart() {
      try {
        // Obtain the token from Firebase Auth (if available)
        const token = await auth.currentUser?.getIdToken();
        if (!token || !user.uid) {
          throw new Error("User not authenticated");
        }
        const res = await fetch(
          `https://sparely.onrender.com/api/parts/search/tags?tags=${id}`,
          {
            cache: "no-cache",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
              uid: user.uid,
            },
          }
        );
        if (!res.ok) {
          router.push("/not-found");
          return;
        }
        const data = await res.json();
        setParts(data);
      } catch (error) {
        console.error("Error loading part:", error);
      } finally {
        setLoading(false);
      }
    }
    if (id) fetchPart();
  }, [id, user.uid, router]);

  if (loading) return <div>Loading...</div>;

  return (
    <div className="w-full flex justify-center items-center">
      <TagResults parts={parts} page={page}/>
    </div>
  );
}
