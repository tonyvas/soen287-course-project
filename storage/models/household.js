module.exports = class Household{
    #householdId = null;
    #name = null;
    #accountIds = [];
    #taskIds = [];

    constructor(householdId, name, accountIds, taskIds){
        this.setHouseholdId(householdId);
        this.setName(name);

        for (let id of accountIds){
            this.addAccountId(id);
        }

        for (let id of taskIds){
            this.addTaskId(id);
        }
    }

    setHouseholdId(id){
        // Allow null or int
        if (id !== null && !Number.isInteger(id)){
            throw new Error(`Invalid householdId: ${id}`);
        }

        this.#householdId = id;
    }

    addAccountId(id){
        // Allow int
        if (!Number.isInteger(id)){
            throw new Error(`Invalid accountId: ${id}`);
        }

        // Check household doesn't already have this account
        if (this.#accountIds.indexOf(id) >= 0){
            throw new Error(`Invalid accountId, already exists: ${id}`);
        }

        this.#accountIds.push(id);
    }

    removeAccountId(id){
        const i = this.#accountIds.indexOf(id);
        if (i < 0){
            throw new Error(`Account ID=${id} is not part of household ${this.getHouseholdId()}`);
        }

        this.#accountIds.splice(i, 1);
    }

    addTaskId(id){
        // Allow int
        if (!Number.isInteger(id)){
            throw new Error(`Invalid taskId: ${id}`);
        }

        // Make sure task isn't already in household
        if (this.#taskIds.indexOf(id) >= 0){
            throw new Error(`Invalid taskId, already exists: ${id}`);
        }

        this.#taskIds.push(id);
    }

    setName(name){
        // Allow string
        if (typeof(name) != typeof('') || name.length == 0){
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
        return `Household: { householdId: ${this.#householdId}, name: ${this.#name}, accountIds: [${this.#accountIds.join(', ')}], taskIds: [${this.#taskIds.join(', ')}] }`;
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