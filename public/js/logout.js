const REDIRECT_PATH = '/';

function logout(){
    postAPI('/api/sign-out', {}).then(({success, data}) => {
        if (success){
            window.location = REDIRECT_PATH;
        }
        else{
            alert(`Failed to sign out: ${data.message}`);
        }
    }).catch(err => {
        console.error(err);
        alert(`Error: ${err.message}`);
    })
}