require('dotenv').config();

const { Pool, Client } = require('pg');
const { queue } = require('./queue');

const pool = new Pool({ connectionString: process.env.PG_CONN });
const listener = new Client({ connectionString: process.env.PG_CONN });

async function startListening() {
    try {
        await listener.connect();
        console.log('Listening for Postgres notifications...');
        await listener.query('LISTEN orders_changes');

        listener.on('notification', async (msg) => {
            console.log('[DB] Notification received:', msg);
            if (msg.channel === 'orders_changes') {
                try {
                    const payload = JSON.parse(msg.payload);
                    console.log(`[DB] Parsed payload:`, payload);
                    // Enqueue job
                    const job = await queue.add('processOrderChange', payload);
                    console.log(`[DB] Enqueued job ${job.id} for operation ${payload.operation} on id ${payload.id}`);
                } catch (err) {
                    console.error('[DB] Failed to handle notification:', err, msg);
                }
            } else {
                console.log(`[DB] Notification on unknown channel: ${msg.channel}`);
            }
        });

        // Handle disconnect/reconnect
        listener.on('end', () => {
            console.log('[DB] Postgres listener disconnected, reconnecting...');
            setTimeout(startListening, 5000);
        });
    } catch (err) {
        console.error('Failed to start listening:', err);
        setTimeout(startListening, 5000);  // Retry
    }
}

module.exports = { startListening, pool };