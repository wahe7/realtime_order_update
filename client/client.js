// Connect to the Socket.IO server
const socket = io('http://localhost:3000', {
    withCredentials: true,
    extraHeaders: {
        'Access-Control-Allow-Origin': 'http://localhost:3000'
    },
    autoConnect: true,
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    timeout: 20000
});

const updatesList = document.getElementById('updates');
let isConnected = false;

function addMessage(message, type = 'info') {
    const li = document.createElement('li');
    li.className = type;
    
    const now = new Date();
    const timeString = now.toLocaleTimeString();
    
    li.innerHTML = `
        <div class="update-item">
            <span class="operation">${type.toUpperCase()}:</span>
            <span class="details">${message}</span>
            <span class="timestamp">${timeString}</span>
        </div>
    `;
    
    // Add to the top of the list
    if (updatesList.firstChild) {
        updatesList.insertBefore(li, updatesList.firstChild);
    } else {
        updatesList.appendChild(li);
    }
    
    // Limit the number of items to show (optional)
    while (updatesList.children.length > 100) {
        updatesList.removeChild(updatesList.lastChild);
    }
    
    return li;
}

// Handle order updates
socket.on('orderUpdate', (data) => {
    // Only show order updates in the UI
    try {
        const op = data.operation || 'update';
        let details = 'No details available';
        
        if (data.order) {
            const order = data.order;
            details = `${order.customer_name || 'Unknown customer'} `;
            details += `${op === 'delete' ? 'deleted order' : `ordered ${order.product_name || 'unknown product'}`}`;
            
            if (order.status) details += ` (${order.status})`;
            if (order.updated_at) details += ` at ${new Date(order.updated_at).toLocaleString()}`;
        }
        
        addMessage(details, op === 'delete' ? 'warning' : 'info');
    } catch (error) {
        console.error('Error processing update:', error);
        addMessage(`Error processing update: ${error.message}`, 'error');
    }
});

// Initial message
addMessage('Connecting to server...', 'info');

// Auto-scroll to top when new messages arrive
const observer = new MutationObserver(() => {
    if (updatesList.firstChild) {
        updatesList.scrollTop = 0;
    }
});

observer.observe(updatesList, { childList: true });