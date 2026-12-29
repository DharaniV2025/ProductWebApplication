"use client";

import Image from "next/image";
import Link from "next/link";
import { ProductCartControl } from "@/components/ProductCartControl";
import { formatPrice } from "@/lib/formatPrice";
import type { Product } from "@/types/product";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  return (
    <article className="product-card">
      <Link
        aria-label={`View details for ${product.title}`}
        className="product-image-link"
        href={`/products/${product.id}`}
      >
        <Image
          alt={product.title}
          className="product-image"
          fill
          sizes="(max-width: 600px) 80vw, (max-width: 1000px) 40vw, 25vw"
          src={product.image}
          unoptimized
        />
      </Link>
      <div className="product-card-content">
        <p className="product-category">{product.category}</p>
        <h2>
          <Link href={`/products/${product.id}`}>{product.title}</Link>
        </h2>
        <div className="product-card-footer">
          <strong>{formatPrice(product.price)}</strong>
          <ProductCartControl compact product={product} />
        </div>
      </div>
    </article>
  );
}
