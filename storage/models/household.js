const BaseModel = require('./baseModel');

module.exports = class Household extends BaseModel{
    #householdId = null;
    #name = null;
    #accountIds = [];
    #taskIds = [];

    constructor(householdId, name, accountIds, taskIds){
        super();
        
        this.setHouseholdId(householdId);
        this.setName(name);

        for (let id of accountIds){
            this.addAccountId(id);
        }

        for (let id of taskIds){
            this.addTaskId(id);
        }
    }

    setHouseholdId(householdId){
        if (!this.validateIntOrNull(householdId)){
            throw new Error(`Invalid householdId: ${householdId}`);
        }

        this.#householdId = householdId;
    }

    addAccountId(accountId){
        if (!this.validateInt(accountId)){
            throw new Error(`Invalid accountId: ${accountId}`);
        }

        // Check household doesn't already have this account
        if (this.#accountIds.indexOf(accountId) >= 0){
            throw new Error(`Account ${accountId} is already part of household ${this.getHouseholdId()}`);
        }

        this.#accountIds.push(accountId);
    }

    removeAccountId(accountId){
        const i = this.#accountIds.indexOf(accountId);
        if (i < 0){
            throw new Error(`Account ${accountId} is not part of household ${this.getHouseholdId()}`);
        }

        this.#accountIds.splice(i, 1);
    }

    addTaskId(taskId){
        if (!this.validateInt(taskId)){
            throw new Error(`Invalid taskId: ${taskId}`);
        }

        // Check household doesn't already have this task
        if (this.#taskIds.indexOf(taskId) >= 0){
            throw new Error(`Task ${taskId} is already part of household ${this.getHouseholdId()}`);
        }

        this.#taskIds.push(taskId);
    }

    removeTaskId(taskId){
        const i = this.#taskIds.indexOf(taskId);
        if (i < 0){
            throw new Error(`Task ${taskId} is not part of household ${this.getHouseholdId()}`);
        }

        this.#taskIds.splice(i, 1);
    }

    setName(name){
        if (!this.validateString(name)){
            throw new Error(`Invalid name: ${name}`);
        }

        this.#name = name;
    }

    getHouseholdId(){
        return this.#householdId;
    }

    getAccountIds(){
        return Array.from(this.#accountIds);
    }

    getTaskIds(){
        return Array.from(this.#taskIds);
    }

    getName(){
        return this.#name;
    }

    toString(){
        const pairs = [
            `householdId: ${this.#householdId}`,
            `name: ${this.#name}`,
            `accountIds: ${this.#accountIds.join(', ')}`,
            `taskIds: ${this.#taskIds.join(', ')}`
        ]

        return `Household: { ${pairs.join(', ')} }`;
    }

    toClientObject(){
        return {
            householdId: this.getHouseholdId(),
            name: this.getName(),
            accountIds: this.getAccountIds(),
            taskIds: this.getTaskIds(),
        }
    }
}