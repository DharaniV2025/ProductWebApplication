"use client";

import Image from "next/image";
import Link from "next/link";
import {
  clearCart,
  decreaseQuantity,
  increaseQuantity,
  removeFromCart,
} from "@/features/cart/cartSlice";
import { formatPrice } from "@/lib/formatPrice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectCartSummary } from "@/store/cartSelectors";

export default function CartPage() {
  const dispatch = useAppDispatch();
  const items = useAppSelector((state) => state.cart.items);
  const { totalQuantity, totalAmount } = useAppSelector(selectCartSummary);

  return (
    <main className="page-shell">
      <section className="page-heading">
        <div>
          <p className="eyebrow">Your selection</p>
          <h1>Your cart</h1>
          <p className="muted">
            {totalQuantity} {totalQuantity === 1 ? "item" : "items"}
          </p>
        </div>
        {items.length > 0 ? (
          <button
            className="button button-secondary"
            onClick={() => dispatch(clearCart())}
            type="button"
          >
            Clear cart
          </button>
        ) : null}
      </section>

      {items.length === 0 ? (
        <section className="status-card">
          <h2>Your cart is empty</h2>
          <p className="muted">Add a product to see it here.</p>
          <Link className="button" href="/products">
            Browse products
          </Link>
        </section>
      ) : (
        <div className="cart-layout">
          <ul className="cart-list">
            {items.map(({ product, quantity }) => (
              <li className="cart-item" key={product.id}>
                <div className="cart-image-wrap">
                  <Image
                    alt={product.title}
                    className="cart-image"
                    fill
                    sizes="100px"
                    src={product.image}
                    unoptimized
                  />
                </div>
                <div className="cart-item-info">
                  <h2>
                    <Link href={`/products/${product.id}`}>{product.title}</Link>
                  </h2>
                  <p>{formatPrice(product.price)} each</p>
                  <div
                    aria-label={`Quantity for ${product.title}`}
                    className="quantity-control"
                  >
                    <button
                      aria-label={`Decrease ${product.title} quantity`}
                      onClick={() => dispatch(decreaseQuantity(product.id))}
                      type="button"
                    >
                      −
                    </button>
                    <span>{quantity}</span>
                    <button
                      aria-label={`Increase ${product.title} quantity`}
                      onClick={() => dispatch(increaseQuantity(product.id))}
                      type="button"
                    >
                      +
                    </button>
                  </div>
                </div>
                <div className="cart-item-total">
                  <strong>{formatPrice(product.price * quantity)}</strong>
                  <button
                    className="remove-button"
                    onClick={() => dispatch(removeFromCart(product.id))}
                    type="button"
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <aside aria-label="Order summary" className="cart-summary">
            <h2>Order summary</h2>
            <p>
              <span>Total items</span>
              <strong>{totalQuantity}</strong>
            </p>
            <p className="summary-total">
              <span>Total</span>
              <strong>{formatPrice(totalAmount)}</strong>
            </p>
            <Link className="button" href="/products">
              Continue shopping
            </Link>
          </aside>
        </div>
      )}
    </main>
  );
}
