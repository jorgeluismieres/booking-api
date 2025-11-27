
import { pool } from '../db.js';

export async function getCities(req, res, next) {
  try {
    const { rows } = await pool.query(
      'SELECT id, name, country, country_id AS "countryId" FROM cities ORDER BY id'
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
}

export async function createCity(req, res, next) {
  try {
    const { name, country, countryId } = req.body;
    if (!name || !country || !countryId) {
      return res.status(400).json({ message: 'Missing fields' });
    }
    const { rows } = await pool.query(
      `INSERT INTO cities (name, country, country_id)
       VALUES ($1, $2, $3)
       RETURNING id, name, country, country_id AS "countryId"`,
      [name, country, countryId]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
}

export async function updateCity(req, res, next) {
  try {
    const { id } = req.params;
    const { name, country, countryId } = req.body;
    const { rows } = await pool.query(
      `UPDATE cities
       SET name = COALESCE($1, name),
           country = COALESCE($2, country),
           country_id = COALESCE($3, country_id)
       WHERE id = $4
       RETURNING id, name, country, country_id AS "countryId"`,
      [name, country, countryId, id]
    );
    if (!rows[0]) return res.status(404).json({ message: 'City not found' });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
}

export async function deleteCity(req, res, next) {
  try {
    const { id } = req.params;
    const { rowCount } = await pool.query('DELETE FROM cities WHERE id = $1', [id]);
    if (!rowCount) return res.status(404).json({ message: 'City not found' });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
