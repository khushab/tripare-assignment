import { proxyActivities } from '@temporalio/workflow';
// `import type` avoids bundling activity code into the workflow sandbox
import type * as activities from '../activities/supplier.activities';
import type { AggregatedHotel, SupplierHotel } from '../types/hotel';

const { fetchSupplierAHotels, fetchSupplierBHotels } = proxyActivities<typeof activities>({
  startToCloseTimeout: '10s',
  retry: { maximumAttempts: 3 },
});

// Using a Map for O(1) lookups by hotel name during dedup.
// Pure computation is safe inside a workflow (no side effects).
function deduplicateAndPickBest(
  listA: SupplierHotel[],
  listB: SupplierHotel[]
): AggregatedHotel[] {
  const map = new Map<string, AggregatedHotel>();

  for (const hotel of listA) {
    map.set(hotel.name, {
      name: hotel.name,
      price: hotel.price,
      supplier: 'Supplier A',
      commissionPct: hotel.commissionPct,
    });
  }

  for (const hotel of listB) {
    const existing = map.get(hotel.name);
    // Pick Supplier B if it's cheaper OR if the hotel isn't in A at all
    if (!existing || hotel.price < existing.price) {
      map.set(hotel.name, {
        name: hotel.name,
        price: hotel.price,
        supplier: 'Supplier B',
        commissionPct: hotel.commissionPct,
      });
    }
  }

  return Array.from(map.values());
}

export async function hotelSearchWorkflow(city: string): Promise<AggregatedHotel[]> {
  // Call both suppliers in parallel — this is the core Temporal orchestration
  const [listA, listB] = await Promise.all([
    fetchSupplierAHotels(city),
    fetchSupplierBHotels(city),
  ]);

  return deduplicateAndPickBest(listA, listB);
}
