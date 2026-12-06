import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');

test('all TEMPEST modules are registered', async () => {
  const source = await read('../src/routes.js');
  for (const id of ['overview','earth','radar','satellite','wind','storms','forecast','atmosphere','lightning','alerts','field','climate','archive','settings']) {
    assert.match(source, new RegExp("id:'" + id + "'"));
  }
});

test('the application has all eight language resources', async () => {
  const source = await read('../src/i18n.js');
  for (const code of ['en','id','es','fr','de','pt','ja','zh']) assert.match(source, new RegExp('const ' + code + ' ='));
});

test('map and visualization engines are declared', async () => {
  const pkg = JSON.parse(await read('../package.json'));
  for (const name of ['cesium','maplibre-gl','echarts','i18next']) assert.ok(pkg.dependencies[name], name + ' missing');
  assert.ok(pkg.devDependencies.vite);
});

test('static hosting uses a relative asset base', async () => {
  const config = await read('../vite.config.js');
  assert.match(config, /base:\s*['"]\.\/['"]/);
});
