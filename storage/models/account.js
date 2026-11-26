const BaseModel = require('./baseModel');

module.exports = class Account extends BaseModel{
    #accountId = null;
    #email = null;
    #fname = null;
    #lname = null;
    #passwordSalt = null;
    #passwordHash = null;

    constructor(accountId, email, fname, lname, passwordSalt, passwordHash){
        super();
        
        this.setAccountId(accountId);
        this.setEmail(email);
        this.setFirstName(fname);
        this.setLastName(lname);
        this.setPasswordSalt(passwordSalt);
        this.setPasswordHash(passwordHash);
    }

    setAccountId(accountId){
        if (!this.validateIntOrNull(accountId)){
            throw new Error(`Invalid accountId: ${accountId}`);
        }
        
        this.#accountId = accountId;
    }

    setEmail(email){
        if (!this.validateEmail(email)){
            throw new Error(`Invalid email: ${email}`);
        }

        this.#email = email;
    }

    setFirstName(fname){
        if (!this.validateString(fname)){
            throw new Error(`Invalid first name: ${fname}`);
        }

        this.#fname = fname;
    }

    setLastName(lname){
        if (!this.validateString(lname)){
            throw new Error(`Invalid last name: ${lname}`);
        }

        this.#lname = lname;
    }

    setPasswordSalt(salt){
        if (!this.validateString(salt)){
            throw new Error(`Invalid password salt: ${salt}`);
        }

        this.#passwordSalt = salt;
    }

    setPasswordHash(hash){
        if (!this.validateString(hash)){
            throw new Error(`Invalid password hash: ${hash}`);
        }

        this.#passwordHash = hash;
    }

    getAccountId(){
        return this.#accountId;
    }

    getEmail(){
        return this.#email;
    }

    getFirstName(){
        return this.#fname;
    }

    getLastName(){
        return this.#lname;
    }

    getPasswordSalt(){
        return this.#passwordSalt;
    }

    getPasswordHash(){
        return this.#passwordHash;
    }

    toString(){
        const pairs = [
            `accountId: ${this.#accountId}`,
            `fname: ${this.#fname}`,
            `lname: ${this.#lname}`,
            `email: ${this.#email}`
        ]

        return `Account: { ${pairs.join(', ')} }`;
    }

    toClientObject(){
        return {
            accountId: this.getAccountId(),
            fname: this.getFirstName(),
            lname: this.getLastName(),
            email: this.getEmail(),
        }
    }
}