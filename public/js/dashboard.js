function onNewFormSubmit(form){
    // Gray out form
    disableForm(form);

    // Get form data
    const name = document.getElementById('new_name').value;
    const body = { name };
    
    // Create household
    postAPI('/api/households', body).then(({success, data}) => {
        console.log(success, data);

        if (success){
            // Add household to table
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
    
    // Send API request
    deleteAPI('/api/households', body).then(({success, data}) => {
        if (success){
            // Remove row from table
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
    // Create table row
    const tr = document.createElement('tr');

    // Div for buttons
    const actionsDiv = document.createElement('div');
    actionsDiv.classList.add('controls');

    // Add stuff to cells
    tr.appendChild(createElement('td', td => td.innerHTML = id));
    tr.appendChild(createElement('td', td => td.innerHTML = name));
    tr.appendChild(createElement('td', td => td.appendChild(actionsDiv)));

    // View button
    actionsDiv.appendChild(createElement('button', button => {
        button.innerHTML = 'View';
        button.onclick = () => {
            // Go to household's page
            window.location = `/households/${id}`;
        }
    }));

    // Delete button
    actionsDiv.appendChild(createElement('button', button => {
        button.innerHTML = 'Delete';
        button.onclick = () => {
            // Ask for confirmation and delete household
            if (confirm(`Are you sure you wish to delete household ${name}?`)){
                deleteHousehold(id, tr);
            }
        }
    }));

    document.getElementById('households_tbody').appendChild(tr);
}

// When page loads, populate the household table
document.body.onload = () => {
    // Get all households available to user
    getAPI('/api/households').then(({success, data}) => {
        if (success){
            // Sort by ID and display them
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