import fs from 'node:fs';

function readCounterFile(filePath){
    try {
        const data = fs.readFileSync(filePath, 'utf8');
        return parseInt(data)
    } catch (error) {
        console.log("Counter file not found, initializing to 0.");
        return 0;
    }
}

function writeCounterFile(filePath, count){
    fs.writeFileSync(filePath, count.toString(), 'utf8');
    console.log("Counter file updated to:", count);
}

 const extras = {
    readCounterFile,
    writeCounterFile
}

export default extras;