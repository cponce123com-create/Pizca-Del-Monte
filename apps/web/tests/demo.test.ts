import { NextRequest } from 'next/server';
import { GET as list } from '../src/app/api/products/route';
import { GET as detail } from '../src/app/api/products/[slug]/route';
import { isDemoMode } from '../src/lib/demo-mode';
import { demoProducts } from '../src/lib/demo-products';

jest.mock('@pizca/database', () => ({ prisma: { product: { findMany: jest.fn(), count: jest.fn(), findFirst: jest.fn() } } }));
const request = (query = '') => new NextRequest(`http://localhost/api/products${query}`);
beforeEach(() => { delete process.env.DATABASE_URL; delete process.env.DEMO_MODE; });

test('sin base de datos entrega el catálogo demo completo con fichas y galerías', async () => {
  expect(isDemoMode()).toBe(true);
  expect(demoProducts.length).toBeGreaterThanOrEqual(60);
  expect(demoProducts.every(p => p.description.length >= 300 && p.media.length >= 3 && p.media.every(image => image.url && image.alt) && p.demoDetails?.pairings.length >= 3)).toBe(true);
  const response = await list(request('?limit=100'));
  const data = await response.json();
  expect(response.status).toBe(200);
  expect(data.isDemo).toBe(true);
  expect(data.pagination.total).toBe(demoProducts.length);
  expect(new Set(data.products.map(p => p.slug)).size).toBe(demoProducts.length);
  const product = await detail(request(), { params: Promise.resolve({ slug: data.products[0].slug }) });
  expect((await product.json()).isDemo).toBe(true);
  expect((await detail(request(), { params: Promise.resolve({ slug: 'no-existe' }) })).status).toBe(404);
});

test('búsqueda, categorías y orden se aplican en modo demo', async () => {
  const result = await (await list(request('?category=sales-gourmet&sort=price_asc&limit=100'))).json();
  expect(result.pagination.total).toBe(demoProducts.filter(p => p.categories[0].slug === 'sales-gourmet').length);
  expect(result.products.every(p => p.categories[0].slug === 'sales-gourmet')).toBe(true);
  expect(result.products.map(p => p.basePrice)).toEqual([...result.products.map(p => p.basePrice)].sort((a, b) => a - b));
  const search = await (await list(request('?search=charapita'))).json();
  expect(search.products[0].slug).toBe('aji-charapita');
});

test('no se muestra demo automáticamente al configurar una base', () => {
  process.env.DATABASE_URL = 'postgresql://example';
  expect(isDemoMode()).toBe(false);
  process.env.DEMO_MODE = 'true';
  expect(isDemoMode()).toBe(true);
});


test('autocompletado encuentra tildes omitidas y prioriza nombres que comienzan con las letras', async () => {
  const response = await list(request('?search=aji&limit=100'));
  const data = await response.json();
  expect(data.products.some(product => product.slug === 'aji-charapita')).toBe(true);
  expect(data.products.every(product => `${product.name} ${product.shortDescription}`.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().includes('aji'))).toBe(true);
  const salts = await (await list(request('?search=sal&limit=100'))).json();
  expect(salts.products[0].name).toMatch(/^Sal /);
  const accent = await (await list(request('?search=CH%C3%81RAPIT%C3%81'))).json();
  expect(accent.products.length).toBeGreaterThanOrEqual(1);
  expect(accent.products[0].slug).toBe('aji-charapita');
});
