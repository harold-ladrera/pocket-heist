"use client";

import { useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { COLLECTIONS, heistConverter, type Heist } from "@/types/firestore";

export interface UseHeistResult {
  heist: Heist | null; // null while loading or when the heist doesn't exist
  loading: boolean;
}

export function useHeist(id: string): UseHeistResult {
  // results are tagged with the id they belong to, so a changed id never
  // shows stale data
  const [result, setResult] = useState<{ id: string; heist: Heist | null }>({
    id: "",
    heist: null,
  });

  useEffect(() => {
    const heistRef = doc(db, COLLECTIONS.HEISTS, id).withConverter(
      heistConverter,
    );

    return onSnapshot(
      heistRef,
      (snapshot) =>
        setResult({
          id,
          heist: snapshot.exists() ? (snapshot.data() as Heist) : null,
        }),
      (error) => {
        console.error("Failed to load heist", error);
        setResult({ id, heist: null });
      },
    );
  }, [id]);

  const isCurrent = result.id === id;

  return {
    heist: isCurrent ? result.heist : null,
    loading: !isCurrent,
  };
}
