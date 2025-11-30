
import express from 'express';
import cors from 'cors';
import { GoogleGenAI, Type } from "@google/genai";

const app = express();
const port = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize Gemini
// Note: In a real environment, use process.env.API_KEY
// The prompt implies the environment variable is set in the runtime context.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

app.post('/api/analyze-complaint', async (req, res) => {
  try {
    const { description } = req.body;

    if (!description) {
      return res.status(400).json({ error: 'Description is required' });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Analyze the following crime complaint description. 
      Extract the crime category, key entities involved (people, places, objects), 
      suggest immediate next steps for investigation, and provide a brief summary.
      
      Complaint: "${description}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            category: { type: Type.STRING },
            entities: { 
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            nextSteps: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            summary: { type: Type.STRING }
          },
          required: ["category", "entities", "nextSteps", "summary"]
        }
      }
    });

    // FIX: response.text can be undefined and may have leading/trailing whitespace.
    // Added a check and used trim() for safer JSON parsing as per Gemini API guidelines.
    if (!response.text) {
      return res.status(500).json({ error: 'AI analysis returned an empty response.' });
    }
    const result = JSON.parse(response.text.trim());
    res.json(result);

  } catch (error) {
    console.error('Error calling Gemini:', error);
    res.status(500).json({ error: 'Failed to analyze complaint' });
  }
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});