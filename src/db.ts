import { openDB } from "idb";
import type { DBSchema } from "idb";

interface Entry {
  id?: number;
  text: string;
  timestamp: string;
  synced: boolean;
  category: string;
}

interface MyDB extends DBSchema {
  entries: {
    key: number;
    value: Entry;
  };
}

const DB_NAME = "my-pwa-db";
const STORE_NAME = "entries";
const DB_VERSION = 1; // Versión simple

// Versión ultra-simplificada sin migraciones complejas
export const dbPromise = openDB<MyDB>(DB_NAME, DB_VERSION, {
  upgrade(db) {
    // Crear el object store si no existe
    if (!db.objectStoreNames.contains(STORE_NAME)) {
      db.createObjectStore(STORE_NAME, {
        keyPath: "id",
        autoIncrement: true,
      });
    }
  },
});

export const saveEntry = async (entry: { text: string; category?: string }): Promise<number> => {
  const db = await dbPromise;
  const fullEntry: Entry = {
    text: entry.text,
    timestamp: new Date().toISOString(),
    synced: false,
    category: entry.category || "general"
  };
  return db.add(STORE_NAME, fullEntry);
};

export const getEntries = async (): Promise<Entry[]> => {
  const db = await dbPromise;
  return db.getAll(STORE_NAME);
};

export const getUnsyncedEntries = async (): Promise<Entry[]> => {
  const allEntries = await getEntries();
  return allEntries.filter(entry => !entry.synced);
};

export const markEntryAsSynced = async (id: number): Promise<void> => {
  const db = await dbPromise;
  const entry = await db.get(STORE_NAME, id);
  if (entry) {
    entry.synced = true;
    await db.put(STORE_NAME, entry);
  }
};

export const deleteEntry = async (id: number): Promise<void> => {
  const db = await dbPromise;
  return db.delete(STORE_NAME, id);
};

export const clearEntries = async (): Promise<void> => {
  const db = await dbPromise;
  return db.clear(STORE_NAME);
};

export const initDB = async (): Promise<void> => {
  await dbPromise;
  console.log('✅ Base de datos lista');
};