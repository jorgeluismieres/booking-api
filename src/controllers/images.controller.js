
import { pool } from '../db.js';

export async function listImages(req, res, next) {
  try {
    const { rows } = await pool.query(
      'SELECT id, url, hotel_id AS "hotelId" FROM images ORDER BY id'
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
}

export async function createImage(req, res, next) {
  try {
    const { url, hotelId } = req.body;
    if (!url || !hotelId) {
      return res.status(400).json({ message: 'Missing fields' });
    }
    const { rows } = await pool.query(
      `INSERT INTO images (url, hotel_id)
       VALUES ($1, $2)
       RETURNING id, url, hotel_id AS "hotelId"`,
      [url, hotelId]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
}

export async function deleteImage(req, res, next) {
  try {
    const { id } = req.params;
    const { rowCount } = await pool.query('DELETE FROM images WHERE id = $1', [id]);
    if (!rowCount) return res.status(404).json({ message: 'Image not found' });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
