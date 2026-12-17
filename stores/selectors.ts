import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from './store';

export const selectAllProducts = (s: RootState) => s.products.items;
export const selectProductsStatus = (s: RootState) => s.products.status;
export const selectProductsError = (s: RootState) => s.products.error;
export const selectSearch = (s: RootState) => s.products.search;
export const selectCategory = (s: RootState) => s.products.category;
export const selectFavorites = (s: RootState) => s.products.favorites;

// Категории — производное состояние, вычисляется мемоизированно
export const selectCategories = createSelector(
  [selectAllProducts],
  (items) => Array.from(new Set(items.map((p) => p.category))),
);

// Отфильтрованный список — тоже мемоизируется
export const selectFilteredProducts = createSelector(
  [selectAllProducts, selectSearch, selectCategory],
  (items, search, category) => {
    const q = search.trim().toLowerCase();
    return items.filter((p) => {
      if (category && p.category !== category) return false;
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.brand.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  },
);