#!/usr/bin/env node
// İçerik dosyalarını (src/content/*.json) kontrol eder: benzersiz id'ler, geçerli kategori,
// zorunlu alanlar ve YouTube kimliği biçimi. Kullanım: npm run validate-content
const path = require('path');
const root = path.join(__dirname, '..', 'src', 'content');
const { categories } = require(path.join(root, 'categories.json'));
const { items } = require(path.join(root, 'items.json'));

const errors = [];
const catIds = new Set();
for (const c of categories) {
  if (!c.id || !/^[a-z0-9-]+$/.test(c.id)) errors.push(`Kategori id geçersiz: ${c.id}`);
  if (catIds.has(c.id)) errors.push(`Tekrarlanan kategori id: ${c.id}`);
  catIds.add(c.id);
  if (!c.name) errors.push(`Kategori adı eksik: ${c.id}`);
  if (!/^#[0-9A-Fa-f]{6}$/.test(c.color || '')) errors.push(`Renk #RRGGBB olmalı: ${c.id}`);
  if (!Array.isArray(c.keywords)) errors.push(`keywords liste olmalı: ${c.id}`);
}
const required = { quote: ['text'], text: ['title', 'body'], image: ['text', 'imageSeed'], youtube: ['videoId', 'title'] };
const itemIds = new Set();
for (const i of items) {
  if (itemIds.has(i.id)) errors.push(`Tekrarlanan içerik id: ${i.id}`);
  itemIds.add(i.id);
  if (!catIds.has(i.categoryId)) errors.push(`${i.id}: bilinmeyen kategori ${i.categoryId}`);
  const fields = required[i.type];
  if (!fields) errors.push(`${i.id}: bilinmeyen tür ${i.type}`);
  else for (const f of fields) if (!i[f]) errors.push(`${i.id}: ${f} alanı eksik`);
  if (i.type === 'youtube' && !/^[A-Za-z0-9_-]{11}$/.test(i.videoId)) errors.push(`${i.id}: YouTube id geçersiz`);
}
for (const c of categories) {
  if (!items.some((i) => i.categoryId === c.id)) console.warn(`Uyarı: ${c.name} kategorisinde içerik yok`);
}
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`İçerik geçerli: ${categories.length} kategori, ${items.length} içerik.`);
