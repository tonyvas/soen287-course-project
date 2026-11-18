module.exports = class Account{
    #accountId = null;
    #email = null;
    #fname = null;
    #lname = null;
    #password = null;

    constructor(accountId, email, fname, lname, password){
        this.setAccountId(accountId);
        this.setEmail(email);
        this.setFirstName(fname);
        this.setLastName(lname);
        this.setPassword(password);
    }

    setAccountId(accountId){
        if (accountId !== null && !Number.isInteger(accountId)){
            throw new Error(`Invalid accountId: ${accountId}`);
        }
        
        this.#accountId = accountId;
    }

    setEmail(email){
        const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/gi;

        if (typeof(email) != typeof('') || !EMAIL_REGEX.test(email)){
            throw new Error(`Invalid email: ${email}`);
        }

        this.#email = email;
    }

    setFirstName(fname){
        if (typeof(fname) != typeof('') || fname.length == 0){
            throw new Error(`Invalid first name: ${fname}`);
        }

        this.#fname = fname;
    }

    setLastName(lname){
        if (typeof(lname) != typeof('') || lname.length == 0){
            throw new Error(`Invalid last name: ${lname}`);
        }

        this.#lname = lname;
    }

    setPassword(password){
        if (typeof(password) != typeof('') || password.length == 0){
            throw new Error(`Invalid password: ${password}`);
        }

        this.#password = password;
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

    getPassword(){
        return this.#password;
    }

    toString(){
        return `Account: { accountId: ${this.#accountId}, email: ${this.#email}, fname: ${this.#fname}, lname: ${this.#lname}, password: ${this.#password} }`;
    }
}