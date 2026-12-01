const BaseController = require('./baseController');

const Task = require('../models/task');

const STORAGE_KEY = 'tasks';

class TaskController extends BaseController{
    STATUS = Task.STATUS;
    PRIORITY = Task.PRIORITY;
    
    #nextTaskId = null;

    constructor(){
        super(STORAGE_KEY);
    }

    #toKey(taskId){
        return `${taskId}`;
    }

    #fromKey(key){
        return Number.parseInt(key);
    }

    #toObject(task){
        return {
            taskId: task.getTaskId(),
            creatorAccountId: task.getCreatorAccountId(),
            assignedAccountId: task.getAssignedAccountId(),
            title: task.getTitle(),
            description: task.getDescription(),
            status: task.getStatus(),
            priority: task.getPriority(),
        }
    }

    #fromObject({ taskId, creatorAccountId, assignedAccountId, title, description, status, priority }){
        return new Task(taskId, creatorAccountId, assignedAccountId, title, description, status, priority);
    }

    async #getNextTaskId(){
        if (this.#nextTaskId !== null){
            // If known, get next and increment
            return this.#nextTaskId++;
        }

        // If not known, get all keys
        const keys = await super.getKeys();
        if (keys.length == 0){
            // If no keys available, start from 1
            this.#nextTaskId = 2;
            return 1;
        }

        // Convert keys to task IDs
        const ids = keys.map(key => this.#fromKey(key));

        // Get largest Id
        const maxId = Math.max(...ids);
        
        // Next = max+1
        this.#nextTaskId = maxId + 2;
        return maxId + 1;
    }

    async createTask(creatorAccountId, assignedAccountId, title, description, status, priority){
        let taskId, task;

        try {
            taskId = await this.#getNextTaskId();
        } catch (error) {
            throw new Error(`Failed to get next task ID: ${error.message}`);
        }

        try {
            task = new Task(taskId, creatorAccountId, assignedAccountId, title, description, status, priority);
        } catch (error) {
            throw new Error(`Failed to create task: ${error.message}`);
        }

        try {
            await this.saveTask(task);
        } catch (error) {
            throw new Error(`Failed to save task: ${error.message}`);
        }

        console.log(`Created task: ${task.toString()}`);
        return task;
    }

    async getTaskById(taskId){
        const key = this.#toKey(taskId);
        const object = await super.getObject(key);

        if (!object){
            return null;
        }

        return this.#fromObject(object);
    }

    async saveTask(task){
        const key = this.#toKey(task.getTaskId());
        const object = this.#toObject(task);

        return super.saveObject(key, object);
    }

    async deleteTask(task){
        if (task.getTaskId() === null){
            // If not in storage, nothing to do
            return;
        }

        // Get key and delete object
        const key = this.#toKey(task.getTaskId());
        await super.deleteObject(key);

        // If success, unset ID
        task.setTaskId(null);
    }
}

module.exports = new TaskController();