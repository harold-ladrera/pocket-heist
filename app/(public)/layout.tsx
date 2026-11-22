"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

// hooks
import { useUser } from "@/hooks/useUser";

// components
import Footer from "@/components/Footer";
import Loader from "@/components/Loader";

export default function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { user, loading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.replace("/heists");
    }
  }, [user, loading, router]);

  // keep the loader up until auth is known, and while a logged-in user is redirected away
  if (loading || user) {
    return <Loader />;
  }

  return (
    <div className="public-layout">
      <main className="public">{children}</main>
      <Footer />
    </div>
  );
}
