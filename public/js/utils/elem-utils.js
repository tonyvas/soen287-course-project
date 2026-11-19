// Create an element, call callback with element, and return it
function createElement(tagName, onCreate){
    const elem = document.createElement(tagName)
    onCreate(elem);

    return elem;
}