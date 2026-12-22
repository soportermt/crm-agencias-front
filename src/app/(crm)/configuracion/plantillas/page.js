"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function PlantillasPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/configuracion");
  }, [router]);

  return null;
}
