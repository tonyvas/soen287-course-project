async function fetchAPI(method, uri, body=null){
    // Request JSON
    const options = {
        method: method,
        headers: {'Content-Type': 'application/json'},
    }

    if (body !== null){
        // Add body if provided
        options.body = JSON.stringify(body);
    }

    // Send request
    const res = await fetch(uri, options);
    return await res.json();
}

// Send GET request
async function getAPI(uri){
    try {
        return fetchAPI('GET', uri);
    } catch (error) {
        throw new Error(`Failed to GET API: ${error.message}`);
    }
}

// Send POST request
async function postAPI(uri, body){
    try {
        return fetchAPI('POST', uri, body);
    } catch (error) {
        throw new Error(`Failed to POST API: ${error.message}`);
    }
}

// Send PUT request
async function putAPI(uri, body){
    try {
        return fetchAPI('PUT', uri, body);
    } catch (error) {
        throw new Error(`Failed to PUT API: ${error.message}`);
    }
}

// Send DELETE request
async function deleteAPI(uri, body){
    try {
        return fetchAPI('DELETE', uri, body);
    } catch (error) {
        throw new Error(`Failed to DELETE API: ${error.message}`);
    }
}