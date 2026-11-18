const express = require('express');
const router = express.Router();

// Log all incoming requests
router.use((req, res, next) => {
    const now = new Date();

    console.log(`${now.toISOString()} - Request from ${req.socket.remoteAddress}: ${req.method} ${req.url}`)
    next();
})

// Try controllers
router.use('/', require('./mvc/controllers/web.controller'));
router.use('/api', require('./mvc/controllers/api.controller'));

// Serve 404 for everything else
router.use((req, res) => {
    res.status(404).end();
})

module.exports = router;