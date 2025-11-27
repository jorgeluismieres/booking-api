
import { pool } from '../db.js';

export async function listBookings(req, res, next) {
  try {
    const userId = req.user.id;
    const { rows } = await pool.query(
      `SELECT id, check_in AS "checkIn", check_out AS "checkOut",
              user_id AS "userId", hotel_id AS "hotelId"
       FROM bookings
       WHERE user_id = $1
       ORDER BY id`,
      [userId]
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
}

export async function createBooking(req, res, next) {
  try {
    const userId = req.user.id;
    const { checkIn, checkOut, hotelId } = req.body;
    if (!checkIn || !checkOut || !hotelId) {
      return res.status(400).json({ message: 'Missing fields' });
    }
    const { rows } = await pool.query(
      `INSERT INTO bookings (check_in, check_out, user_id, hotel_id)
       VALUES ($1, $2, $3, $4)
       RETURNING id, check_in AS "checkIn", check_out AS "checkOut",
                 user_id AS "userId", hotel_id AS "hotelId"`,
      [checkIn, checkOut, userId, hotelId]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
}

export async function updateBooking(req, res, next) {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const { checkIn, checkOut } = req.body;

    const { rows } = await pool.query(
      `UPDATE bookings
       SET check_in = COALESCE($1, check_in),
           check_out = COALESCE($2, check_out)
       WHERE id = $3 AND user_id = $4
       RETURNING id, check_in AS "checkIn", check_out AS "checkOut",
                 user_id AS "userId", hotel_id AS "hotelId"`,
      [checkIn, checkOut, id, userId]
    );
    const booking = rows[0];
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    res.json(booking);
  } catch (err) {
    next(err);
  }
}

export async function deleteBooking(req, res, next) {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const { rowCount } = await pool.query(
      'DELETE FROM bookings WHERE id = $1 AND user_id = $2',
      [id, userId]
    );
    if (!rowCount) return res.status(404).json({ message: 'Booking not found' });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
