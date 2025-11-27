
import express from 'express';
import morgan from 'morgan';
import cors from 'cors';
import dotenv from 'dotenv';

import { router as usersRouter } from './routes/users.routes.js';
import { router as citiesRouter } from './routes/cities.routes.js';
import { router as hotelsRouter } from './routes/hotels.routes.js';
import { router as imagesRouter } from './routes/images.routes.js';
import { router as bookingsRouter } from './routes/bookings.routes.js';
import { router as reviewsRouter } from './routes/reviews.routes.js';

dotenv.config();

export const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.get('/', (req, res) => {
  res.json({ ok: true, message: 'Booking app API' });
});

app.use('/users', usersRouter);
app.use('/cities', citiesRouter);
app.use('/hotels', hotelsRouter);
app.use('/images', imagesRouter);
app.use('/bookings', bookingsRouter);
app.use('/reviews', reviewsRouter);

app.use((err, req, res, next) => {
  console.error(err);
  if (res.headersSent) return next(err);
  res.status(500).json({ message: err.message || 'Internal server error' });
});
