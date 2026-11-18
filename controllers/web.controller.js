const express = require('express');
const path = require('path');

const authService = require('../services/auth.service');
const { getAuthCookie } = require('../utils/authCookieUtils');

const PUBLIC_DIRPATH = path.join(__dirname, '..', 'public');

const router = express.Router();

async function isAuthenticated(req){
    const cookie = getAuthCookie(req);
    if (!cookie){
        return false;
    }

    const {id, token} = cookie;

    const session = await authService.getSessionById(id);
    if (!session){
        console.log(`Client has invalid session ID: ${id}`);
        return false;
    }
    
    if (!authService.validateSessionToken(session, token)){
        console.log(`Client has wrong token for session ID=${id}: ${token}`);
        return false;
    }

    if (!authService.validateSessionNotExpired(session)){
        console.log(`Client has expired session with ID=${id}`);
        return false;
    }

    return true;
}

function renderError(res, code, title, message){
    const data = {code, title, message};
    return res.status(code).render('error.ejs', {data});
}

router.get('/', async (req, res) => {
    const hasAuth = await isAuthenticated(req);
    const data = { hasAuth }

    res.render('home.ejs', {data})
});

router.get('/login', async (req, res) => {
    const hasAuth = await isAuthenticated(req);
    const data = { hasAuth }

    res.render('login.ejs', {data})
});

router.get('/logout', async (req, res) => {
    const hasAuth = await isAuthenticated(req);
    const data = { hasAuth }

    res.render('logout.ejs', {data})
});

router.get('/dashboard', async (req, res) => {
    const hasAuth = await isAuthenticated(req);
    if (!hasAuth){
        return renderError(res, 403, 'Forbidden', `You do not have access to ${req.url}!`);
    }
    
    const data = { hasAuth }

    res.render('dashboard.ejs', {data})
});

// Try serving files from /public
router.use(express.static(PUBLIC_DIRPATH));

// Otherwise handle default
// Return 404 page
router.get('/*default', (req, res) => {
    return renderError(res, 404, 'Not Found', `The resource at ${req.url} could not be found!`);
})

module.exports = router;