import Image from "next/image";

/** Pamja për produktet ende pa foto. Prindi duhet të jetë `relative`. */
export function ProductPlaceholder() {
  return (
    <span className="absolute inset-0 grid place-items-center bg-surface" aria-hidden>
      <Image
        src="/logo-icon.svg"
        alt=""
        width={96}
        height={71}
        unoptimized
        className="h-auto w-2/5 max-w-32 opacity-30"
      />
    </span>
  );
}

export function ProductImage({
  src,
  alt,
  sizes,
  eager,
}: {
  src: string | null;
  alt: string;
  sizes: string;
  eager?: boolean;
}) {
  if (!src) return <ProductPlaceholder />;
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      loading={eager ? "eager" : "lazy"}
      className="object-contain p-2"
    />
  );
}
