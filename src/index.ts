import express from 'express';
import supplierRoutes from './routes/suppliers';
import hotelRoutes from './routes/hotels';
import healthRoutes from './routes/health';

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;

app.use(supplierRoutes);
app.use(hotelRoutes);
app.use(healthRoutes);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

export default app;
