import OpenAI from "openai";


const openai = new OpenAI({apiKey: process.env.OPENAI_API_KEY})

export async function summerizeText(text) {
    try {
        console.log("Summarizing text...the text length is:", text.length);

        const response = await openai.chat.completions.create({
            model: "gpt-3.5-turbo",
            messages: [
                {role: "user", content: `Please provide a concise summary of the following text:\n${text}`}
            ],
            max_tokens: 500,
        });
        return response.choices[0].message.content;
    } catch (error) {    
        console.error("Error summarizing text:", error);
        throw error;     
    }
}