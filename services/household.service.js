const householdController = require('../storage/controllers/HouseholdController');
const accountController = require('../storage/controllers/AccountController');
const taskController = require('../storage/controllers/TaskController');

async function getHouseholdsByAccount(account){
    const households = [];
    const accountId = account.getAccountId();

    // Get all households
    for (const household of await householdController.getHouseholds()){
        if (household.getAccountIds().indexOf(accountId) >= 0){
            // If account is member of household, keep it
            households.push(household);
        }
    }

    return households;
}

async function getHouseholdById(householdId){
    return householdController.getHouseholdById(householdId);
}

async function createHousehold(account, name){
    const accountId = account.getAccountId();

    // Create household with just the owner account
    return householdController.createHousehold(name, [accountId], []);
}

async function deleteHousehold(household){
    householdController.deleteHousehold(household);
}

async function getHouseholdMembers(household){
    return Promise.all(household.getAccountIds().map(id => accountController.getAccountById(id)));
}

async function getHouseholdTasks(household){
    return Promise.all(household.getTaskIds().map(id => taskController.getTaskById(id)));
}

async function addHouseholdMember(household, account){
    household.addAccountId(account.getAccountId());

    return await householdController.saveHousehold(household);
}

async function removeHouseholdMemberById(household, accountId){
    household.removeAccountId(accountId);

    return await householdController.saveHousehold(household);
}

module.exports = {
    getHouseholdsByAccount, getHouseholdById, createHousehold, deleteHousehold,
    getHouseholdMembers, addHouseholdMember, removeHouseholdMemberById,
    getHouseholdTasks
}