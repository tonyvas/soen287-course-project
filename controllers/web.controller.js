const express = require('express');

const HTTPErrors = require('../errors/http-errors');
const householdService = require('../services/household.service');

const router = express.Router();

function isAuthenticated(req){
    return req.locals && req.locals.session && req.locals.account;;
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
    const data = { hasAuth: true, account: req.locals.account };

    res.render('account.ejs', {data})
})

router.get('/households', async (req, res) => {
    ensureAuthenticated(req);
    const data = { hasAuth: true };

    res.render('dashboard.ejs', {data})
})

router.get('/households/:id', async (req, res) => {
    ensureAuthenticated(req);

    const household = await householdService.getHouseholdById(req.params.id);
    if (!household){
        throw new HTTPErrors.NotFoundError(`Could not find household with ID: ${req.params.id}`);
    }

    const account = req.locals.account;
    if (household.getAccountIds().indexOf(account.getAccountId()) < 0){
        throw new HTTPErrors.UnauthorizedError(`You do not have access to household with ID: ${req.params.id}`);
    }

    const data = { hasAuth: true, household };

    res.render('household.ejs', {data})
})

router.get('/households/:id/settings', async (req, res) => {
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