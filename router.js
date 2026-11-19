const express = require('express');
const path = require('path');

const router = express.Router();

const {
    HTTPError, BadRequestError, InternalServerError,
    ForbiddenError, UnauthorizedError, NotFoundError
} = require('./errors/http-errors');

const PUBLIC_DIRPATH = path.join(__dirname, 'public');

function renderErrorPage(req, res, code, title, message){
    const hasAuth = req.locals && req.locals.session;
    const data = {code, title, message, hasAuth};

    res.status(code).render('error.ejs', {data});
}

function sendErrorJSON(req, res, code, message){
    const success = false;
    const data = { message };

    res.status(code).json({success, data});
}

// Log all incoming requests
router.use((req, res, next) => {
    const now = new Date();

    console.log(`${now.toISOString()} - Request from ${req.socket.remoteAddress}: ${req.method} ${req.url}`)
    next();
})

// Use middleware to check if client is authenticated
router.use(require('./controllers/middleware/auth.controller'));

// Use controllers
router.use('/', require('./controllers/web.controller'));        // Web pages (home, about, login, ...)
router.use('/api', require('./controllers/api.controller'));     // API (sign-in, sign-up, ...)

// Serve files from /public
router.use('/', express.static(PUBLIC_DIRPATH));

// Do 404 if none of above match
router.use((req, res, next) => {
    next(new NotFoundError(`Could not find resource at ${req.url}`));
})

// Error handler
router.use((err, req, res, next) => {
    console.error(`Error: ${err.message}`);

    if (req.method == 'GET'){
        let code, title;

        if (err instanceof NotFoundError){
            code = 404;
            title = 'Not Found';
        }
        else if (err instanceof ForbiddenError){
            code = 403;
            title = 'Forbidden';
        }
        else if (err instanceof UnauthorizedError){
            code = 401;
            title = 'Unauthorized';
        }
        else if (err instanceof BadRequestError){
            code = 400;
            title = 'Bad Request';
        }
        else{
            code = 500;
            title = 'Internal Server Error';
        }

        renderErrorPage(req, res, code, title, err.message);
    }
    else{
        let code;

        if (err instanceof NotFoundError){
            code = 404;
        }
        else if (err instanceof ForbiddenError){
            code = 403;
        }
        else if (err instanceof UnauthorizedError){
            code = 401;
        }
        else if (err instanceof BadRequestError){
            code = 400;
        }
        else{
            code = 500;
        }

        sendErrorJSON(req, res, code, err.message);
    }
})

module.exports = router;