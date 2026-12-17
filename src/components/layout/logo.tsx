import Image from "next/image";
import Link from "next/link";
import { business } from "@/config/business";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`inline-flex shrink-0 ${className}`}>
      <Image
        src="/logo.png"
        alt={`${business.name} – Faqja Kryesore`}
        width={1330}
        height={274}
        sizes="220px"
        loading="eager"
        className="h-auto w-36 sm:w-44 lg:w-52"
      />
    </Link>
  );
}
