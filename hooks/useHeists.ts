"use client";

import { useEffect, useState } from "react";
import {
  collection,
  onSnapshot,
  orderBy,
  query,
  where,
  type QueryConstraint,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useUser } from "@/hooks/useUser";
import { COLLECTIONS, heistConverter, type Heist } from "@/types/firestore";

export type HeistsQueryType = "active" | "assigned" | "expired";

export interface UseHeistsResult {
  heists: Heist[];
  loading: boolean;
}

export function useHeists(type: HeistsQueryType): UseHeistsResult {
  const { user } = useUser();
  const uid = user?.uid;

  // active / assigned depend on the current user; no user means no query
  const key = type !== "expired" && !uid ? null : `${type}:${uid}`;

  // results are tagged with the query they belong to, so a changed argument
  // or user never shows stale data
  const [result, setResult] = useState<{ key: string; heists: Heist[] }>({
    key: "",
    heists: [],
  });

  useEffect(() => {
    if (key === null) return;

    // cutoff is fixed when the listener is created (no timer-based refresh)
    const now = new Date();

    let constraints: QueryConstraint[];
    if (type === "active") {
      constraints = [
        where("assignedTo", "==", uid),
        where("deadline", ">", now),
        orderBy("deadline", "asc"),
      ];
    } else if (type === "assigned") {
      constraints = [
        where("createdBy", "==", uid),
        where("deadline", ">", now),
        orderBy("deadline", "asc"),
      ];
    } else {
      constraints = [
        where("finalStatus", "in", ["success", "failure"]),
        where("deadline", "<=", now),
        orderBy("deadline", "desc"),
      ];
    }

    const heistsQuery = query(
      collection(db, COLLECTIONS.HEISTS).withConverter(heistConverter),
      ...constraints,
    );

    return onSnapshot(
      heistsQuery,
      (snapshot) =>
        setResult({
          key,
          heists: snapshot.docs.map((d) => d.data() as Heist),
        }),
      (error) => {
        console.error(`Failed to load ${type} heists`, error);
        setResult({ key, heists: [] });
      },
    );
  }, [key, type, uid]);

  const isCurrent = key !== null && result.key === key;

  // no key means no query (no user), so there is nothing to wait for
  return {
    heists: isCurrent ? result.heists : [],
    loading: key !== null && !isCurrent,
  };
}
