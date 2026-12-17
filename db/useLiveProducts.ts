import { useEffect, useState } from 'react';
import { Product } from '../types/product';
import { fetchProducts } from '../api/mockProductsAPI';
import { attachChangeListener, subscribeToChanges } from './index';

export function useLiveProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;

    const load = async () => {
      const data = await fetchProducts();
      if (alive) {
        setProducts(data);
        setLoading(false);
      }
    };

    attachChangeListener().then(load);
    const unsubscribe = subscribeToChanges(load);

    return () => {
      alive = false;
      unsubscribe();
    };
  }, []);

  return { products, loading };
}