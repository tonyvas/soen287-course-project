function logout(){
    postAPI('/api/sign-out', {}).catch(err => {
        console.error(err);
        alert('Failed to sign out: API error!');
    }).then(res => {
        if (res.success){
            window.location = '/';
        }
    }).catch(err => {
        console.error(err);
        alert(`Failed to sign out!`);
    })
}

document.body.onload = () => {
    logout();
}