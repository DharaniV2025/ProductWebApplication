"use client";

import { useEffect, useMemo, useState } from "react";
import { ProductCard } from "@/components/ProductCard";
import { fetchProducts } from "@/lib/productsApi";
import type { Product } from "@/types/product";

function formatCategory(category: string): string {
  return category
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadProducts() {
      setIsLoading(true);
      setError(null);
      try {
        setProducts(await fetchProducts(controller.signal));
      } catch (caughtError) {
        if (
          caughtError instanceof DOMException &&
          caughtError.name === "AbortError"
        ) {
          return;
        }
        console.error("Unable to load products.", caughtError);
        setError(
          caughtError instanceof Error
            ? caughtError.message
            : "An unexpected error occurred while loading products.",
        );
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }

    void loadProducts();
    return () => controller.abort();
  }, [reloadKey]);

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    if (!query) return products;

    return products.filter((product) =>
      `${product.title} ${product.description} ${product.category}`
        .toLocaleLowerCase()
        .includes(query),
    );
  }, [products, search]);

  const availableCategories = useMemo(
    () =>
      Array.from(
        new Set(products.map((product) => product.category.trim() || "Other")),
      ).sort((left, right) => left.localeCompare(right)),
    [products],
  );

  const categoryProducts = useMemo(
    () =>
      filteredProducts.filter(
        (product) =>
          selectedCategory === null ||
          (product.category.trim() || "Other") === selectedCategory,
      ),
    [filteredProducts, selectedCategory],
  );

  const productsByCategory = useMemo(() => {
    const categories = new Map<string, Product[]>();

    for (const product of categoryProducts) {
      const category = product.category.trim() || "Other";
      const categoryProducts = categories.get(category) ?? [];
      categoryProducts.push(product);
      categories.set(category, categoryProducts);
    }

    return Array.from(categories.entries()).sort(([left], [right]) =>
      left.localeCompare(right),
    );
  }, [categoryProducts]);

  return (
    <main className="page-shell">
      <section className="page-heading">
        <div>
          <p className="eyebrow">Our collection</p>
          <h1>Products</h1>
          <p className="muted">
            Explore the catalog and find something you love.
          </p>
        </div>
        <label className="search-field">
          <span className="visually-hidden">Search products</span>
          <input
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search products..."
            type="search"
            value={search}
          />
        </label>
      </section>

      {!isLoading && !error && availableCategories.length > 0 ? (
        <nav aria-label="Product categories" className="category-filters">
          <button
            aria-pressed={selectedCategory === null}
            className="category-filter"
            onClick={() => setSelectedCategory(null)}
            type="button"
          >
            All
          </button>
          {availableCategories.map((category) => (
            <button
              aria-pressed={selectedCategory === category}
              className="category-filter"
              key={category}
              onClick={() => setSelectedCategory(category)}
              type="button"
            >
              {formatCategory(category)}
            </button>
          ))}
        </nav>
      ) : null}

      {isLoading ? (
        <p aria-live="polite" className="status-message">
          Loading products...
        </p>
      ) : error ? (
        <section className="status-card" role="alert">
          <h2>Products couldn&apos;t be loaded</h2>
          <p>{error}</p>
          <button
            className="button button-secondary"
            onClick={() => setReloadKey((key) => key + 1)}
            type="button"
          >
            Try again
          </button>
        </section>
      ) : categoryProducts.length === 0 ? (
        <p className="status-message">
          {products.length === 0
            ? "There are no products to display."
            : selectedCategory
              ? `No products matched "${search}" in ${formatCategory(selectedCategory)}.`
              : `No products matched "${search}".`}
        </p>
      ) : (
        <div className="category-sections">
          {productsByCategory.map(([category, categoryProducts]) => (
            <section className="category-section" key={category}>
              <h2 className="category-heading">
                {formatCategory(category)}
                <span>{categoryProducts.length}</span>
              </h2>
              <div className="product-grid">
                {categoryProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </main>
  );
}
