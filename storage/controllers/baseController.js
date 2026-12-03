const path = require('path');
const fs = require('fs');

const DATA_ROOT_DIRPATH = path.join(__dirname, '..', 'data');
const EXTENSION = 'json';

module.exports = class BaseController{
    #dataDirpath = null;

    constructor(name){
        this.#dataDirpath = path.join(DATA_ROOT_DIRPATH, name);

        try {
            // Make storage directory if needed
            if (!fs.existsSync(this.#dataDirpath)){
                fs.mkdirSync(this.#dataDirpath, {recursive: true});
            }
        } catch (error) {
            throw new Error(`Failed to creating storage directory: ${error.message}`);
        }
    }

    #fileNameToPath(fname){
        return path.join(this.#dataDirpath, fname);
    }

    #filePathToName(fpath){
        return path.basename(fpath);
    }

    #filePathToKey(fpath){
        // Remove .json extension from name
        const fname = this.#filePathToName(fpath);
        return fname.substring(0, fname.length - 1 - EXTENSION.length);
    }

    #keyToFilePath(key){
        // Add .json extension
        const fname = `${key}.${EXTENSION}`
        return this.#fileNameToPath(fname);
    }

    async #readObject(fpath){
        return new Promise((resolve, reject) => {
            if (!fs.existsSync(fpath)){
                // If file doesn't exist
                return resolve(null);
            }

            // Try reading and parsing JSON
            fs.readFile(fpath, 'utf-8', (err, data) => {
                if (err){
                    return reject(err);
                }

                resolve(JSON.parse(data));
            })
        })
    }

    async #writeObject(fpath, object){
        return new Promise((resolve, reject) => {
            // Try writing JSON
            fs.writeFile(fpath, JSON.stringify(object), 'utf-8', (err => {
                if (err){
                    reject(err);
                }
                else{
                    resolve();
                }
            }))
        })
    }

    async #unlinkObject(fpath){
        return new Promise((resolve, reject) => {
            // Try deleting file
            fs.unlink(fpath, (err => {
                if (err){
                    reject(err);
                }
                else{
                    resolve();
                }
            }))
        })
    }

    async getKeys(){
        return new Promise((resolve, reject) => {
            fs.readdir(this.#dataDirpath, (err, fnames) => {
                if (err){
                    return reject(err);
                }

                // Return keys
                const keys = fnames.filter(fname => {
                    // Keep only files ending with .json
                    return fname.endsWith(`.${EXTENSION}`);
                }).map(fname => {
                    // Get key from file
                    const fpath = this.#fileNameToPath(fname);
                    return this.#filePathToKey(fpath);
                });

                resolve(keys);
            })
        })
    }

    async getObject(key){
        if (!key){
            throw new Error(`Invalid key: ${key}`);
        }

        const fpath = this.#keyToFilePath(key);
        return this.#readObject(fpath);
    }

    async saveObject(key, object){
        if (!key){
            throw new Error(`Invalid key: ${key}`);
        }

        const fpath = this.#keyToFilePath(key);
        return this.#writeObject(fpath, object);
    }

    async deleteObject(key){
        if (!key){
            throw new Error(`Invalid key: ${key}`);
        }
        
        const fpath = this.#keyToFilePath(key);
        return this.#unlinkObject(fpath);
    }
}