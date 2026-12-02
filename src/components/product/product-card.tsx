import Link from "next/link";
import { discountPercent, formatPrice } from "@/lib/format";
import type { ProductCardData } from "@/lib/types";
import { AddToCartButton } from "./add-to-cart";
import { ProductImage } from "./product-image";

export function ProductCard({ product }: { product: ProductCardData }) {
  const href = `/produkt/${product.slug}`;
  const discount = discountPercent(product.price, product.oldPrice);

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white transition-shadow hover:shadow-lg">
      <Link href={href} className="relative block aspect-square" tabIndex={-1} aria-hidden>
        <ProductImage
          src={product.image}
          alt=""
          sizes="(min-width: 1024px) 260px, 50vw"
        />
        {discount && (
          <span className="absolute right-0 top-0 rounded-bl-xl bg-primary px-2.5 py-1 text-xs font-semibold text-on-primary">
            -{discount}%
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        {product.brandName && (
          <Link href={`/markat/${product.brandSlug}`} className="-my-1 self-start py-1.5 text-[11px] font-semibold uppercase tracking-wide text-accent hover:underline">
            {product.brandName}
          </Link>
        )}
        <h3 className="mt-0.5 line-clamp-2 text-sm font-medium">
          <Link href={href} className="hover:text-primary-strong">
            {product.name}
          </Link>
        </h3>
        {product.shortDescription && (
          <p className="mt-1 line-clamp-2 text-xs text-muted">{product.shortDescription}</p>
        )}
        <p className="mt-auto flex flex-wrap items-baseline gap-x-2 pt-3">
          <span className="font-semibold text-primary-strong">{formatPrice(product.price)}</span>
          {discount && (
            <s className="text-xs text-muted">{formatPrice(product.oldPrice!)}</s>
          )}
        </p>
        <AddToCartButton product={product} className="mt-3 w-full px-2 text-xs sm:text-sm" />
      </div>
    </article>
  );
}

export function ProductGrid({ products }: { products: ProductCardData[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4">
      {products.map((product) => (
        <li key={product.id}>
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  );
}
