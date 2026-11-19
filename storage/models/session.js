module.exports = class Session{
    #sessionId = null;
    #accountId = null;
    #token = null;
    #expires = null;

    constructor(sessionId, accountId, token, expires){
        this.setSessionId(sessionId);
        this.setAccountId(accountId);
        this.setToken(token);
        this.setExpires(expires);
    }

    setSessionId(sessionId){
        // Allow null or int
        if (sessionId !== null && !Number.isInteger(sessionId)){
            throw new Error(`Invalid sessionId: ${sessionId}`);
        }

        this.#sessionId = sessionId;
    }

    setAccountId(accountId){
        // Allow int
        if (!Number.isInteger(accountId)){
            throw new Error(`Invalid accountId: ${accountId}`);
        }

        this.#accountId = accountId;
    }

    setToken(token){
        // Allow string
        if (typeof(token) != typeof('') || token.length == 0){
            throw new Error(`Invalid token: ${token}`);
        }

        this.#token = token;
    }

    setExpires(expires){
        // Allow int
        if (!Number.isInteger(expires)){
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
        return `Session: { sessionId: ${this.#sessionId}, accountId: ${this.#accountId}, token: ${this.#token}, expires: ${this.#expires} }`;
    }
}