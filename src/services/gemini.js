import { GoogleGenAI } from '@google/genai';

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });

/**
 * Converts a File to a Part object for Gemini multimodal input
 */
const fileToGenerativePart = async (file) => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
            const base64Data = reader.result.split(',')[1];
            resolve({
                inlineData: {
                    data: base64Data,
                    mimeType: file.type
                }
            });
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
};

/**
 * Uses Gemini Vision to analyze a dog skin image and detect diseases.
 * This replaces the unreliable Roboflow YOLO model entirely.
 * Returns both detection results AND insights in one call.
 */
export const analyzeWithGeminiVision = async (file) => {
    const imagePart = await fileToGenerativePart(file);

    const prompt = `You are a veterinary dermatology expert AI. Analyze this image of a dog's skin carefully.

Identify ANY skin conditions, diseases, infections, parasites, irritations, or abnormalities visible in the image. Be thorough and look for:
- Bacterial infections (pyoderma, hot spots)
- Fungal infections (ringworm, yeast/malassezia)
- Parasitic conditions (mange, fleas, ticks, mites)
- Allergic dermatitis (atopic, food allergy, contact)
- Autoimmune conditions
- Tumors or growths
- Wounds, abrasions, or irritations
- Hair loss (alopecia)
- Any redness, swelling, discharge, crusting, or scaling

Return a JSON object with these keys:
{
  "detections": [
    {
      "disease": "Name of condition",
      "confidence": 85,
      "severity": "mild | moderate | severe"
    }
  ],
  "summary": "A detailed paragraph describing what you see in the image and the likely conditions",
  "precautions": "A detailed paragraph of immediate at-home precautions the owner should take",
  "recommendation": "A detailed paragraph recommending professional veterinary actions",
  "is_healthy": false
}

If the dog appears healthy with no visible skin issues, set is_healthy to true and provide an appropriate summary.
Return ONLY valid JSON, no markdown formatting.`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: [
                {
                    role: 'user',
                    parts: [
                        { text: prompt },
                        imagePart
                    ]
                }
            ],
            config: {
                responseMimeType: 'application/json'
            }
        });

        const text = response.text;
        return JSON.parse(text);
    } catch (error) {
        console.error('Gemini Vision Error:', error);
        return {
            detections: [],
            summary: "We couldn't analyze this image at the moment. The AI service may be temporarily unavailable.",
            precautions: "Please keep the affected area clean and prevent your dog from scratching or licking it.",
            recommendation: "We recommend visiting a veterinarian for an in-person examination as soon as possible.",
            is_healthy: false
        };
    }
};
