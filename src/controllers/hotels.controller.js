
import { pool } from '../db.js';

export async function listHotels(req, res, next) {
  try {
    const { cityId, name } = req.query;
    const filters = [];
    const values = [];
    let idx = 1;

    if (cityId) {
      filters.push(`city_id = $${idx++}`);
      values.push(cityId);
    }
    if (name) {
      filters.push(`LOWER(name) LIKE LOWER('%' || $${idx++} || '%')`);
      values.push(name);
    }

    const where = filters.length ? `WHERE ${filters.join(' AND ')}` : '';

    const query = `
      SELECT
        h.id,
        h.name,
        h.description,
        h.price,
        h.address,
        h.lat,
        h.lon,
        h.city_id AS "cityId",
        COALESCE(AVG(r.rating), 0)::numeric(10,2) AS average
      FROM hotels h
      LEFT JOIN reviews r ON r.hotel_id = h.id
      ${where}
      GROUP BY h.id
      ORDER BY h.id
    `;

    const { rows } = await pool.query(query, values);
    res.json(rows);
  } catch (err) {
    next(err);
  }
}

export async function getHotelById(req, res, next) {
  try {
    const { id } = req.params;
    const { rows } = await pool.query(
      `
      SELECT
        h.id,
        h.name,
        h.description,
        h.price,
        h.address,
        h.lat,
        h.lon,
        h.city_id AS "cityId",
        COALESCE(AVG(r.rating), 0)::numeric(10,2) AS average
      FROM hotels h
      LEFT JOIN reviews r ON r.hotel_id = h.id
      WHERE h.id = $1
      GROUP BY h.id
      `,
      [id]
    );
    const hotel = rows[0];
    if (!hotel) return res.status(404).json({ message: 'Hotel not found' });
    res.json(hotel);
  } catch (err) {
    next(err);
  }
}

export async function createHotel(req, res, next) {
  try {
    const { name, description, price, address, lat, lon, cityId } = req.body;
    if (!name || !price || !address || !cityId) {
      return res.status(400).json({ message: 'Missing fields' });
    }
    const { rows } = await pool.query(
      `INSERT INTO hotels (name, description, price, address, lat, lon, city_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, name, description, price, address, lat, lon, city_id AS "cityId"`,
      [name, description || null, price, address, lat || null, lon || null, cityId]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
}

export async function updateHotel(req, res, next) {
  try {
    const { id } = req.params;
    const { name, description, price, address, lat, lon, cityId } = req.body;
    const { rows } = await pool.query(
      `UPDATE hotels
       SET name = COALESCE($1, name),
           description = COALESCE($2, description),
           price = COALESCE($3, price),
           address = COALESCE($4, address),
           lat = COALESCE($5, lat),
           lon = COALESCE($6, lon),
           city_id = COALESCE($7, city_id)
       WHERE id = $8
       RETURNING id, name, description, price, address, lat, lon, city_id AS "cityId"`,
      [name, description, price, address, lat, lon, cityId, id]
    );
    if (!rows[0]) return res.status(404).json({ message: 'Hotel not found' });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
}

export async function deleteHotel(req, res, next) {
  try {
    const { id } = req.params;
    const { rowCount } = await pool.query('DELETE FROM hotels WHERE id = $1', [id]);
    if (!rowCount) return res.status(404).json({ message: 'Hotel not found' });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
