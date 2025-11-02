import { extractText } from "./extract.js";
import { parentPort, workerData } from "node:worker_threads";

async function extractor() {
    const { filePath } = workerData;
    try {
        const text = await extractText(filePath);
        parentPort.postMessage({ text , success: true});
    } catch (error) {
        parentPort.postMessage({ error: error.message });
    }
}
extractor();