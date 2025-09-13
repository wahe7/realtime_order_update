const express = require('express');
const path = require('path');
const app = express();
const port = 5500;

// Serve static files from the client directory
app.use(express.static(path.join(__dirname, 'client')));

// Start the server
app.listen(port, () => {
    console.log(`Client server running at http://localhost:${port}`);
});
