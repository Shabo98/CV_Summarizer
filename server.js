import 'dotenv/config';
console.log("OPENAI KEY:", process.env.OPENAI_API_KEY ? "✅ Loaded" : "❌ Missing");
console.log("TELEGRAM_BOT_TOKEN", process.env.TELEGRAM_BOT_TOKEN? "Loaded": "not found")
import {Telegraf} from 'telegraf';
import { summerizeText } from './summerizer.js';
import fs from 'fs';
import fetch from 'node-fetch';
import extras from './lib.js'
import { Worker } from 'worker_threads';


const bot = new Telegraf(process.env.TELEGRAM_BOT_TOKEN);
const sessions = {};

bot.start((ctx)=> {
    ctx.reply("Welcome! I'm your Hasila Agent. Please upload the CV's in PDF or DOCX format to get your summary.");
})

bot.on('document', async (ctx) => {
    const file = ctx.message.document;
    const fileId = file.file_id;
    const fileName = file.file_name;
    const fileUrl = await ctx.telegram.getFileLink(fileId);
    const filePath = `./tmp_${fileName}`;

    const res = await fetch(fileUrl.href);
    const buffer = await res.arrayBuffer();
    fs.writeFileSync(filePath, Buffer.from(buffer));

    const worker = new Worker(('./thread-operation.js'), {workerData: {filePath}});
    worker.on('message', async ({ text, success }) => {
        if (success) {
            sessions.cvText = text;
            sessions.filePath = filePath;

            sessions[ctx.from.id] = {filePath};

            await ctx.reply("✅ File received! Processing your CV...");
            await ctx.reply("Please provide the context of your proposal, Nutrition, Health, Agriculture, Education, WASH, etc.");
        } else {
            await ctx.reply(`❌ Error processing file`);
        }
    })

});
bot.on('text', async (ctx) => {
    const context = ctx.message.text;

    const summary = await summerizeText(sessions.cvText, context);

    // Split the summary into chunks of 4096 characters or less
    const chunkSize = 4096;
    const chunks = summary.match(new RegExp(`.{1,${chunkSize}}`, 'g'));
    await ctx.reply('Here is your summary:\n');
    for (const chunk of chunks) {
        await ctx.reply(`${chunk}`);
    }

    fs.unlinkSync(sessions.filePath);
    delete sessions[ctx.from.id];

    let counterValue = extras.readCounterFile('./counter.txt');
    extras.writeCounterFile('./counter.txt', counterValue + 1);

});


bot.launch();
console.log("Bot is running...");
