"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

// hooks
import { useUser } from "@/hooks/useUser";

// components
import Loader from "@/components/Loader";
import Navbar from "@/components/Navbar";

export default function HeistsLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { user, loading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [user, loading, router]);

  // keep the loader up until auth is known, and while a logged-out user is redirected away
  if (loading || !user) {
    return <Loader />;
  }

  return (
    <>
      <Navbar />
      <main>{children}</main>
    </>
  );
}
