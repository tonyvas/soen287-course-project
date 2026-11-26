module.exports = class BaseModel{
    validateInt(value){
        return Number.isInteger(value);
    }

    validateIntOrNull(value){
        return value === null || this.validateInt(value);
    }

    validateString(value, allowEmpty=false){
        return typeof(value) == typeof('') && (allowEmpty || value.length > 0);
    }

    validateEmail(value){
        const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/gi;

        return this.validateString(value) && EMAIL_REGEX.test(value);
    }

    toString(){
        throw new Error('toString() not overriden!');
    }

    toClientObject(){
        throw new Error('toClientObject() not overriden!');
    }
}