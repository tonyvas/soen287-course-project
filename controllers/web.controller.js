const express = require('express');

const HTTPErrors = require('../errors/http-errors');
const householdService = require('../services/household.service');

const router = express.Router();

// Check if client request is authenticated
function isAuthenticated(req){
    return req.locals && req.locals.session && req.locals.account;;
}

// Throw error if not authenticated
function ensureAuthenticated(req){
    if (!isAuthenticated(req)){
        throw new HTTPErrors.UnauthorizedError(`You do not have access to ${req.url}`);
    }
}

// Home page
router.get('/', async (req, res) => {
    const data = { hasAuth: isAuthenticated(req) };

    res.render('home.ejs', {data})
});

// About page
router.get('/about', async (req, res) => {
    const data = { hasAuth: isAuthenticated(req) };

    res.render('about.ejs', {data})
});

// Login page
router.get('/login', async (req, res) => {
    const data = { hasAuth: isAuthenticated(req) };

    res.render('login.ejs', {data})
});

// Logout page
router.get('/logout', async (req, res) => {
    const data = { hasAuth: isAuthenticated(req) };

    res.render('logout.ejs', {data})
});

// Account page, requires auth
router.get('/account', async (req, res) => {
    ensureAuthenticated(req);
    const data = { hasAuth: true, account: req.locals.account };

    res.render('account.ejs', {data})
})

// Dashboard page, requires auth
router.get('/households', async (req, res) => {
    ensureAuthenticated(req);
    const data = { hasAuth: true };

    res.render('dashboard.ejs', {data})
})

// Household page, requires auth
router.get('/households/:id', async (req, res) => {
    ensureAuthenticated(req);

    // Get household
    const household = await householdService.getHouseholdById(req.params.id);
    if (!household){
        throw new HTTPErrors.NotFoundError(`Could not find household with ID: ${req.params.id}`);
    }

    // Make sure user has access to household
    const account = req.locals.account;
    if (household.getAccountIds().indexOf(account.getAccountId()) < 0){
        throw new HTTPErrors.UnauthorizedError(`You do not have access to household with ID: ${req.params.id}`);
    }

    const data = { hasAuth: true, household };

    res.render('household.ejs', {data})
})

// Household settings page, requires auth
router.get('/households/:id/settings', async (req, res) => {
    ensureAuthenticated(req);
    const data = { hasAuth: true };

    res.render('household-settings.ejs', {data})
})

// Task page, requires auth
router.get('/task', async (req, res) => {
    ensureAuthenticated(req);
    const data = { hasAuth: true };

    res.render('task.ejs', {data})
})

module.exports = router;