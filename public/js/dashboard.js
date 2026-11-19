function onNewFormSubmit(form){
    disableForm(form);

    const name = document.getElementById('new_name').value;
    const body = { name };
    
    postAPI('/api/households', body).then(({success, data}) => {
        console.log(success, data);

        if (success){
            const {householdId, name} = data.household;
            renderHousehold(householdId, name)
        }
        else{
            alert(`Failed to create household: ${data.message}`);
        }
    }).catch(err => {
        console.error(err);
        alert(`Error: ${err.message}`);
    }).finally(() => {
        enableForm(form);
    })
}

function deleteHousehold(id, tr){
    const body = { householdId: id };
    
    deleteAPI('/api/households', body).then(({success, data}) => {
        console.log(success, data);

        if (success){
            tr.parentElement.removeChild(tr);
        }
        else{
            alert(`Failed to delete household: ${data.message}`);
        }
    }).catch(err => {
        console.error(err);
        alert(`Error: ${err.message}`);
    })
}

function renderHousehold(id, name){
    const tr = document.createElement('tr');

    const actionsDiv = document.createElement('div');
    actionsDiv.classList.add('controls');

    tr.appendChild(createElement('td', td => td.innerHTML = id));
    tr.appendChild(createElement('td', td => td.innerHTML = name));
    tr.appendChild(createElement('td', td => td.appendChild(actionsDiv)));

    actionsDiv.appendChild(createElement('button', button => {
        button.innerHTML = 'View';
        button.onclick = () => {
            window.location = `/households/${id}`;
        }
    }));

    actionsDiv.appendChild(createElement('button', button => {
        button.innerHTML = 'Delete';
        button.onclick = () => {
            if (confirm(`Are you sure you wish to delete household ${name}?`)){
                deleteHousehold(id, tr);
            }
        }
    }));

    document.getElementById('households_tbody').appendChild(tr);
}

document.body.onload = () => {
    getAPI('/api/households').then(({success, data}) => {
        console.log(success, data);

        if (success){
            const households = data.households.sort((a, b) => a.householdId - b.householdId);
            for (let {householdId, name} of households){
                renderHousehold(householdId, name);
            }
        }
        else{
            alert(`Failed to get households: ${data.message}`);
        }
    }).catch(err => {
        console.error(err);
        alert(`Error: ${err.message}`);
    })
}