import { Router } from 'express';
import supplierAHotels from '../data/supplierA.json';
import supplierBHotels from '../data/supplierB.json';

const router = Router();

router.get('/supplierA/hotels', (req, res) => {
  const { city } = req.query;
  const results = city
    ? supplierAHotels.filter((h) => h.city === (city as string).toLowerCase())
    : supplierAHotels;
  res.json(results);
});

router.get('/supplierB/hotels', (req, res) => {
  const { city } = req.query;
  const results = city
    ? supplierBHotels.filter((h) => h.city === (city as string).toLowerCase())
    : supplierBHotels;
  res.json(results);
});

export default router;
