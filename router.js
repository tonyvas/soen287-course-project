const path = require('path');
const express = require('express');
const router = express.Router();

const PUBLIC_DIRPATH = path.join(__dirname, 'public');

// Log all incoming requests
router.use((req, res, next) => {
    const now = new Date();

    console.log(`${now.toISOString()} - Request from ${req.socket.remoteAddress}: ${req.method} ${req.url}`)
    next();
})

// Add JSON handler
router.use(express.json());

// Serve public files from /public if available
router.use(express.static(PUBLIC_DIRPATH));

// Serve 404 for everything else
router.use((req, res) => {
    res.status(404).end();
})

module.exports = router;