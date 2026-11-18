const express = require('express');
const path = require('path');

const router = express.Router();
const authService = require('../services/auth.service');

const PUBLIC_DIRPATH = path.join(__dirname, '..', '..', 'public');
const AUTH_COOKIE_NAME = 'session';

async function isAuthenticated(req){
    if (!(AUTH_COOKIE_NAME in req.cookies)){
        return false;
    }

    const cookie = req.cookies[AUTH_COOKIE_NAME];
    const {id, token} = JSON.parse(cookie);

    const session = await authService.getSessionById(id);
    if (session === null){
        return false;
    }
    
    return await authService.validateSession(session, token);
}

function renderError(res, code, title, message){
    const data = {code, title, message};
    return res.status(code).render('error.ejs', {data});
}

router.get('/', async (req, res) => {
    const data = {
        hasAuth: await isAuthenticated(req)
    }

    res.render('home.ejs', {data})
});

// Try serving files from /public
router.use(express.static(PUBLIC_DIRPATH));

router.get('/dashboard', async (req, res) => {
    const hasAuth = await isAuthenticated(req);
    if (!hasAuth){
        return renderError(res, 403, 'Forbidden', `You do not have access to ${req.url}!`);
    }
    
    const data = { hasAuth }

    res.render('dashboard.ejs', {data})
});

router.get('/login', async (req, res) => {
    const data = {
        hasAuth: await isAuthenticated(req)
    }

    res.render('login.ejs', {data})
});

router.get('/logout', async (req, res) => {
    const data = {
        hasAuth: await isAuthenticated(req)
    }

    res.render('logout.ejs', {data})
});

router.get('/*default', (req, res) => {
    return renderError(res, 404, 'Not Found', `The resource at ${req.url} is not available!`);
})

module.exports = router;