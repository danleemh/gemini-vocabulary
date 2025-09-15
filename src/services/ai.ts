import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = process.env.REACT_APP_GEMINI_API_KEY;

if (!API_KEY) {
  throw new Error("Missing REACT_APP_GEMINI_API_KEY environment variable");
}

const genAI = new GoogleGenerativeAI(API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

/**
 * A robust function to extract a JSON object from a string.
 * It looks for the first '{' or '[' and the last '}' or ']'.
 * @param text The text containing the JSON.
 * @returns The parsed JSON object.
 */
const extractJson = (text: string) => {
  console.log("Raw AI Response:", text);
  // Find the first '{' or '[' to determine the start of the JSON.
  const firstBracket = text.indexOf('[');
  const firstBrace = text.indexOf('{');
  let start = -1;

  if (firstBracket !== -1 && (firstBrace === -1 || firstBracket < firstBrace)) {
    start = firstBracket;
  } else if (firstBrace !== -1) {
    start = firstBrace;
  }

  if (start === -1) {
    throw new Error("Could not find a starting '{' or '[' in the response.");
  }

  // Find the last '}' or ']' to determine the end of the JSON.
  const lastBracket = text.lastIndexOf(']');
  const lastBrace = text.lastIndexOf('}');
  let end = -1;

  if (lastBracket !== -1 && (lastBrace === -1 || lastBracket > lastBrace)) {
    end = lastBracket;
  } else if (lastBrace !== -1) {
    end = lastBrace;
  }

  if (end === -1) {
    throw new Error("Could not find a closing '}' or ']' in the response.");
  }

  const jsonString = text.substring(start, end + 1);
  return JSON.parse(jsonString);
};


export const generateVocabulary = async (lexileLevel: number, count: number) => {
  const prompt = `Act as an expert in elementary English education. Generate a list of ${count} essential vocabulary words, in JSON format, for a student at a Lexile level of ${lexileLevel}L. The JSON should be an array of objects, where each object has "word", "definition", and "exampleSentence" properties.`;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = await response.text();
    return extractJson(text);
  } catch (error) {
    console.error("Error generating vocabulary:", error);
    return [];
  }
};

export const generateAssessmentQuestions = async () => {
  const prompt = `
    Act as an expert in elementary English education creating a Lexile level assessment.
    Generate 10 multiple-choice questions to evaluate a child's vocabulary level, ranging from 1st to 6th grade difficulty.
    Return the questions in a JSON array format. Each object in the array should have the following structure:
    {
      "question": "Which word means 'very big'?",
      "highlight": "very big",
      "options": ["Tiny", "Huge", "Red", "Fast"],
      "correctAnswer": "Huge",
      "lexileLevel": 400
    }
    Ensure the questions cover a mix of Lexile levels (e.g., 200L, 400L, 600L, 800L, 1000L).
  `;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = await response.text();
    return extractJson(text);
  } catch (error) {
    console.error("Error generating assessment questions:", error);
    return [];
  }
}

export const generateExercisesForWords = async (words: string[]) => {
  const prompt = `
    Act as an expert elementary English teacher.
    Generate a fun and engaging learning session with 5 exercises for the following words: ${words.join(', ')}.
    The session should include a mix of the following exercise types:
    - "Word-Image Match": Provide a word and four distinct, simple, and visually clear 'imageDescriptions' for a text-to-image model. One description must match the word. The other three should be plausible distractors. For example, for the word 'happy', you could provide descriptions like 'a smiling cartoon sun', 'a child laughing on a swing', 'a crying baby', 'a thunderstorm'.
    - "Sentence Completion": Provide a sentence with a blank and a few options to fill it in.
    - "Contextual Riddle": Provide a riddle where the answer is one of the vocabulary words.

    Return the exercises in a JSON array format. Each object in the array should have:
    {
      "type": "Word-Image Match" | "Sentence Completion" | "Contextual Riddle",
      "word": "(the target word for the exercise)",
      "question": "(the question or instruction)",
      "options": "(an array of imageDescriptions for Word-Image Match, or strings for other types)",
      "correctAnswer": "(the correct description or answer)"
    }
  `;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = await response.text();
    return extractJson(text);
  } catch (error) {
    console.error("Error generating exercises:", error);
    return [];
  }
}

export const generateHint = async (question: string, incorrectAnswer: string): Promise<string> => {
  const prompt = `For the question "${question}", the user incorrectly answered "${incorrectAnswer}". Provide a short, one-sentence hint to help them find the right answer without giving it away.`;
  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error("Error generating hint:", error);
    return "Try thinking about it a different way!"; // Fallback hint
  }
};

// This function now calls the Gemini API to generate an image and returns a Data URL.
export const generateImage = async (description: string): Promise<string> => {
  console.log(`Generating image for: ${description}`);
  try {
    // Get the specific model for image generation
    const imageModel = genAI.getGenerativeModel({ model: "gemini-2.5-flash-image-preview" });

    const result = await imageModel.generateContent(description);
    const response = await result.response;
    const firstCandidate = response.candidates?.[0];

    if (!firstCandidate || !firstCandidate.content.parts) {
      throw new Error("No content parts found in the response.");
    }

    for (const part of firstCandidate.content.parts) {
      if (part.inlineData) {
        const imageData = part.inlineData.data;
        const mimeType = part.inlineData.mimeType;
        // Return a Data URL to be used directly in an <img> src attribute
        return `data:${mimeType};base64,${imageData}`;
      }
    }
    // Fallback if no image data is found
    throw new Error("No image data found in the response.");

  } catch (error) {
    console.error("Error generating image:", error);
    // Return a placeholder error image
    return `https://via.placeholder.com/150/D0021B/FFFFFF?text=Error`;
  }
};