const REDIRECT_PATH = '/';

function logout(){
    // Send API request to sign out
    // Removes session on server and cookie on client
    postAPI('/api/sign-out', {}).then(({success, data}) => {
        if (success){
            // Go to home page if success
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