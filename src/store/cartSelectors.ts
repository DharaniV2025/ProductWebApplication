import { createSelector } from "@reduxjs/toolkit";
import type { RootState } from "@/store/store";

const selectCartItems = (state: RootState) => state.cart.items;

export const selectCartSummary = createSelector([selectCartItems], (items) =>
  items.reduce(
    (summary, item) => ({
      totalQuantity: summary.totalQuantity + item.quantity,
      totalAmount: summary.totalAmount + item.product.price * item.quantity,
    }),
    { totalQuantity: 0, totalAmount: 0 },
  ),
);
