import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { loadJsonDb, saveJsonDb } from './storageDb';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const TEST_FILE = 'test_persistence.json';
const TEST_PATH = path.resolve(__dirname, '../../data/db', TEST_FILE);

test('1. saveJsonDb writes valid JSON to disk and loadJsonDb reads it back', () => {
  const sampleData = {
    testId: 'link_persist_123',
    title: 'Test Link Persistence',
    clicks: 42,
  };

  saveJsonDb(TEST_FILE, sampleData);
  assert.ok(fs.existsSync(TEST_PATH));

  const loaded = loadJsonDb(TEST_FILE, { testId: 'fallback' });
  assert.deepStrictEqual(loaded, sampleData);

  // Clean up test file
  try {
    fs.unlinkSync(TEST_PATH);
  } catch (_e) {}
});

test('2. loadJsonDb uses fallback data if file does not exist', () => {
  const fallback = { status: 'fallback_ok' };
  const result = loadJsonDb('non_existent_file_9999.json', fallback);
  assert.deepStrictEqual(result, fallback);

  // Clean up auto-created file
  const nonExistentPath = path.resolve(__dirname, '../../data/db', 'non_existent_file_9999.json');
  try {
    fs.unlinkSync(nonExistentPath);
  } catch (_e) {}
});
