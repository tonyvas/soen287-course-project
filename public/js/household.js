const STATUS_NOT_STARTED = 'NOT_STARTED'
const STATUS_IN_PROGRESS = 'IN_PROGRESS'
const STATUS_COMPLETED = 'COMPLETED'

const PRIORITY_LOW = 'LOW'
const PRIORITY_MEDIUM = 'MEDIUM'
const PRIORITY_HIGH = 'HIGH'

let tasks = [];
let members = [];

function clearModalForms(){
    const forms = document.getElementById('modal_overlay').getElementsByTagName('form');
    for (let form of forms){
        form.reset();
    }
}

function showModal(id){
    hideModals();

    document.getElementById('modal_overlay').classList.remove('hidden');
    document.getElementById(id).classList.remove('hidden');
    document.body.classList.add('no_scroll');
}

function hideModals(){
    const overlay = document.getElementById('modal_overlay');
    overlay.classList.add('hidden');

    for (const modal of overlay.children){
        modal.classList.add('hidden');
    }

    document.body.classList.remove('no_scroll');
}

function onAddTaskButtonClick(){
    clearModalForms();
    showModal('new_task_modal');

    const assignedMemberSelect = document.getElementById('new_task_assigned');
    while (assignedMemberSelect.children.length > 0){
        assignedMemberSelect.removeChild(assignedMemberSelect.children[0]);
    }

    for (let member of members){
        assignedMemberSelect.appendChild(createElement('option', option => {
            option.value = member.accountId;
            option.innerHTML = `${member.fname} ${member.lname} (${member.email})`;
        }))
    }
}

function onEditTaskButtonClick(task){
    clearModalForms();
    showModal('edit_task_modal');

    document.getElementById('edit_task_id').value = task.taskId;
    document.getElementById('edit_task_title').value = task.title;
    document.getElementById('edit_task_description').value = task.description;

    const assignedMemberSelect = document.getElementById('edit_task_assigned');
    const prioritySelect = document.getElementById('edit_task_priority');
    const statusSelect = document.getElementById('edit_task_status');

    while (assignedMemberSelect.children.length > 0){
        assignedMemberSelect.removeChild(assignedMemberSelect.children[0]);
    }

    for (let member of members){
        assignedMemberSelect.appendChild(createElement('option', option => {
            option.value = member.accountId;
            option.innerHTML = `${member.fname} ${member.lname} (${member.email})`;

            if (member.accountId === task.assignedAccountId){
                option.selected = true;
            }
        }))
    }
    
    for (let option of prioritySelect.options){
        if (option.value == task.priorityKey){
            option.selected = true;
        }
    }

    for (let option of statusSelect.options){
        if (option.value == task.statusKey){
            option.selected = true;
        }
    }
}

function onAddTaskFormSubmit(form){
    const body = {
        assignedAccountId: document.getElementById('new_task_assigned').value,
        title: document.getElementById('new_task_title').value,
        description: document.getElementById('new_task_description').value,
        priorityKey: document.getElementById('new_task_priority').value,
    };
    
    postAPI(`/api/households/${HOUSEHOLD_ID}/tasks`, body).then(({success, data}) => {
        if (success){
            tasks.push(data.task);
            renderTasks();

            hideModals();
        }
        else{
            alert(`Failed to add task: ${data.message}`);
        }

    }).catch(err => {
        console.error(err);
        alert(`Error: ${err.message}`);
    })
}

function onEditTaskFormSubmit(form){
    const taskId = document.getElementById('edit_task_id').value;

    const body = {
        assignedAccountId: document.getElementById('edit_task_assigned').value,
        title: document.getElementById('edit_task_title').value,
        description: document.getElementById('edit_task_description').value,
        priorityKey: document.getElementById('edit_task_priority').value,
        statusKey: document.getElementById('edit_task_status').value,
    };
    
    putAPI(`/api/households/${HOUSEHOLD_ID}/tasks/${taskId}`, body).then(({success, data}) => {
        if (success){
            for (let i = 0; i < tasks.length; i++){
                if (tasks[i].taskId === data.task.taskId){
                    tasks[i] = data.task;
                }
            }

            renderTasks();

            hideModals();
        }
        else{
            alert(`Failed to add task: ${data.message}`);
        }

    }).catch(err => {
        console.error(err);
        alert(`Error: ${err.message}`);
    })
}

function onAddMemberFormSubmit(form){
    disableForm(form);

    const email = document.getElementById('email_input').value;
    const body = { email };
    
    postAPI(`/api/households/${HOUSEHOLD_ID}/members`, body).then(({success, data}) => {
        if (success){
            members.push(data.member);
            renderMembers();
        }
        else{
            alert(`Failed to add member: ${data.message}`);
        }
    }).catch(err => {
        console.error(err);
        alert(`Error: ${err.message}`);
    }).finally(() => {
        enableForm(form);
    })
}

function removeTask(id){
    deleteAPI(`/api/households/${HOUSEHOLD_ID}/tasks/${id}`, {}).then(({success, data}) => {
        if (success){
            tasks = tasks.filter(task => task.taskId != id);
            renderTasks();
        }
        else{
            alert(`Failed to remove task: ${data.message}`);
        }
    }).catch(err => {
        console.error(err);
        alert(`Error: ${err.message}`);
    })
}

