const BaseModel = require('./baseModel');

module.exports = class Session extends BaseModel{
    #sessionId = null;
    #accountId = null;
    #token = null;
    #expires = null;

    constructor(sessionId, accountId, token, expires){
        super();
        
        this.setSessionId(sessionId);
        this.setAccountId(accountId);
        this.setToken(token);
        this.setExpires(expires);
    }

    setSessionId(sessionId){
        if (!this.validateIntOrNull(sessionId)){
            throw new Error(`Invalid sessionId: ${sessionId}`);
        }

        this.#sessionId = sessionId;
    }

    setAccountId(accountId){
        if (!this.validateInt(accountId)){
            throw new Error(`Invalid accountId: ${accountId}`);
        }

        this.#accountId = accountId;
    }

    setToken(token){
        if (!this.validateString(token)){
            throw new Error(`Invalid token: ${token}`);
        }

        this.#token = token;
    }

    setExpires(expires){
        if (!this.validateInt(expires)){
            throw new Error(`Invalid expires timestamp: ${expires}`);
        }

        this.#expires = expires;
    }

    getSessionId(){
        return this.#sessionId;
    }

    getAccountId(){
        return this.#accountId;
    }

    getToken(){
        return this.#token;
    }

    getExpires(){
        return this.#expires;
    }

    toString(){
        const pairs = [
            `sessionId: ${this.#sessionId}`,
            `accountId: ${this.#accountId}`,
            `token: ${this.#token}`,
            `expires: ${this.#expires}`
        ]

        return `Session: { ${pairs.join(', ')} }`;
    }
}