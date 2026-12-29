"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ProductCartControl } from "@/components/ProductCartControl";
import { formatPrice } from "@/lib/formatPrice";
import { fetchProduct } from "@/lib/productsApi";
import type { Product } from "@/types/product";

interface ProductDetailsProps {
  productId: string;
}

export function ProductDetails({ productId }: ProductDetailsProps) {
  const [product, setProduct] = useState<Product | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const numericId = Number(productId);

    async function loadProduct() {
      setIsLoading(true);
      setError(null);
      if (!Number.isInteger(numericId) || numericId < 1) {
        setError("The product ID is invalid.");
        setIsLoading(false);
        return;
      }

      try {
        setProduct(await fetchProduct(productId, controller.signal));
      } catch (caughtError) {
        if (
          caughtError instanceof DOMException &&
          caughtError.name === "AbortError"
        ) {
          return;
        }
        console.error("Unable to load product details.", caughtError);
        setError(
          caughtError instanceof Error
            ? caughtError.message
            : "An unexpected error occurred while loading the product.",
        );
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }

    void loadProduct();
    return () => controller.abort();
  }, [productId, reloadKey]);

  if (isLoading) {
    return (
      <main className="page-shell">
        <p aria-live="polite" className="status-message">
          Loading product...
        </p>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="page-shell">
        <section className="status-card" role="alert">
          <h1>Product unavailable</h1>
          <p>{error ?? "This product could not be found."}</p>
          <button
            className="button button-secondary"
            onClick={() => setReloadKey((key) => key + 1)}
            type="button"
          >
            Try again
          </button>
          <Link className="text-link" href="/products">
            Back to products
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="page-shell">
      <Link className="text-link back-link" href="/products">
        &larr; Back to products
      </Link>
      <article className="product-detail">
        <div className="detail-image-wrap">
          <Image
            alt={product.title}
            className="detail-image"
            fill
            priority
            sizes="(max-width: 800px) 90vw, 45vw"
            src={product.image}
            unoptimized
          />
        </div>
        <div className="detail-copy">
          <p className="eyebrow">{product.category}</p>
          <h1>{product.title}</h1>
          <p className="rating">
            <span aria-label={`${product.rating.rate} out of 5 stars`}>
              {"★".repeat(Math.round(product.rating.rate))}
            </span>{" "}
            {product.rating.rate.toFixed(1)} ({product.rating.count} reviews)
          </p>
          <p className="detail-description">{product.description}</p>
          <p className="detail-price">{formatPrice(product.price)}</p>
          <ProductCartControl product={product} />
        </div>
      </article>
    </main>
  );
}
