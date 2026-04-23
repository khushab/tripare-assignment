import { Client, Connection } from '@temporalio/client';

export const TASK_QUEUE = 'hotel-search';

// Singleton client — reuse the gRPC connection across requests instead of
// opening a new connection on every HTTP call.
let client: Client | null = null;

export async function getTemporalClient(): Promise<Client> {
  if (client) return client;

  const connection = await Connection.connect({
    address: process.env.TEMPORAL_ADDRESS || 'localhost:7233',
  });

  client = new Client({ connection });
  return client;
}
