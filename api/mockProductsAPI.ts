import * as Network from 'expo-network';
import data from '../mocks/products.json';
import { Product } from '../types/product';
import { getDb } from '../db/index';

const DELAY_MS = 600;
const delay = (ms: number) => new Promise<void>((res) => setTimeout(res, ms));

type ProductRow = {
  id: string;
  name: string;
  category: string;
  brand: string;
  price: number;
  stock: number;
  description: string;
  image_url: string;
};

async function isInternetAvailable(): Promise<boolean> {
  try {
    const state = await Network.getNetworkStateAsync();
    return !!(state.isConnected && state.isInternetReachable);
  } catch {
    return false;
  }
}

async function saveProductsToDb(items: Product[]): Promise<void> {
  try {
    const db = await getDb();

    await db.withTransactionAsync(async () => {
      await db.execAsync('DELETE FROM products');

      const stmt = await db.prepareAsync(
        `INSERT INTO products (id, name, category, brand, price, stock, description, image_url)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      );

      try {
        for (const p of items) {
          await stmt.executeAsync([
            p.id,
            p.name,
            p.category,
            p.brand,
            p.price,
            p.stock,
            p.description,
            p.image_url,
          ]);
        }
      } finally {
        await stmt.finalizeAsync();
      }
    });
  } catch (err) {
    console.log(err);
  }
}

// Список всех товаров
export async function fetchProducts(): Promise<Product[]> {
  const db = await getDb();
  const productsFromDb = await db.getAllAsync<ProductRow>(
    'SELECT * FROM products',
  );

  const online = await isInternetAvailable();

  if (online) {
    console.log('Сеть есть — обновляем из mock API');
    try {
      await delay(DELAY_MS);
      const products = data.stationery as Product[];
      await saveProductsToDb(products);
      return products;
    } catch (err) {
      console.warn('Ошибка сети, отдаём локальные данные', err);
      if (productsFromDb.length > 0) return productsFromDb;
      throw err;
    }
  }

  console.log('Сети нет — данные из SQLite');
  return productsFromDb;
}

// Один товар по id (вернёт undefined, если не найден)
export async function fetchProductById(
  id: string,
): Promise<Product | undefined> {
  const db = await getDb();

  // 1. Сначала ищем в БД
  const local = await db.getFirstAsync<ProductRow>(
    'SELECT * FROM products WHERE id = ?',
    [id],
  );
  if (local) return local;

  // 2. Если нет и интернета нет — товар недоступен
  const online = await isInternetAvailable();
  if (!online) return undefined;

  // 3. Идём в «сеть»
  await delay(DELAY_MS);
  const remote = (data.stationery as Product[]).find((p) => p.id === id);
  if (!remote) return undefined;

  // 4. Нашли — сохраняем в БД на будущее
  try {
    await db.runAsync(
      `INSERT OR REPLACE INTO products (id, name, category, brand, price, stock, description, image_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        remote.id,
        remote.name,
        remote.category,
        remote.brand,
        remote.price,
        remote.stock,
        remote.description,
        remote.image_url,
      ],
    );
  } catch (err) {
    console.log(err);
  }

  return remote;
}