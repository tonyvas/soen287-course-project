function setFormState(form, enabled){
    for (let input of form.getElementsByTagName('input')){
        input.disabled = !enabled;
    }
}

function disableForm(form){
    setFormState(form, false);
}

function enableForm(form){
    setFormState(form, true);
}

function onNewFormSubmit(form){
    disableForm(form);

    const email = document.getElementById('new_email').value;
    const fname = document.getElementById('new_fname').value;
    const lname = document.getElementById('new_lname').value;
    const pass1 = document.getElementById('new_password1').value;
    const pass2 = document.getElementById('new_password2').value;

    if (pass1 != pass2){
        return alert("Passwords don't match!");
    }

    const body = {
        email: email,
        password: pass1,
        first_name: fname,
        last_name: lname
    };

    postAPI('/api/sign-up', body).catch(err => {
        console.error(err);
        alert('Failed to sign up: API error!');
    }).then(res => {
        if (res.success){
            window.location = '/dashboard';
        }
    }).catch(err => {
        console.error(err);
        alert(`Failed to sign up!`);
    }).finally(() => {
        enableForm(form);
    })
}

function onOldFormSubmit(form){
    disableForm(form);

    const email = document.getElementById('old_email').value;
    const password = document.getElementById('old_password').value;

    const body = { email, password };
    
    postAPI('/api/sign-in', body).catch(err => {
        console.error(err);
        alert('Failed to sign in: API error!');
    }).then(res => {
        if (res.success){
            window.location = '/dashboard';
        }
    }).catch(err => {
        console.error(err);
        alert(`Failed to sign in!`);
    }).finally(() => {
        enableForm(form);
    })
}