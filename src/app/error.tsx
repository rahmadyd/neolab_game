"use client";
import { Fallback } from "@/components/Practice";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <Fallback
      message="Ups! Ada sedikit masalah. Yuk, coba lagi."
      retry={reset}
    />
  );
}
