/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Data directory at workspace root
const DATA_DIR = path.resolve(__dirname, '../../data/db');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

/**
 * Loads JSON data from file or falls back to seed data if not present.
 */
export function loadJsonDb<T>(fileName: string, fallbackData: T): T {
  ensureDataDir();
  const filePath = path.join(DATA_DIR, fileName);
  try {
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf-8');
      if (content.trim()) {
        const parsed = JSON.parse(content) as T;
        return parsed;
      }
    }
  } catch (err) {
    console.warn(`[storageDb] Failed to read ${fileName}, using fallback data:`, err);
  }

  // Write fallback to disk so file exists
  saveJsonDb(fileName, fallbackData);
  return JSON.parse(JSON.stringify(fallbackData));
}

/**
 * Saves JSON data to file synchronously with safe atomic write.
 */
export function saveJsonDb<T>(fileName: string, data: T): void {
  try {
    ensureDataDir();
    const filePath = path.join(DATA_DIR, fileName);
    const tempPath = `${filePath}.tmp_${Date.now()}`;
    const serialized = JSON.stringify(data, null, 2);

    fs.writeFileSync(tempPath, serialized, 'utf-8');
    fs.renameSync(tempPath, filePath);
  } catch (err) {
    console.error(`[storageDb] Failed to save ${fileName}:`, err);
  }
}
