#!/usr/bin/env node

const http = require('http');
const express = require('express');
const cookieParser = require('cookie-parser');
const path = require('path');

const DEFAULT_PORT = 8080;

// Use port from env if available
const port = process.env.PORT || DEFAULT_PORT;

const app = express();
const server = http.createServer(app);

// Add JSON and cookie handlers
app.use(express.json());
app.use(cookieParser());

// Add EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'mvc', 'views'));

// Use routes in router
app.use(require('./router'));

// Start server
server.listen(port, () => {
    console.log(`Server running on port ${port}`);
})