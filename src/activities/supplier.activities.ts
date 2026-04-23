import { log } from '@temporalio/activity';
import { SupplierHotel } from '../types/hotel';

const BASE_URL = process.env.APP_URL || 'http://localhost:3000';

export async function fetchSupplierAHotels(city: string): Promise<SupplierHotel[]> {
  log.info('Fetching hotels from Supplier A', { city });
  try {
    const res = await fetch(`${BASE_URL}/supplierA/hotels?city=${city}`);
    if (!res.ok) throw new Error(`Error - Supplier A responded with HTTP ${res.status}`);
    const data = await res.json() as SupplierHotel[];
    log.info('Supplier A returned results', { city, count: data.length });
    return data;
  } catch (err) {
    log.error('Error - Supplier A fetch failed', { city, error: (err as Error).message });
    throw err; // Re-throw so Temporal can apply its retry policy
  }
}

export async function fetchSupplierBHotels(city: string): Promise<SupplierHotel[]> {
  log.info('Fetching hotels from Supplier B', { city });
  try {
    const res = await fetch(`${BASE_URL}/supplierB/hotels?city=${city}`);
    if (!res.ok) throw new Error(`Error - Supplier B responded with HTTP ${res.status}`);
    const data = await res.json() as SupplierHotel[];
    log.info('Supplier B returned results', { city, count: data.length });
    return data;
  } catch (err) {
    log.error('Error - Supplier B fetch failed', { city, error: (err as Error).message });
    throw err;
  }
}
