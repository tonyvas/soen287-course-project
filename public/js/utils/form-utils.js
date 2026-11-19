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