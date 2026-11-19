async function fetchAPI(method, uri, body=null){
    const options = {
        method: method,
        headers: {'Content-Type': 'application/json'},
    }

    if (body !== null){
        options.body = JSON.stringify(body);
    }

    const res = await fetch(uri, options);
    
    return await res.json();
}

async function getAPI(uri){
    try {
        return fetchAPI('GET', uri);
    } catch (error) {
        throw new Error(`Failed to GET API: ${error.message}`);
    }
}

async function postAPI(uri, body){
    try {
        return fetchAPI('POST', uri, body);
    } catch (error) {
        throw new Error(`Failed to POST API: ${error.message}`);
    }
}

async function putAPI(uri, body){
    try {
        return fetchAPI('PUT', uri, body);
    } catch (error) {
        throw new Error(`Failed to PUT API: ${error.message}`);
    }
}

async function deleteAPI(uri, body){
    try {
        return fetchAPI('DELETE', uri, body);
    } catch (error) {
        throw new Error(`Failed to DELETE API: ${error.message}`);
    }
}

function createElement(tagName, onCreate){
    const elem = document.createElement(tagName);
    onCreate(elem);

    return elem;
}