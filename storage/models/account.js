module.exports = class Account{
    #accountId = null;
    #email = null;
    #fname = null;
    #lname = null;
    #passwordSalt = null;
    #passwordHash = null;

    constructor(accountId, email, fname, lname, passwordSalt, passwordHash){
        this.setAccountId(accountId);
        this.setEmail(email);
        this.setFirstName(fname);
        this.setLastName(lname);
        this.setPasswordSalt(passwordSalt);
        this.setPasswordHash(passwordHash);
    }

    setAccountId(accountId){
        // Allow null or int
        if (accountId !== null && !Number.isInteger(accountId)){
            throw new Error(`Invalid accountId: ${accountId}`);
        }
        
        this.#accountId = accountId;
    }

    setEmail(email){
        const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/gi;

        // Allow string, test regex
        if (typeof(email) != typeof('') || !EMAIL_REGEX.test(email)){
            throw new Error(`Invalid email: ${email}`);
        }

        this.#email = email;
    }

    setFirstName(fname){
        // Allow string
        if (typeof(fname) != typeof('') || fname.length == 0){
            throw new Error(`Invalid first name: ${fname}`);
        }

        this.#fname = fname;
    }

    setLastName(lname){
        // Allow string
        if (typeof(lname) != typeof('') || lname.length == 0){
            throw new Error(`Invalid last name: ${lname}`);
        }

        this.#lname = lname;
    }

    setPasswordSalt(salt){
        // Allow string
        if (typeof(salt) != typeof('') || salt.length == 0){
            throw new Error(`Invalid password salt: ${salt}`);
        }

        this.#passwordSalt = salt;
    }

    setPasswordHash(hash){
        // Allow string
        if (typeof(hash) != typeof('') || hash.length == 0){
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
        return `Account: { accountId: ${this.#accountId}, email: ${this.#email}, fname: ${this.#fname}, lname: ${this.#lname}, passwordSalt: ${this.#passwordSalt}, passwordHash: ${this.#passwordHash} }`;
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