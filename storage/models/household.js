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
        if (id !== null && !Number.isInteger(id)){
            throw new Error(`Invalid householdId: ${id}`);
        }

        this.#householdId = id;
    }

    addAccountId(id){
        if (!Number.isInteger(id)){
            throw new Error(`Invalid accountId: ${id}`);
        }

        if (this.#accountIds.indexOf(id) >= 0){
            throw new Error(`Invalid accountId, already exists: ${id}`);
        }

        this.#accountIds.push(id);
    }

    addTaskId(id){
        if (!Number.isInteger(id)){
            throw new Error(`Invalid taskId: ${id}`);
        }

        if (this.#taskIds.indexOf(id) >= 0){
            throw new Error(`Invalid taskId, already exists: ${id}`);
        }

        this.#taskIds.push(id);
    }

    setName(name){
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