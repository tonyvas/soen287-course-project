function onAddMemberFormSubmit(form){
    disableForm(form);

    const email = document.getElementById('email_input').value;
    const body = { email };
    
    postAPI(`/api/households/${HOUSEHOLD_ID}/members`, body).then(({success, data}) => {
        if (success){
            renderMember(data.member);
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

function removeMember(id, tr){
    deleteAPI(`/api/households/${HOUSEHOLD_ID}/members/${id}`, {}).then(({success, data}) => {
        if (success){
            tr.parentElement.removeChild(tr);
        }
        else{
            alert(`Failed to remove member: ${data.message}`);
        }
    }).catch(err => {
        console.error(err);
        alert(`Error: ${err.message}`);
    })
}

function renderMember({accountId, fname, lname, email}){
    const tr = document.createElement('tr');

    const actionsDiv = document.createElement('div');
    actionsDiv.classList.add('controls');

    tr.appendChild(createElement('td', td => td.innerHTML = accountId));
    tr.appendChild(createElement('td', td => td.innerHTML = email));
    tr.appendChild(createElement('td', td => td.innerHTML = `${fname} ${lname}`));
    tr.appendChild(createElement('td', td => td.appendChild(actionsDiv)));

    actionsDiv.appendChild(createElement('button', button => {
        button.innerHTML = 'Remove';
        button.onclick = () => {
            if (confirm(`Are you sure you wish to remove ${name} from the household?`)){
                removeMember(accountId, tr);
            }
        }
    }));

    document.getElementById('members_tbody').appendChild(tr);
}

document.body.onload = () => {
    getAPI(`/api/households/${HOUSEHOLD_ID}/members`).then(({success, data}) => {
        if (success){
            const members = data.members.sort((a, b) => a.accountId - b.accountId);
            for (let member of members){
                renderMember(member);
            }
        }
        else{
            alert(`Failed to get members: ${data.message}`);
        }
    }).catch(err => {
        console.error(err);
        alert(`Error: ${err.message}`);
    })
}