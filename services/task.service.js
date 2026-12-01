const taskController = require('../storage/controllers/TaskController');
const householdController = require('../storage/controllers/HouseholdController');

async function getTaskById(taskId){
    return taskController.getTaskById(taskId);
}

async function createTask(household, creatorAccountId, assignedAccountId, title, description, priorityKey){
    if (!(priorityKey in taskController.PRIORITY)){
        throw new Error(`Invalid priority key: ${priorityKey}`);
    }

    const task = await taskController.createTask(
        creatorAccountId, assignedAccountId, title, description,
        taskController.STATUS.NOT_STARTED,
        taskController.PRIORITY[priorityKey]
    );

    household.addTaskId(task.getTaskId());
    await householdController.saveHousehold(household);

    return task;
}

async function updateTask(task, assignedAccountId, title, description, priorityKey, statusKey){
    if (assignedAccountId !== null){
        task.setAssignedAccountId(assignedAccountId);
    }

    if (title !== null){
        task.setTitle(title);
    }

    if (description !== null){
        task.setDescription(description);
    }

    if (statusKey !== null){
        task.setStatus(taskController.STATUS[statusKey]);
    }

    if (priorityKey !== null){
        task.setPriority(taskController.PRIORITY[priorityKey]);
    }

    return taskController.saveTask(task);
}

async function deleteTask(household, task){
    await household.removeTaskId(task.getTaskId());
    await householdController.saveHousehold(household);
    
    return taskController.deleteTask(task);
}

module.exports = {
    getTaskById, createTask, updateTask, deleteTask
}