require('dotenv').config();
const Queue = require('bull');

const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
const queue = new Queue('order changes', redisUrl);


let io;  // Set from index.js

queue.process('processOrderChange', async (job) => {
    const { pool } = require('./db'); // Import here to avoid circular dependency
    const { operation, id } = job.data;
    console.log(`[QUEUE] Processing job: ${operation} for order ${id}`);

    let order = null;
    if (operation !== 'DELETE') {
        try {
            const res = await pool.query(
                'SELECT id, customer_name, product_name, status, updated_at FROM orders WHERE id = $1',
                [id]
            );
            order = res.rows[0];
            console.log(`[QUEUE] Fetched order from DB:`, order);
        } catch (err) {
            console.error('[QUEUE] DB query failed:', err);
            throw err;  // Bull will retry
        }
    } else {
        console.log(`[QUEUE] Operation is DELETE, no order fetched from DB.`);
    }

    // Broadcast
    const updateData = {
        operation,
        order,
        timestamp: new Date().toISOString()
    };
    if (io) {
        io.emit('orderUpdate', updateData);
        console.log(`[QUEUE] Broadcasted update to clients:`, updateData);
    } else {
        console.error('[QUEUE] Socket.IO instance not set, cannot broadcast!');
    }
});

queue.on('completed', (job) => console.log(`Job ${job.id} completed`));
queue.on('failed', (job, err) => console.error(`Job ${job.id} failed:`, err));

module.exports = { queue };

// Function to set io (call from index.js)
module.exports.setIo = (socketIoInstance) => { io = socketIoInstance; };