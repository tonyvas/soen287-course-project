const BaseModel = require('./baseModel');

const STATUSES = {
    NOT_STARTED: 0,
    IN_PROGRESS: 1,
    COMPLETED: 2,
}

const PRIORITIES = {
    LOW: 1,
    MEDIUM: 2,
    HIGH: 3,
}

module.exports = class Task extends BaseModel{
    STATUS = STATUSES;
    PRIORITY = PRIORITIES;

    #taskId = null;
    #creatorAccountId = null;
    #assignedAccountId = null;
    #title = null;
    #description = null;
    #status = null;
    #priority = null;

    constructor(taskId, creatorAccountId, assignedAccountId, title, description, status, priority){
        super();
        
        this.setTaskId(taskId);
        this.setCreatorAccountId(creatorAccountId);
        this.setAssignedAccountId(assignedAccountId);
        this.setTitle(title);
        this.setDescription(description);
        this.setStatus(status);
        this.setPriority(priority);
    }

    setTaskId(taskId){
        if (!this.validateIntOrNull(taskId)){
            throw new Error(`Invalid taskId: ${taskId}`);
        }
        
        this.#taskId = taskId;
    }

    setCreatorAccountId(accountId){
        if (!this.validateInt(accountId)){
            throw new Error(`Invalid accountId: ${accountId}`);
        }
        
        this.#creatorAccountId = accountId;
    }

    setAssignedAccountId(accountId){
        if (!this.validateInt(accountId)){
            throw new Error(`Invalid accountId: ${accountId}`);
        }
        
        this.#assignedAccountId = accountId;
    }

    setTitle(title){
        if (!this.validateString(title)){
            throw new Error(`Invalid title: ${title}`);
        }

        this.#title = title;
    }

    setDescription(description){
        if (!this.validateString(description, true)){
            throw new Error(`Invalid description: ${description}`);
        }

        this.#description = description;
    }

    setStatus(status){
        if (!this.validateInt(status) || Object.values(STATUSES).indexOf(status) < 0){
            throw new Error(`Invalid status: ${status}`);
        }

        this.#status = status;
    }

    setPriority(priority){
        if (!this.validateInt(priority) || Object.values(PRIORITIES).indexOf(priority) < 0){
            throw new Error(`Invalid priority: ${priority}`);
        }

        this.#priority = priority;
    }

    getTaskId(){
        return this.#taskId;
    }

    getCreatorAccountId(){
        return this.#creatorAccountId;
    }

    getAssignedAccountId(){
        return this.#assignedAccountId;
    }

    getTitle(){
        return this.#title;
    }

    getDescription(){
        return this.#description;
    }

    getStatus(){
        return this.#status;
    }

    getPriority(){
        return this.#priority;
    }

    toString(){
        const pairs = [
            `taskId: ${this.#taskId}`,
            `creatorAccountId: ${this.#creatorAccountId}`,
            `assignedAccountId: ${this.#assignedAccountId}`,
            `title: ${this.#title}`,
            `description: ${this.#description}`,
            `status: ${this.#status}`,
            `priority: ${this.#priority}`,
        ]

        return `Task: { ${pairs.join(', ')} }`;
    }

    toClientObject(){
        const obj = {
            taskId: this.getTaskId(),
            creatorAccountId: this.getCreatorAccountId(),
            assignedAccountId: this.getAssignedAccountId(),
            title: this.getTitle(),
            description: this.getDescription(),
            status: null,
            priority: null,
        }

        switch (this.#status) {
            case STATUSES.NOT_STARTED:
                obj.status = 'NOT_STARTED'
                break;
            case STATUSES.IN_PROGRESS:
                obj.status = 'IN_PROGRESS'
                break;
            case STATUSES.COMPLETED:
                obj.status = 'COMPLETED'
                break;
        }

        switch (this.#priority) {
            case PRIORITIES.LOW:
                obj.priority = 'LOW'
                break;
            case PRIORITIES.MEDIUM:
                obj.priority = 'MEDIUM'
                break;
            case PRIORITIES.HIGH:
                obj.priority = 'HIGH'
                break;
        }

        return obj;
    }
}