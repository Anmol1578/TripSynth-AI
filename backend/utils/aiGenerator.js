const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const MODEL_CHAIN = ["gemini-2.5-flash", "gemini-2.5-flash-lite", "gemini-2.0-flash"];

const sharedAiConfig = {
  responseMimeType: "application/json",
  responseSchema: {
    type: "OBJECT",
    properties: {
      isValidTravelDocument: {
        type: "BOOLEAN",
        description:
          "Always true for text-generations, or conditional for file checks.",
      },
      tripName: { type: "STRING" },
      duration: { type: "STRING" },
      extractedDetails: {
        type: "OBJECT",
        description:
          "Travel receipt details. Can contain empty strings if document is invalid.",
        properties: {
          type: { type: "STRING" },
          confirmationNumber: { type: "STRING" },
          startDate: { type: "STRING" },
        },
        required: ["type", "confirmationNumber", "startDate"],
      },
      packingList: {
        type: "ARRAY",
        items: {
          type: "OBJECT",
          properties: {
            item: { type: "STRING" },
            isCompleted: { type: "BOOLEAN" },
          },
          required: ["item", "isCompleted"],
        },
      },
      days: {
        type: "ARRAY",
        items: {
          type: "OBJECT",
          properties: {
            dayNumber: { type: "INTEGER" },
            title: { type: "STRING" },
            activities: {
              type: "ARRAY",
              items: {
                type: "OBJECT",
                properties: {
                  time: { type: "STRING" },
                  activity: { type: "STRING" },
                },
                required: ["time", "activity"],
              },
            },
          },
          required: ["dayNumber", "title", "activities"],
        },
      },
    },
    required: [
      "isValidTravelDocument",
      "tripName",
      "duration",
      "extractedDetails",
      "packingList",
      "days",
    ],
  },
};

const isTransientError = (err) => {
  const status = err?.status || err?.code;
  return status === 503 || status === 429 || /high demand|unavailable|overloaded/i.test(err?.message || "");
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const generateWithFallback = async (contents) => {
  let lastError;

  for (const model of MODEL_CHAIN) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const aiResponse = await ai.models.generateContent({
          model,
          contents,
          config: sharedAiConfig,
        });
        return JSON.parse(aiResponse.text);
      } catch (err) {
        lastError = err;
        if (!isTransientError(err)) {
          throw err;
        }
        console.warn(
          `Gemini ${model} transient error (attempt ${attempt}): ${err.message}`,
        );
        if (attempt < 2) {
          await sleep(1500);
        }
      }
    }
  }

  throw lastError;
};

// --- CORE 01: Multi-modal File Parsing ---
exports.analyzeDocumentAndGenerateItinerary = async (fileUrl, mimeType) => {
  try {
    const response = await fetch(fileUrl);
    const arrayBuffer = await response.arrayBuffer();
    const base64Data = Buffer.from(arrayBuffer).toString("base64");

    const prompt = `
      You are an elite travel coordinator data validation engine.
      
      CRITICAL TASKS:
      1. Inspect the provided image or file thoroughly.
      2. Set "isValidTravelDocument" to true ONLY if the document is a flight ticket, boarding pass, hotel voucher, confirmation letter, booking confirmation invoice, train pass, or vehicle rental receipt.
      3. Set "isValidTravelDocument" to false if the file is an unrelated image, selfie, regular person photo, animal, landscape, meme, generic screenshot, or non-travel documentation text.
      4. If "isValidTravelDocument" is false, you MUST still respect the JSON schema layout: set "tripName" and "duration" to "Invalid Document", provide empty strings inside "extractedDetails", and return empty arrays [] for "packingList" and "days".
      5. If valid, extract reference numbers, temporal dates, metadata timelines, and generate an interactive packing list inside "packingList".
    `;

    return await generateWithFallback([
      prompt,
      {
        inlineData: {
          mimeType: mimeType,
          data: base64Data,
        },
      },
    ]);
  } catch (error) {
    console.error("AI Generation Error details:", error);
    throw new Error("Failed to extract data and build itinerary via AI.");
  }
};

// --- CORE 02: Pure Text Prompt Synthesis ---
exports.generateItineraryFromPrompt = async (userPrompt) => {
  try {
    const structuralInstruction = `
      You are an expert travel coordinator. Create a comprehensive, realistic travel itinerary based entirely on the user's instructions.
      
      User Intent Directives:
      "${userPrompt}"

      CRITICAL TASKS:
      1. Synthesize a creative trip Name, Duration, and sequential Day-by-Day timeline structure.
      2. Generate a destination-optimized checklist tracking matrix within "packingList".
      3. Since this is a raw text-synthesis request, always return true for "isValidTravelDocument".
      4. Provide relevant fallback strings for "extractedDetails" (e.g., type: "Custom Prompt", confirmationNumber: "N/A").
    `;

    return await generateWithFallback(structuralInstruction);
  } catch (error) {
    console.error("AI Text Prompt Synthesis Error:", error);
    throw new Error(
      "Failed to synthesize itinerary via custom text parameters.",
    );
  }
};
