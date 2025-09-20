
import { GoogleGenAI, Type } from "@google/genai";
import type { StudyMateResponse, QuizData, FlashcardData } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    keyPoints: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "A list of the most important, concise key points that directly answer the user's question."
    },
    shortNotes: {
      type: Type.STRING,
      description: "A brief, paragraph-style summary of the answer."
    },
    importantTopics: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description: "A list of key topics or terms mentioned in the answer."
    },
    citations: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Direct quotes from the provided text that support the answer. If no direct quotes apply, return an empty array."
    },
  },
  required: ["keyPoints", "shortNotes", "importantTopics", "citations"],
};

const quizQuestionSchema = {
  type: Type.OBJECT,
  properties: {
    question: { type: Type.STRING, description: "The quiz question." },
    options: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "An array of 4 distinct potential answers."
    },
    answer: {
      type: Type.STRING,
      description: "The correct answer, which must be one of the strings from the 'options' array."
    },
  },
  required: ["question", "options", "answer"],
};

const quizSchema = {
    type: Type.ARRAY,
    items: quizQuestionSchema,
};

const flashcardSchema = {
    type: Type.ARRAY,
    items: {
        type: Type.OBJECT,
        properties: {
            front: {
                type: Type.STRING,
                description: "The front of the flashcard, typically a term, concept, or a question."
            },
            back: {
                type: Type.STRING,
                description: "The back of the flashcard, containing the definition, explanation, or answer to the front."
            }
        },
        required: ["front", "back"],
    }
};

export async function getAnswerFromContext(context: string, question: string): Promise<StudyMateResponse> {
  const prompt = `
    CONTEXT:
    ---
    ${context}
    ---
    
    QUESTION: ${question}

    Based ONLY on the text provided in the CONTEXT above, provide a comprehensive and structured answer to the user's QUESTION.
    - Your answer must be derived exclusively from the provided text. Do not use any external knowledge.
    - If the context does not contain enough information, all fields in your response should clearly state that, for example, keyPoints: ["I couldn't find enough information..."].
    - Structure your response into the following categories: keyPoints, shortNotes, importantTopics, and citations.
    - 'keyPoints' should be a list of the most critical bullet points.
    - 'shortNotes' should be a concise summary paragraph.
    - 'importantTopics' should be a list of main topics or keywords discussed.
    - 'citations' must be direct quotes from the CONTEXT that support your answer.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.2,
      },
    });

    const jsonText = response.text.trim();
    if (!jsonText) {
      throw new Error("Received an empty response from the AI. The content may be restricted.");
    }

    const parsedResponse: StudyMateResponse = JSON.parse(jsonText);
    return parsedResponse;
  } catch (error) {
    console.error("Gemini API call failed:", error);
    throw new Error("Failed to get a response from the AI. Please check the console for more details.");
  }
}

export async function generateQuizFromContext(context: string, numberOfQuestions: number): Promise<QuizData> {
  const prompt = `
    CONTEXT:
    ---
    ${context}
    ---
    
    TASK: Based ONLY on the text provided in the CONTEXT above, generate a multiple-choice quiz with ${numberOfQuestions} of the most important questions that cover the key concepts in the material.
    - Each question must have 4 distinct options.
    - The correct answer for each question must be one of the provided options.
    - Questions and answers must be derived exclusively from the provided text.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: quizSchema,
        temperature: 0.5,
      },
    });

    const jsonText = response.text.trim();
    if (!jsonText) {
      throw new Error("Received an empty response from the AI. The content may be restricted.");
    }
    
    const parsedResponse: QuizData = JSON.parse(jsonText);
    
    if (!Array.isArray(parsedResponse) || parsedResponse.length === 0) {
        throw new Error("AI returned an invalid quiz format.");
    }

    return parsedResponse;
  } catch (error) {
    console.error("Gemini API call for quiz failed:", error);
    throw new Error("Failed to generate a quiz from the AI. Please check the console for more details.");
  }
}

export async function generateFlashcardsFromContext(context: string, numberOfCards: number): Promise<FlashcardData> {
  const prompt = `
    CONTEXT:
    ---
    ${context}
    ---
    
    TASK: Based ONLY on the text provided in the CONTEXT above, generate a set of ${numberOfCards} flashcards for studying.
    - Each flashcard must have a 'front' and a 'back'.
    - The 'front' should be a key term, concept, or a concise question.
    - The 'back' should be its corresponding definition, explanation, or answer.
    - The content must be derived exclusively from the provided text. Focus on the most important information.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: flashcardSchema,
        temperature: 0.4,
      },
    });

    const jsonText = response.text.trim();
    if (!jsonText) {
      throw new Error("Received an empty response from the AI. The content may be restricted.");
    }
    
    const parsedResponse: FlashcardData = JSON.parse(jsonText);
    
    if (!Array.isArray(parsedResponse) || parsedResponse.length === 0) {
        throw new Error("AI returned an invalid flashcard format.");
    }

    return parsedResponse;
  } catch (error) {
    console.error("Gemini API call for flashcards failed:", error);
    throw new Error("Failed to generate flashcards from the AI. Please check the console for more details.");
  }
}
