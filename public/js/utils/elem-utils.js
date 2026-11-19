function createElement(tagName, onCreate){
    const elem = document.createElement(tagName)
    onCreate(elem);

    return elem;
}