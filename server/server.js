require('dotenv').config({ quiet: true });

const express = require('express');
const cors = require('cors');
const connectToDatabase = require('./config/database');
const dishRouter = require('./routes/dishRoutes');
const orderRouter = require('./routes/orderRoutes');
const { rejectUnknownRoute, sendErrorResponse } = require('./middleware/errorHandlers');

const PORT = 4000;
const allowedOrigins = (process.env.CLIENT_ORIGIN ?? 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim());

const app = express();

app.use(cors({ origin: allowedOrigins }));
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/dishes', dishRouter);
app.use('/api/orders', orderRouter);
app.use(rejectUnknownRoute);
app.use(sendErrorResponse);

connectToDatabase(process.env.MONGODB_URI)
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Sitar Take-Away API running on http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error(`Could not start the server: ${error.message}`);
    process.exit(1);
  });
