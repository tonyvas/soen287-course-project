const express = require('express');

const HTTPErrors = require('../errors/http-errors');

const authService = require('../services/auth.service');
const accountService = require('../services/account.service');
const sessionService = require('../services/session.service');
const householdService = require('../services/household.service');

// Send data as JSON response
function sendResponse(res, data, status=200, success=null){
    if (success === null){
        // If success not specified, get it from the status
        success = status == 200;
    }

    res.status(status).json({success, data});
}

// Make sure user request is authenticated
function isAuthenticated(req){
    return req.locals && req.locals.session && req.locals.account;
}

// Throw error if not authenticated
function ensureAuthenticated(req){
    if (!isAuthenticated(req)){
        throw new HTTPErrors.UnauthorizedError(`You do not have access to ${req.url}`);
    }
}

const router = express.Router();

router.post('/sign-up', async (req, res) => {
    // Get data
    const body = req.body;
    const [email, password, fname, lname] = [ body['email'], body['password'], body['first_name'], body['last_name'] ];

    // Create account and open session
    const account = await accountService.createAccount(email, password, fname, lname);
    const session = await sessionService.createSession(account);

    // Set auth cookie
    authService.setAuthCookie(res, session.getSessionId(), session.getToken(), session.getExpires());
    return sendResponse(res, null);
});

router.post('/sign-in', async (req, res) => {
    // Get data
    const body = req.body;
    const [email, password] = [ body['email'], body['password'] ];

    // Get account
    const account = await accountService.getAccountByEmail(email);
    if (!account || !authService.validateAccountPassword(account, password)){
        if (!account){
            // Could not find account
            console.log(`Failed login, invalid email: ${email}`);
        }
        else{
            // Bad password
            console.log(`Failed login, wrong password for account ID=${account.getAccountId()}`);
        }

        return sendResponse(res, {message: 'Invalid login!'}, 400);
    }
    else{
        console.log(`Successful login for account ID=${account.getAccountId()}`);
    }

    // Open session
    const session = await sessionService.createSession(account);
    
    authService.setAuthCookie(res, session.getSessionId(), session.getToken(), session.getExpires());
    return sendResponse(res, null);
});

router.post('/sign-out', async (req, res) => {
    const cookie = authService.getAuthCookie(req);

    if (cookie){
        const {id, token} = cookie;

        // Get session
        const session = await sessionService.getSessionById(id);
        if (session && authService.validateSessionToken(session, token)){
            // If valid session, delete it
            await sessionService.deleteSession(session);
        }

        // Remove client cookie
        authService.deleteAuthCookie(res);
    }
    
    return sendResponse(res, null);
});

// Get list of households accessible to user
// Requires auth
router.get('/households', async (req, res) => {
    ensureAuthenticated(req);

    // Get households
    const account = req.locals.account;
    const households = await householdService.getHouseholdsByAccount(account);

    const clientObjects = households.map(h => h.toClientObject());
    return sendResponse(res, {households: clientObjects});
});

// Create households
// Requires auth
router.post('/households', async (req, res) => {
    ensureAuthenticated(req);

    // Get data
    const account = req.locals.account;
    const body = req.body;
    const name = body['name'];

    // Create household
    const household = await householdService.createHousehold(account, name);
    
    return sendResponse(res, {household: household.toClientObject()});
});

// Delete households
// Requires auth
router.delete('/households', async (req, res) => {
    ensureAuthenticated(req);

    // Get data
    const account = req.locals.account;
    const householdId = req.body['householdId'];

    // Get household, make sure user has access to it
    const household = await householdService.getHouseholdById(householdId);
    if (household.getAccountIds().indexOf(account.getAccountId()) < 0){
        throw new HTTPErrors.UnauthorizedError(`You do not have access to household ${householdId}!`);
    }

    // Delete household
    await householdService.deleteHousehold(household);
    return sendResponse(res, null);
});

module.exports = router;