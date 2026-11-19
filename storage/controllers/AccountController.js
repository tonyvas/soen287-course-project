const BaseController = require('./baseController');

const Account = require('../models/account');

const STORAGE_KEY = 'accounts';

class AccountController extends BaseController{
    #nextAccountId = null;

    constructor(){
        super(STORAGE_KEY);
    }

    #toKey(accountId){
        return `${accountId}`;
    }

    #fromKey(key){
        return Number.parseInt(key);
    }

    #toObject(account){
        return {
            accountId: account.getAccountId(),
            email: account.getEmail(),
            fname: account.getFirstName(),
            lname: account.getLastName(),
            passwordSalt: account.getPasswordSalt(),
            passwordHash: account.getPasswordHash(),
        }
    }

    #fromObject({ accountId, email, fname, lname, passwordSalt, passwordHash }){
        return new Account(accountId, email, fname, lname, passwordSalt, passwordHash);
    }

    async #getNextAccountId(){
        if (this.#nextAccountId !== null){
            // If known, get next and increment
            return this.#nextAccountId++;
        }

        // If not known, get all keys
        const keys = await super.getKeys();
        if (keys.length == 0){
            // If no keys available, start from 1
            this.#nextAccountId = 2;
            return 1;
        }

        // Convert keys to account IDs
        const ids = keys.map(key => this.#fromKey(key));

        // Get largest Id
        const maxId = Math.max(...ids);
        
        // Next = max+1
        this.#nextAccountId = maxId + 2;
        return maxId + 1;
    }

    async createAccount(email, fname, lname, passwordSalt, passwordHash){
        if (await this.getAccountByEmail(email)){
            // Make sure account with same email doesn't already exist
            throw new Error(`Account with email already exists!`);
        }

        let accountId, account;

        try {
            accountId = await this.#getNextAccountId();
        } catch (error) {
            throw new Error(`Failed to get next account ID: ${error.message}`);
        }

        try {
            account = new Account(accountId, email, fname, lname, passwordSalt, passwordHash);
        } catch (error) {
            throw new Error(`Failed to create account: ${error.message}`);
        }

        try {
            await this.saveAccount(account);
        } catch (error) {
            throw new Error(`Failed to save account: ${error.message}`);
        }

        console.log(`Created account: ${account.toString()}`);
        return account;
    }

    async getAccountById(accountId){
        const key = this.#toKey(accountId);
        const object = await super.getObject(key);

        if (!object){
            return null;
        }

        return this.#fromObject(object);
    }

    async getAccountByEmail(email){
        for (let key of await super.getKeys()){
            const object = await super.getObject(key);
            if (!object){
                continue;
            }

            if (object.email === email){
                return this.#fromObject(object);
            }
        }

        return null;
    }

    async saveAccount(account){
        const key = this.#toKey(account.getAccountId());
        const object = this.#toObject(account);

        return super.saveObject(key, object);
    }
}

module.exports = new AccountController();