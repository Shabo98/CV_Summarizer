import 'dotenv/config';
import {Telegraf} from 'telegraf';
import { extractText } from './extract.js';
import { summerizeText } from './summerizer.js';
import fs from 'fs';
import fetch from 'node-fetch';
import extras from './lib.js';


const bot = new Telegraf(process.env.TELEGRAM_BOT_TOKEN);
const sessions = {};

bot.start((ctx)=> {
    ctx.reply("Welcome! I'm your Hasila bot. Please upload your CV in PDF or DOCX format to get your summary.");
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

    sessions[ctx.from.id] = {filePath};

    await ctx.reply("✅ File received! Processing your CV...");

    const text = await extractText(filePath);
    const summary = await summerizeText(text);

    await ctx.reply(`Here is the summary of your file:\n\n${summary}`);

    fs.unlinkSync(filePath);
    delete sessions[ctx.from.id];

    var counterValue = extras.readCounterFile('./counter.txt');

    extras.writeCounterFile('./counter.txt', counterValue + 1);

});

bot.launch();
console.log("Bot is running...");