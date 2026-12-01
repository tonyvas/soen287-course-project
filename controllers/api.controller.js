const express = require('express');

const HTTPErrors = require('../errors/http-errors');

const authService = require('../services/auth.service');
const accountService = require('../services/account.service');
const sessionService = require('../services/session.service');
const householdService = require('../services/household.service');
const taskService = require('../services/task.service');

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

// ####################
// ### ACCOUNT AUTH ###
// ####################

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

// ##################
// ### HOUSEHOLDS ###
// ##################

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
router.delete('/households/:id', async (req, res) => {
    ensureAuthenticated(req);

    // Get data
    const account = req.locals.account;
    const householdId = Number.parseInt(req.params.id);

    // Get household, make sure user has access to it
    const household = await householdService.getHouseholdById(householdId);
    if (household.getAccountIds().indexOf(account.getAccountId()) < 0){
        throw new HTTPErrors.UnauthorizedError(`You do not have access to household ${householdId}!`);
    }

    // Delete household
    await householdService.deleteHousehold(household);
    return sendResponse(res, null);
});

// #########################
// ### HOUSEHOLD MEMBERS ###
// #########################

// Get list of members in household
// Requires auth
router.get('/households/:hid/members', async (req, res) => {
    ensureAuthenticated(req);

    // Get data
    const account = req.locals.account;
    const householdId = Number.parseInt(req.params.hid);

    // Get household, make sure user has access to it
    const household = await householdService.getHouseholdById(householdId);
    if (household.getAccountIds().indexOf(account.getAccountId()) < 0){
        throw new HTTPErrors.UnauthorizedError(`You do not have access to household ${householdId}!`);
    }

    const accounts = await householdService.getHouseholdMembers(household);
    return sendResponse(res, {
        members: accounts.map(account => account.toClientObject())
    });
});

// Add member to household
// Requires auth
router.post('/households/:hid/members', async (req, res) => {
    ensureAuthenticated(req);

    // Get data
    const account = req.locals.account;
    const householdId = Number.parseInt(req.params.hid);
    const email = req.body['email'];

    // Get household, make sure user has access to it
    const household = await householdService.getHouseholdById(householdId);
    if (household.getAccountIds().indexOf(account.getAccountId()) < 0){
        throw new HTTPErrors.UnauthorizedError(`You do not have access to household ${householdId}!`);
    }

    const newAccount = await accountService.getAccountByEmail(email);
    if (!newAccount){
        throw new HTTPErrors.NotFoundError(`Could not find account with email ${email}!`);
    }

    await householdService.addHouseholdMember(household, newAccount);

    return sendResponse(res, {member: newAccount.toClientObject()});
});

// Remove member from household
// Requires auth
router.delete('/households/:hid/members/:aid', async (req, res) => {
    ensureAuthenticated(req);

    // Get data
    const account = req.locals.account;
    const householdId = Number.parseInt(req.params.hid);
    const accountId = Number.parseInt(req.params.aid);

    // Get household, make sure user has access to it
    const household = await householdService.getHouseholdById(householdId);
    if (household.getAccountIds().indexOf(account.getAccountId()) < 0){
        throw new HTTPErrors.UnauthorizedError(`You do not have access to household ${householdId}!`);
    }

    // Make sure account is actually part of household
    if (household.getAccountIds().indexOf(accountId) < 0){
        throw new HTTPErrors.BadRequestError(`Account is not part of household!`);
    }

    // Prevent user from removing last member (themselves)
    if (household.getAccountIds().length == 1){
        throw new HTTPErrors.BadRequestError(`Cannot remove the only remaining member!`);
    }

    await householdService.removeHouseholdMemberById(household, accountId);

    return sendResponse(res, {});
});

// #######################
// ### HOUSEHOLD TASKS ###
// #######################

// Get list of tasks in household
// Requires auth
router.get('/households/:hid/tasks', async (req, res) => {
    ensureAuthenticated(req);

    // Get data
    const account = req.locals.account;
    const householdId = Number.parseInt(req.params.hid);

    // Get household, make sure user has access to it
    const household = await householdService.getHouseholdById(householdId);
    if (household.getAccountIds().indexOf(account.getAccountId()) < 0){
        throw new HTTPErrors.UnauthorizedError(`You do not have access to household ${householdId}!`);
    }

    const tasks = await householdService.getHouseholdTasks(household);
    return sendResponse(res, {
        tasks: tasks.map(task => task.toClientObject())
    });
});

