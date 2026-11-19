const BaseController = require('./baseController');

const Session = require('../models/session');

const STORAGE_KEY = 'sessions';

class SessionController extends BaseController{
    #nextSessionId = null;

    constructor(){
        super(STORAGE_KEY);
    }

    #toKey(sessionId){
        // Convert ID to string
        return `${sessionId}`;
    }

    #fromKey(key){
        // Parse string to int ID
        return Number.parseInt(key);
    }

    #toObject(session){
        return {
            // Construct object that can be stored as JSON
            sessionId: session.getSessionId(),
            accountId: session.getAccountId(),
            token: session.getToken(),
            expires: session.getExpires()
        }
    }

    #fromObject({ sessionId, accountId, token, expires }){
        // Create model instance from object
        return new Session(sessionId, accountId, token, expires);
    }

    async #getNextSessionId(){
        if (this.#nextSessionId !== null){
            // If known, get next and increment
            return this.#nextSessionId++;
        }

        // If not known, get all keys
        const keys = await super.getKeys();
        if (keys.length == 0){
            // If no keys available, start from 1
            this.#nextSessionId = 2;
            return 1;
        }

        // Convert keys to account IDs
        const ids = keys.map(key => this.#fromKey(key));

        // Get largest Id
        const maxId = Math.max(...ids);
        
        // Next = max+1
        this.#nextSessionId = maxId + 2;
        return maxId + 1;
    }

    async createSession(accountId, token, expires){
        let sessionId, session;

        try {
            // Try getting next ID
            sessionId = await this.#getNextSessionId();
        } catch (error) {
            throw new Error(`Failed to get next session ID: ${error.message}`);
        }

        try {
            // Try creating model
            session = new Session(sessionId, accountId, token, expires);
        } catch (error) {
            throw new Error(`Failed to create session: ${error.message}`);
        }

        try {
            // Try saving
            await this.saveSession(session);
        } catch (error) {
            throw new Error(`Failed to save session: ${error.message}`);
        }

        console.log(`Created session: ${session.toString()}`);
        return session;
    }

    async getSessionById(sessionId){
        // Get object via key
        const key = this.#toKey(sessionId);
        const object = await super.getObject(key);

        if (!object){
            return null;
        }

        // If found, return as model
        return this.#fromObject(object);
    }

    async saveSession(session){
        const key = this.#toKey(session.getSessionId());
        const object = this.#toObject(session);
        
        return super.saveObject(key, object);
    }

    async deleteSession(session){
        if (session.getSessionId() === null){
            // If not in storage, nothing to do
            return;
        }

        // Get key and delete object
        const key = this.#toKey(session.getSessionId());
        await super.deleteObject(key);

        // If success, unset ID
        session.setSessionId(null);
    }
}

module.exports = new SessionController();