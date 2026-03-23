const { GoogleGenerativeAI } = require("@google/generative-ai");

exports.generateQuizQuestions = async (topicName) => {
  // Check if API key exists
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_gemini_api_key_here') {
    throw new Error('GEMINI_API_KEY_MISSING');
  }

  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });

    const prompt = `You are an expert exam setter. Generate exactly 10 unique multiple-choice questions for the topic: "${topicName}".
Return ONLY a valid JSON array of objects. Do not include markdown formatting like \`\`\`json or any conversational text.
Each object MUST strictly follow this exact format:
{
  "question": "The text of the question?",
  "options": ["Option 1", "Option 2", "Option 3", "Option 4"],
  "correctIndex": 0, // Number between 0-3 indicating the correct option
  "explanation": "A 1-2 sentence explanation of why the answer is correct."
}`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Clean up potential markdown formatting included by LLM
    let cleanJson = text.trim();
    if (cleanJson.startsWith('```json')) {
      cleanJson = cleanJson.replace(/^```json/i, '').replace(/```$/g, '').trim();
    } else if (cleanJson.startsWith('```')) {
      cleanJson = cleanJson.replace(/^```/, '').replace(/```$/, '').trim();
    }

    const questions = JSON.parse(cleanJson);

    // Validate schema
    if (!Array.isArray(questions) || questions.length < 5) {
      throw new Error("Invalid output from LLM");
    }

    return questions;
  } catch (error) {
    console.error("Gemini API Error:", error);
    if (error.message === 'GEMINI_API_KEY_MISSING') throw error;

    if (error.message.includes('429') || error.message.includes('Quota exceeded')) {
      throw new Error("Gemini AI is cooling down (Free API Rate Limit). Please wait 60 seconds and click Retry!");
    }

    throw new Error(error.message || "Failed to generate questions. Please try again.");
  }
};
