// server/server.js
const express = require('express');
const axios = require('axios');
const cors = require('cors');
require('dotenv').config({ path: '../.env' });

const app = express();
const port = 3001;

app.use(cors());
app.use(express.json());

// This is the specific URL for the IBM Granite model on the Hugging Face Inference API
const API_URL = "https://api-inference.huggingface.co/models/ibm-granite/granite-3.3-2b-instruct";
const headers = {
    "Authorization": `Bearer ${process.env.HUGGING_FACE_TOKEN}`
};

app.post('/api/generate', async (req, res) => {
    const { context, question } = req.body;
    if (!context || !question) {
        return res.status(400).json({ error: 'Context and question are required.' });
    }

    try {
        const prompt = `INSTRUCTION: Use the following context to answer the question. Your answer must be based only on the information provided in the context.\n\nCONTEXT:\n${context}\n\nQUESTION:\n${question}\n\nANSWER:`;

        const payload = {
            inputs: prompt,
            parameters: {
                max_new_tokens: 500,
                return_full_text: false
            }
        };
        
        console.log("Sending request to Hugging Face API...");
        const modelResponse = await axios.post(API_URL, payload, { headers });
        console.log("Received response from Hugging Face API.");
        
        const generatedText = modelResponse.data[0].generated_text;

        res.json({ answer: generatedText.trim() });

    } catch (error) {
        console.error("Error connecting to Hugging Face API:", error.response ? error.response.data : "An unknown error occurred");
        res.status(500).json({ error: 'Failed to get response from Hugging Face model.' });
    }
});

app.listen(port, () => {
    console.log(`Server connected to Hugging Face is running on http://localhost:${port}`);
});