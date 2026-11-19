const householdController = require('../storage/controllers/HouseholdController');

async function getHouseholdsByAccount(account){
    const households = [];
    const accountId = account.getAccountId();

    for (const household of await householdController.getHouseholds()){
        if (household.getAccountIds().indexOf(accountId) >= 0){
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

    return householdController.createHousehold(name, [accountId], []);
}

async function deleteHousehold(household){
    householdController.deleteHousehold(household);
}

module.exports = {
    getHouseholdsByAccount, getHouseholdById, createHousehold, deleteHousehold
}