// Add task to household
// Requires auth
router.post('/households/:hid/tasks', async (req, res) => {
    ensureAuthenticated(req);

    // Get data
    const account = req.locals.account;
    const householdId = Number.parseInt(req.params.hid);

    const assignedAccountId = Number.parseInt(req.body['assignedAccountId']);
    const { title, description, priorityKey } = req.body;

    // Get household and its members
    const household = await householdService.getHouseholdById(householdId);
    const householdMemberIds = household.getAccountIds();
    
    // Make sure user has access to it
    if (householdMemberIds.indexOf(account.getAccountId()) < 0){
        throw new HTTPErrors.UnauthorizedError(`You do not have access to household ${householdId}!`);
    }

    // Make sure assigned user is part of household
    if (householdMemberIds.indexOf(assignedAccountId) < 0){
        throw new HTTPErrors.UnauthorizedError(`Assigned member ${assignedAccountId} is not part of household ${householdId}!`);
    }

    const task = await taskService.createTask(
        household, account.getAccountId(), assignedAccountId,
        title, description, priorityKey
    );

    return sendResponse(res, {task: task.toClientObject()});
});

// Update task in household
// Requires auth
router.put('/households/:hid/tasks/:tid', async (req, res) => {
    ensureAuthenticated(req);

    // Get data
    const account = req.locals.account;
    const householdId = Number.parseInt(req.params.hid);
    const taskId = Number.parseInt(req.params.tid);

    const assignedAccountId = 'assignedAccountId' in req.body ? Number.parseInt(req.body['assignedAccountId']) : null;
    const title = req.body.title || null;
    const description = req.body.description || null;
    const priorityKey = req.body.priorityKey || null;
    const statusKey = req.body.statusKey || null;

    // Get household and its members
    const household = await householdService.getHouseholdById(householdId);
    const householdMemberIds = household.getAccountIds();
    
    // Make sure user has access to it
    if (householdMemberIds.indexOf(account.getAccountId()) < 0){
        throw new HTTPErrors.UnauthorizedError(`You do not have access to household ${householdId}!`);
    }

    // Make sure task is part of household
    if (household.getTaskIds().indexOf(taskId) < 0){
        throw new HTTPErrors.BadRequestError(`Task ${taskId} is not part of household ${householdId}!`);
    }

    // Make sure assigned user is part of household if needed
    if ( assignedAccountId !== null && householdMemberIds.indexOf(assignedAccountId) < 0){
        throw new HTTPErrors.UnauthorizedError(`Assigned member ${assignedAccountId} is not part of household ${householdId}!`);
    }

    const task = await taskService.getTaskById(taskId);
    if (!task){
        throw new HTTPErrors.InternalServerError(`Could not get task ${taskId}!`);
    }

    await taskService.updateTask(task, assignedAccountId, title, description, priorityKey, statusKey);

    return sendResponse(res, {task: task.toClientObject()});
});

// Remove task from household
// Requires auth
router.delete('/households/:hid/tasks/:tid', async (req, res) => {
    ensureAuthenticated(req);

    // Get data
    const account = req.locals.account;
    const householdId = Number.parseInt(req.params.hid);
    const taskId = Number.parseInt(req.params.tid);

    // Get household, make sure user has access to it
    const household = await householdService.getHouseholdById(householdId);
    if (household.getAccountIds().indexOf(account.getAccountId()) < 0){
        throw new HTTPErrors.UnauthorizedError(`You do not have access to household ${householdId}!`);
    }

    // Make sure task is actually part of household
    if (household.getTaskIds().indexOf(taskId) < 0){
        throw new HTTPErrors.BadRequestError(`Task is not part of household!`);
    }

    const task = await taskService.getTaskById(taskId);
    if (!task){
        throw new HTTPErrors.NotFoundError(`Could not find task ${taskId}!`);
    }

    await taskService.deleteTask(household, task);
    return sendResponse(res, {});
});

module.exports = router;