"use client";

import { Clock, History, Target } from "lucide-react";
import ExpiredHeistCard from "@/components/ExpiredHeistCard";
import ExpiredHeistCardSkeleton from "@/components/ExpiredHeistCardSkeleton";
import HeistCard from "@/components/HeistCard";
import HeistCardSkeleton from "@/components/HeistCardSkeleton";
import { useHeists } from "@/hooks/useHeists";
import type { Heist } from "@/types/firestore";

const SKELETON_COUNT = 3;

interface HeistGridProps {
  heists: Heist[];
  loading: boolean;
  emptyMessage: string;
}

function HeistGrid({ heists, loading, emptyMessage }: HeistGridProps) {
  if (loading) {
    return (
      <div className="heist-grid">
        {Array.from({ length: SKELETON_COUNT }, (_, i) => (
          <HeistCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (heists.length === 0) {
    return <p className="heist-empty">{emptyMessage}</p>;
  }

  return (
    <div className="heist-grid">
      {heists.map((heist) => (
        <HeistCard key={heist.id} heist={heist} />
      ))}
    </div>
  );
}

function ExpiredHeistList({
  heists,
  loading,
}: Omit<HeistGridProps, "emptyMessage">) {
  if (loading) {
    return (
      <div className="heist-list" role="status" aria-busy="true">
        <span className="sr-only">Loading expired heists</span>
        {Array.from({ length: SKELETON_COUNT }, (_, i) => (
          <ExpiredHeistCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (heists.length === 0) {
    return <p className="heist-empty">No expired heists.</p>;
  }

  return (
    <ul className="heist-list">
      {heists.map((heist) => (
        <li key={heist.id}>
          <ExpiredHeistCard heist={heist} />
        </li>
      ))}
    </ul>
  );
}

export default function HeistsPage() {
  const active = useHeists("active");
  const assigned = useHeists("assigned");
  const expired = useHeists("expired");

  return (
    <div className="page-content heist-sections">
      <div className="active-heists">
        <h2 className="heist-section-title">
          <Clock size={24} aria-hidden="true" />
          Your Active Heists
        </h2>
        <HeistGrid
          heists={active.heists}
          loading={active.loading}
          emptyMessage="No active heists right now."
        />
      </div>
      <div className="assigned-heists">
        <h2 className="heist-section-title">
          <Target size={24} aria-hidden="true" />
          Heists You&apos;ve Assigned
        </h2>
        <HeistGrid
          heists={assigned.heists}
          loading={assigned.loading}
          emptyMessage="You haven't assigned any heists."
        />
      </div>
      <div className="expired-heists">
        <h2 className="heist-section-title">
          <History size={24} aria-hidden="true" />
          All Expired Heists
        </h2>
        <ExpiredHeistList heists={expired.heists} loading={expired.loading} />
      </div>
    </div>
  );
}
