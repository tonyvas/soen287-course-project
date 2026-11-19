const BaseController = require('./baseController');

const Household = require('../models/household');

const STORAGE_KEY = 'households';

class HouseholdController extends BaseController{
    #nextHouseholdId = null;

    constructor(){
        super(STORAGE_KEY);
    }

    #toKey(householdId){
        return `${householdId}`;
    }

    #fromKey(key){
        return Number.parseInt(key);
    }

    #toObject(household){
        return {
            householdId: household.getHouseholdId(),
            name: household.getName(),
            accountIds: household.getAccountIds(),
            taskIds: household.getTaskIds(),
        }
    }

    #fromObject({ householdId, name, accountIds, taskIds }){
        return new Household(householdId, name, accountIds, taskIds);
    }

    async #getNextHouseholdId(){
        if (this.#nextHouseholdId !== null){
            // If known, get next and increment
            return this.#nextHouseholdId++;
        }

        // If not known, get all keys
        const keys = await super.getKeys();
        if (keys.length == 0){
            // If no keys available, start from 1
            this.#nextHouseholdId = 2;
            return 1;
        }

        // Convert keys to account IDs
        const ids = keys.map(key => this.#fromKey(key));

        // Get largest Id
        const maxId = Math.max(...ids);
        
        // Next = max+1
        this.#nextHouseholdId = maxId + 2;
        return maxId + 1;
    }

    async createHousehold(name, accountIds, taskIds){
        let householdId, household;

        try {
            householdId = await this.#getNextHouseholdId();
        } catch (error) {
            throw new Error(`Failed to get next household ID: ${error.message}`);
        }

        try {
            household = new Household(householdId, name, accountIds, taskIds);
        } catch (error) {
            throw new Error(`Failed to create household: ${error.message}`);
        }

        try {
            await this.saveHousehold(household);
        } catch (error) {
            throw new Error(`Failed to save household: ${error.message}`);
        }

        console.log(`Created household: ${household.toString()}`);
        return household;
    }

    async getHouseholds(){
        const households = [];

        for (let key of await super.getKeys()){
            const object = await super.getObject(key);
            if (!object){
                continue;
            }

            households.push(this.#fromObject(object));
        }

        return households;
    }

    async getHouseholdById(householdId){
        const key = this.#toKey(householdId);
        const object = await super.getObject(key);

        if (!object){
            return null;
        }

        return this.#fromObject(object);
    }

    async saveHousehold(household){
        const key = this.#toKey(household.getHouseholdId());
        const object = this.#toObject(household);
        
        return super.saveObject(key, object);
    }

    async deleteHousehold(household){
        if (household.getHouseholdId() === null){
            // If not in storage, nothing to do
            return;
        }

        // Get key and delete object
        const key = this.#toKey(household.getHouseholdId());
        await super.deleteObject(key);

        // If success, unset ID
        household.setHouseholdId(null);
    }
}

module.exports = new HouseholdController();