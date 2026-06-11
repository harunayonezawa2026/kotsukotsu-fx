"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged, type User } from "firebase/auth";
import { fbAuth } from "./client";

/** Subscribe to the current Firebase auth user. */
export function useAuthUser() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    return onAuthStateChanged(fbAuth(), (u) => {
      setUser(u);
      setLoading(false);
    });
  }, []);
  return { user, loading };
}

/** Like useAuthUser, but redirects to /login when signed out. */
export function useRequireAuth(next: string) {
  const { user, loading } = useAuthUser();
  const router = useRouter();
  useEffect(() => {
    if (!loading && !user) {
      router.replace(`/login?next=${encodeURIComponent(next)}`);
    }
  }, [loading, user, next, router]);
  return { user, loading };
}
