"use client";

import {
  addToCart,
  decreaseQuantity,
  increaseQuantity,
} from "@/features/cart/cartSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import type { Product } from "@/types/product";

interface ProductCartControlProps {
  product: Product;
  compact?: boolean;
}

export function ProductCartControl({
  product,
  compact = false,
}: ProductCartControlProps) {
  const dispatch = useAppDispatch();
  const quantity = useAppSelector(
    (state) =>
      state.cart.items.find((item) => item.product.id === product.id)
        ?.quantity ?? 0,
  );

  if (quantity === 0) {
    return (
      <button
        className={`button${compact ? " button-small" : ""}`}
        onClick={() => dispatch(addToCart(product))}
        type="button"
      >
        Add to cart
      </button>
    );
  }

  return (
    <div
      aria-label={`Quantity for ${product.title}`}
      className={`quantity-control product-quantity-control${compact ? " product-quantity-control-compact" : ""}`}
    >
      <button
        aria-label={`Decrease ${product.title} quantity`}
        onClick={() => dispatch(decreaseQuantity(product.id))}
        type="button"
      >
        −
      </button>
      <output aria-live="polite">{quantity}</output>
      <button
        aria-label={`Increase ${product.title} quantity`}
        onClick={() => dispatch(increaseQuantity(product.id))}
        type="button"
      >
        +
      </button>
    </div>
  );
}
