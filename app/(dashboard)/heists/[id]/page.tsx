"use client";

import { useParams } from "next/navigation";
import HeistDetails from "@/components/HeistDetails";
import Loader from "@/components/Loader";
import { useHeist } from "@/hooks/useHeist";

export default function HeistDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { heist, loading } = useHeist(id);

  return (
    <div className="page-content">
      {loading ? (
        <Loader />
      ) : heist ? (
        <HeistDetails heist={heist} />
      ) : (
        <p className="heist-empty">Heist not found.</p>
      )}
    </div>
  );
}
