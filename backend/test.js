require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

(async () => {
    try {
        console.log("Calling Gemini Flash Latest...");
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });
        const result = await model.generateContent("Give me 1 test question.");
        console.log("Success! Response length:", result.response.text().length);
    } catch (e) {
        console.error("Error from AI Service:", e.message);
    }
})();