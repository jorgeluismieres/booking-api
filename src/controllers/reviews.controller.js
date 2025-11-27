
import { pool } from '../db.js';

export async function listReviews(req, res, next) {
  try {
    const { hotelId, offset = 0, perPage = 10 } = req.query;
    const filters = [];
    const values = [];
    let idx = 1;

    if (hotelId) {
      filters.push(`hotel_id = $${idx++}`);
      values.push(hotelId);
    }

    const where = filters.length ? `WHERE ${filters.join(' AND ')}` : '';
    values.push(perPage);
    values.push(offset);

    const query = `
      SELECT id, rating, comment, user_id AS "userId", hotel_id AS "hotelId"
      FROM reviews
      ${where}
      ORDER BY id
      LIMIT $${idx++}
      OFFSET $${idx}
    `;

    const { rows } = await pool.query(query, values);
    res.json(rows);
  } catch (err) {
    next(err);
  }
}

export async function createReview(req, res, next) {
  try {
    const userId = req.user.id;
    const { rating, comment, hotelId } = req.body;
    if (!rating || !hotelId) {
      return res.status(400).json({ message: 'Missing fields' });
    }
    const { rows } = await pool.query(
      `INSERT INTO reviews (rating, comment, user_id, hotel_id)
       VALUES ($1, $2, $3, $4)
       RETURNING id, rating, comment, user_id AS "userId", hotel_id AS "hotelId"`,
      [rating, comment || null, userId, hotelId]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
}

export async function updateReview(req, res, next) {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const { rating, comment } = req.body;

    const { rows } = await pool.query(
      `UPDATE reviews
       SET rating = COALESCE($1, rating),
           comment = COALESCE($2, comment)
       WHERE id = $3 AND user_id = $4
       RETURNING id, rating, comment, user_id AS "userId", hotel_id AS "hotelId"`,
      [rating, comment, id, userId]
    );
    const review = rows[0];
    if (!review) return res.status(404).json({ message: 'Review not found' });
    res.json(review);
  } catch (err) {
    next(err);
  }
}

export async function deleteReview(req, res, next) {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const { rowCount } = await pool.query(
      'DELETE FROM reviews WHERE id = $1 AND user_id = $2',
      [id, userId]
    );
    if (!rowCount) return res.status(404).json({ message: 'Review not found' });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
