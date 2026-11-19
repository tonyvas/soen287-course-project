const express = require('express');

const HTTPErrors = require('../errors/http-errors');

const router = express.Router();

function isAuthenticated(req){
    return req.locals && req.locals.session;
}

function ensureAuthenticated(req){
    if (!isAuthenticated(req)){
        throw new HTTPErrors.UnauthorizedError(`You do not have access to ${req.url}`);
    }
}

router.get('/', async (req, res) => {
    const data = { hasAuth: isAuthenticated(req) };

    res.render('home.ejs', {data})
});

router.get('/about', async (req, res) => {
    const data = { hasAuth: isAuthenticated(req) };

    res.render('about.ejs', {data})
});

router.get('/login', async (req, res) => {
    const data = { hasAuth: isAuthenticated(req) };

    res.render('login.ejs', {data})
});

router.get('/logout', async (req, res) => {
    const data = { hasAuth: isAuthenticated(req) };

    res.render('logout.ejs', {data})
});

router.get('/account', async (req, res) => {
    ensureAuthenticated(req);
    const data = { hasAuth: true };

    res.render('account.ejs', {data})
})

router.get('/households', async (req, res) => {
    ensureAuthenticated(req);
    const data = { hasAuth: true };

    res.render('dashboard.ejs', {data})
})

router.get('/household/:id', async (req, res) => {
    ensureAuthenticated(req);
    const data = { hasAuth: true };

    res.render('household.ejs', {data})
})

router.get('/household/:id/settings', async (req, res) => {
    ensureAuthenticated(req);
    const data = { hasAuth: true };

    res.render('household-settings.ejs', {data})
})

router.get('/task', async (req, res) => {
    ensureAuthenticated(req);
    const data = { hasAuth: true };

    res.render('task.ejs', {data})
})

module.exports = router;