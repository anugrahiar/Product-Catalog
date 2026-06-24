require('dotenv').config();
const pool = require('../src/db');

const CATEGORIES = ['Electronics', 'Clothing', 'Books', 'Home', 'Sports', 'Toys', 'Food', 'Beauty'];
const BATCH_SIZE = 5000;
const TOTAL = 200000;

async function createTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS products (
      id          SERIAL PRIMARY KEY,
      name        TEXT NOT NULL,
      category    TEXT NOT NULL,
      price       NUMERIC(10, 2) NOT NULL,
      created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  
  await pool.query(`
    CREATE INDEX IF NOT EXISTS idx_products_created_at_id
    ON products (created_at DESC, id DESC);
  `);

  await pool.query(`
    CREATE INDEX IF NOT EXISTS idx_products_category_created_at_id
    ON products (category, created_at DESC, id DESC);
  `);

  console.log('Table and indexes created.');
}

async function seedBatch(batchNumber) {
  const values = [];
  const params = [];
  let paramCount = 1;

  for (let i = 0; i < BATCH_SIZE; i++) {
    const category = CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)];
    const price = (Math.random() * 990 + 10).toFixed(2);
    const adjectives = ['Wireless','Portable','Smart','Vintage','Organic','Premium','Compact','Heavy Duty','Slim','Eco'];
const productNames = ['Headphones','Shirt','Novel','Lamp','Football','Teddy Bear','Pasta','Lipstick','Laptop','Watch','Jacket','Cookbook','Chair','Yoga Mat','Action Figure','Coffee','Perfume','Tablet','Sneakers','Blender'];
const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
const noun = productNames[Math.floor(Math.random() * productNames.length)];
const name = `${adj} ${noun} ${batchNumber * BATCH_SIZE + i}`;
    
  
    const daysAgo = Math.floor(Math.random() * 730);
    const createdAt = new Date(Date.now() - daysAgo * 86400000).toISOString();

    values.push(`($${paramCount++}, $${paramCount++}, $${paramCount++}, $${paramCount++}, $${paramCount++})`);
    params.push(name, category, price, createdAt, createdAt);
  }

  const query = `
    INSERT INTO products (name, category, price, created_at, updated_at)
    VALUES ${values.join(', ')}
  `;

  await pool.query(query, params);
}

async function seed() {
  await createTable();
  
  const batches = TOTAL / BATCH_SIZE;
  console.log(`Seeding ${TOTAL} products in ${batches} batches of ${BATCH_SIZE}...`);
  
  for (let i = 0; i < batches; i++) {
    await seedBatch(i);
    console.log(`  Batch ${i + 1}/${batches} done`);
  }

  console.log('Seeding complete!');
  await pool.end();
}

seed().catch(err => {
  console.error(err);
  process.exit(1);
});