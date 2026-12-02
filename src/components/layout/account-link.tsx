"use client";

import { User } from "lucide-react";
import Link from "next/link";
import { useSignedIn } from "@/lib/use-signed-in";

export function AccountLink() {
  const signedIn = useSignedIn();
  return (
    <Link href={signedIn ? "/llogaria" : "/hyr"} prefetch={false} className="btn btn-primary shrink-0">
      <User className="size-4" aria-hidden />
      {signedIn ? "Llogaria ime" : "Hyr / Regjistrohu"}
    </Link>
  );
}
