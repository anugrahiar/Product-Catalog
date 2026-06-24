const express = require('express');
const router = express.Router();
const pool = require('./db');

router.get('/products', async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 20, 100);
    const category = req.query.category || null;
    const cursor   = req.query.cursor   || null;
    const search   = req.query.search   || null;  

    
    const conditions = [];
    const params = [];

    if (category) {
      params.push(category);
      conditions.push(`category = $${params.length}`);
    }

    if (search) {
      params.push(`%${search}%`);
      conditions.push(`name ILIKE $${params.length}`);  
    }

    if (cursor) {
      const [cursorTime, cursorId] = cursor.split(',');
      params.push(cursorTime);
      params.push(parseInt(cursorId));
      conditions.push(`(created_at, id) < ($${params.length - 1}::timestamptz, $${params.length}::int)`);
    }

    const where = conditions.length > 0 ? 'WHERE ' + conditions.join(' AND ') : '';

    
    const countConditions = [];
    const countParams = [];

    if (category) {
      countParams.push(category);
      countConditions.push(`category = $${countParams.length}`);
    }

    if (search) {
      countParams.push(`%${search}%`);
      countConditions.push(`name ILIKE $${countParams.length}`);
    }

    const countWhere = countConditions.length > 0 ? 'WHERE ' + countConditions.join(' AND ') : '';

    params.push(limit);

    const query = `
      SELECT id, name, category, price, created_at, updated_at
      FROM products
      ${where}
      ORDER BY created_at DESC, id DESC
      LIMIT $${params.length}
    `;

    const countQuery = `SELECT COUNT(*) FROM products ${countWhere}`;

    const [result, countResult] = await Promise.all([
      pool.query(query, params),
      pool.query(countQuery, countParams)
    ]);

    const products = result.rows;
    const total = parseInt(countResult.rows[0].count);

    let nextCursor = null;
    if (products.length === limit) {
      const last = products[products.length - 1];
      nextCursor = `${last.created_at.toISOString()},${last.id}`;
    }

    res.json({
      data: products,
      nextCursor,
      hasMore: nextCursor !== null,
      total
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.get('/categories', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT DISTINCT category FROM products ORDER BY category`
    );
    res.json(result.rows.map(r => r.category));
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;