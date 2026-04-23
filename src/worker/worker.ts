import { NativeConnection, Worker } from '@temporalio/worker';
import * as activities from '../activities/supplier.activities';
import { TASK_QUEUE } from '../config/temporal';

async function run() {
  // Explicitly connect using TEMPORAL_ADDRESS so Docker service name resolves correctly
  const connection = await NativeConnection.connect({
    address: process.env.TEMPORAL_ADDRESS || 'localhost:7233',
  });

  const worker = await Worker.create({
    connection,
    workflowsPath: require.resolve('../workflows/hotelSearch.workflow'),
    activities,
    taskQueue: TASK_QUEUE,
  });

  console.log('Temporal worker started on task queue:', TASK_QUEUE);
  await worker.run();
}

run().catch((err) => {
  console.error('Error - Worker failed to start:', err);
  process.exit(1);
});
