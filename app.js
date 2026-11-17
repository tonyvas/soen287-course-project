#!/usr/bin/env node

const http = require('http');
const express = require('express');

const DEFAULT_PORT = 8080;

// Use port from env if available
const port = process.env.PORT || DEFAULT_PORT;

const app = express();
const server = http.createServer(app);

// Use routes in router
app.use(require('./router'));

// Start server
server.listen(port, () => {
    console.log(`Server running on port ${port}`);
})