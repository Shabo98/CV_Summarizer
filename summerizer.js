import OpenAI from "openai";


const client = new OpenAI({apiKey: process.env.OPENAI_API_KEY})

export async function summerizeText(text, context) {
    try {
        console.log("Summarizing text...the text length is:", text.length);

        const result = await client.responses.create({
            model: 'gpt-5-nano',
            input: `You are given text containing multiple consultants CVs concatenated together (sometimes single cv). Segment per consultant. and tailor the summary a bit toward the ${context}. Start summaries with Experience and in the form of sections. If data is missing, Do not invent. text:\n ${text}`,
        })
        console.log(result)
        return result.output_text;
    } catch (error) {    
        console.error("Error summarizing text:", error);
        throw error;     
    }
}