function removeMember(id){
    deleteAPI(`/api/households/${HOUSEHOLD_ID}/members/${id}`, {}).then(({success, data}) => {
        if (success){
            members = members.filter(member => member.accountId != id);
            renderMembers();
        }
        else{
            alert(`Failed to remove member: ${data.message}`);
        }
    }).catch(err => {
        console.error(err);
        alert(`Error: ${err.message}`);
    })
}

function renderTask(container, task){
    const {taskId, assignedAccountId, title, description, priorityKey} = task;

    container.appendChild(createElement('div', card => {
        card.classList.add('card');

        card.appendChild(createElement('span', span => {
            span.classList.add('title');
            span.innerHTML = `${taskId} - ${title}`;
        }));

        card.appendChild(createElement('span', span => {
            span.classList.add('description');
            span.innerHTML = description;
        }));

        card.appendChild(createElement('span', span => {
            span.classList.add('assigned');
            
            const member = members.find(m => m.accountId === assignedAccountId);

            if (member){
                span.innerHTML = `${member.fname} ${member.lname}`;
            }
            else{
                span.innerHTML = `Unknown member`;
            }
        }));

        card.appendChild(createElement('span', span => {
            span.classList.add('priority');
            
            if (priorityKey == PRIORITY_LOW){
                span.classList.add('low');
            }
            else if (priorityKey == PRIORITY_MEDIUM){
                span.classList.add('medium');
            }
            else if (priorityKey == PRIORITY_HIGH){
                span.classList.add('high');
            }

            span.innerHTML = priorityKey;
        }));

        card.appendChild(createElement('div', actionsDiv => {
            actionsDiv.classList.add('actions');

            actionsDiv.appendChild(createElement('button', button => {
                button.innerHTML = 'Edit';

                button.onclick = () => {
                    onEditTaskButtonClick(task)
                }
            }))

            actionsDiv.appendChild(createElement('button', button => {
                button.innerHTML = 'Remove';

                button.onclick = () => {
                    if (confirm(`Are you sure you wish to remove task?`)){
                        removeTask(taskId);
                    }
                }
            }))
        }));
    }))
}

function renderTasks(){
    const notStartedContainer = document.getElementById('tasks_not_started');
    const inProgressContainer = document.getElementById('tasks_in_progress');
    const completedContainer = document.getElementById('tasks_completed');

    for (let container of [notStartedContainer, inProgressContainer, completedContainer]){
        while (container.children.length > 0){
            container.removeChild(container.children[0]);
        }
    }

    for (let task of tasks){
        const statusKey = task.statusKey;
        if (statusKey == STATUS_NOT_STARTED){
            renderTask(notStartedContainer, task);
        }
        else if (statusKey == STATUS_IN_PROGRESS){
            renderTask(inProgressContainer, task);
        }
        else if (statusKey == STATUS_COMPLETED){
            renderTask(completedContainer, task);
        }
        else{
            throw new Error(`Could not determine task status: ${statusKey}`);
        }
    }
}

async function loadTasks(){
    return getAPI(`/api/households/${HOUSEHOLD_ID}/tasks`).then(({success, data}) => {
        if (success){
            tasks = data.tasks.sort((a, b) => a.taskId - b.taskId);
            renderTasks();
        }
        else{
            alert(`Failed to get tasks: ${data.message}`);
        }
    }).catch(err => {
        console.error(err);
        alert(`Error: ${err.message}`);
    })
}

function renderMember(container, {accountId, fname, lname, email}){
    container.appendChild(createElement('tr', tr => {
        tr.appendChild(createElement('td', td => td.innerHTML = accountId));
        tr.appendChild(createElement('td', td => td.innerHTML = email));
        tr.appendChild(createElement('td', td => td.innerHTML = `${fname} ${lname}`));

        tr.appendChild(createElement('td', td => {
            td.appendChild(createElement('div', actionsDiv => {
                actionsDiv.classList.add('controls');

                actionsDiv.appendChild(createElement('button', button => {
                    button.innerHTML = 'Remove';
                    button.onclick = () => {
                        if (confirm(`Are you sure you wish to remove ${name} from the household?`)){
                            removeMember(accountId);
                        }
                    }
                }));
            }))
        }));
    }));
}

function renderMembers(){
    const container = document.getElementById('members_tbody');

    while (container.children.length > 0){
        container.removeChild(container.children[0]);
    }

    for (let member of members){
        renderMember(container, member);
    }
}

async function loadMembers(){
    return getAPI(`/api/households/${HOUSEHOLD_ID}/members`).then(({success, data}) => {
        if (success){
            members = data.members.sort((a, b) => a.accountId - b.accountId);
            renderMembers();
        }
        else{
            alert(`Failed to get members: ${data.message}`);
        }
    }).catch(err => {
        console.error(err);
        alert(`Error: ${err.message}`);
    })
}

document.body.onload = async () => {
    await loadMembers();
    await loadTasks();
}