function setFormState(form, enabled){
    for (let input of form.getElementsByTagName('input')){
        input.disabled = !enabled;
    }
}

// Gray out form
function disableForm(form){
    setFormState(form, false);
}

// Restore form
function enableForm(form){
    setFormState(form, true);
}