const householdController = require('../storage/controllers/HouseholdController');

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

module.exports = {
    getHouseholdsByAccount, getHouseholdById, createHousehold, deleteHousehold
}