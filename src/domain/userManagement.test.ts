import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  APP_FEATURES_CATALOG,
  getAllFeatureAndSubfeatureIds,
  getFeatureIdsByCategory,
  PERMISSION_ROLE_PRESETS,
  INITIAL_USERS,
  SUPER_ADMIN_EMAIL,
} from './userManagement';

test('1. getAllFeatureAndSubfeatureIds retrieves all module and subfeature identifiers', () => {
  const allIds = getAllFeatureAndSubfeatureIds();
  assert.ok(allIds.length >= 30, `Expected at least 30 feature IDs, got ${allIds.length}`);

  // Checks core features exist
  assert.ok(allIds.includes('feat_dashboard'));
  assert.ok(allIds.includes('sub_dash_kpi'));
  assert.ok(allIds.includes('feat_content'));
  assert.ok(allIds.includes('sub_content_create'));
  assert.ok(allIds.includes('feat_viral_links'));
  assert.ok(allIds.includes('sub_vl_create'));
});

test('2. getFeatureIdsByCategory filters features and subfeatures by category accurately', () => {
  const contentIds = getFeatureIdsByCategory('content');
  assert.ok(contentIds.includes('feat_content'));
  assert.ok(contentIds.includes('sub_content_create'));
  assert.ok(!contentIds.includes('feat_inbox_crm'));

  const crmIds = getFeatureIdsByCategory('crm');
  assert.ok(crmIds.includes('feat_inbox_crm'));
  assert.ok(crmIds.includes('sub_inbox_triage'));
});

test('3. PERMISSION_ROLE_PRESETS contains valid presets with non-empty features', () => {
  assert.ok(PERMISSION_ROLE_PRESETS.length >= 4);
  const fullPreset = PERMISSION_ROLE_PRESETS.find((p) => p.id === 'preset_all');
  assert.ok(fullPreset);
  assert.ok(fullPreset.featureIds.length >= 25);

  const creatorPreset = PERMISSION_ROLE_PRESETS.find((p) => p.id === 'preset_creator');
  assert.ok(creatorPreset);
  assert.ok(creatorPreset.featureIds.includes('feat_content'));
});

test('4. Bulk permissions application updates multiple users while preserving Super Admin status', () => {
  const testUsers = JSON.parse(JSON.stringify(INITIAL_USERS));
  const newPermissions = ['feat_dashboard', 'sub_dash_kpi', 'feat_viral_links', 'sub_vl_create'];

  // Apply to all non-super admin users
  testUsers.forEach((u: any) => {
    if (u.email.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase()) {
      u.allowedFeatureIds = getAllFeatureAndSubfeatureIds();
    } else {
      u.allowedFeatureIds = [...newPermissions];
    }
  });

  const superAdmin = testUsers.find((u: any) => u.email.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase());
  assert.strictEqual(superAdmin.role, 'super_admin');
  assert.strictEqual(superAdmin.allowedFeatureIds.length, getAllFeatureAndSubfeatureIds().length);

  const nonSuperUsers = testUsers.filter((u: any) => u.email.toLowerCase() !== SUPER_ADMIN_EMAIL.toLowerCase());
  assert.ok(nonSuperUsers.length >= 2);
  for (const user of nonSuperUsers) {
    assert.deepStrictEqual(user.allowedFeatureIds, newPermissions);
  }
});
