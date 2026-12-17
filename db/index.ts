import * as SQLite from 'expo-sqlite';
import type { EventSubscription } from 'expo-modules-core';

const DB_NAME = 'shop.db';
const LATEST_VERSION = 1;

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

export function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = openAndMigrate();
  }
  return dbPromise;
}

async function openAndMigrate(): Promise<SQLite.SQLiteDatabase> {
  const db = await SQLite.openDatabaseAsync(DB_NAME, {
    // включает события изменения таблиц — нужно для реактивности
    enableChangeListener: true,
  });

  await db.execAsync('PRAGMA journal_mode = WAL;');
  await db.execAsync('PRAGMA foreign_keys = ON;');

  await migrate(db);
  return db;
}

async function migrate(db: SQLite.SQLiteDatabase): Promise<void> {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const current = row?.user_version ?? 0;

  if (current >= LATEST_VERSION) return;

  // Миграция 1: начальная схема
  if (current < 1) {
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS products (
        id          TEXT PRIMARY KEY NOT NULL,
        name        TEXT NOT NULL,
        category    TEXT NOT NULL DEFAULT '',
        brand       TEXT NOT NULL DEFAULT '',
        price       INTEGER NOT NULL,
        stock       INTEGER NOT NULL DEFAULT 0,
        description TEXT NOT NULL DEFAULT '',
        image_url   TEXT NOT NULL DEFAULT ''
      );

      CREATE TABLE IF NOT EXISTS cart_items (
        product_id TEXT PRIMARY KEY NOT NULL,
        quantity   INTEGER NOT NULL DEFAULT 1,
        FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
      );

      CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
    `);
  }

  // Версия записывается последней: если что-то упадёт — миграция повторится
  await db.execAsync(`PRAGMA user_version = ${LATEST_VERSION}`);
}

// ---------- Реактивность ----------

type Listener = () => void;
const listeners = new Set<Listener>();

export function subscribeToChanges(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function notifyChanges(): void {
  listeners.forEach((l) => {
    try {
      l();
    } catch (e) {
      console.warn('DB listener error:', e);
    }
  });
}

// Однажды подключаем нативный листенер: любое изменение таблицы
// вызывает все подписанные функции

let changeSubscription: EventSubscription | null = null;

export async function attachChangeListener(): Promise<void> {
    if (changeSubscription) return;
  
    await getDb(); // убедиться, что база открыта с enableChangeListener: true
  
    changeSubscription = SQLite.addDatabaseChangeListener(() => {
      notifyChanges();
    });
  }