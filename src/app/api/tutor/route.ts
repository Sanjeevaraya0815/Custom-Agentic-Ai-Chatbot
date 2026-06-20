import { NextResponse } from "next/server";
import { getGeminiModel } from "@/lib/gemini";
import { SYSTEM_TUTOR_PROMPT, getTutorPrompt } from "@/lib/prompts";

// Helper to strip markdown JSON block wrappers if the proxy doesn't support native JSON mode
function cleanJSONResponse(text: string): string {
  let cleanText = text.trim();
  
  // Remove markdown code block prefix
  if (cleanText.startsWith("```json")) {
    cleanText = cleanText.substring(7);
  } else if (cleanText.startsWith("```")) {
    cleanText = cleanText.substring(3);
  }
  
  // Remove markdown code block suffix
  if (cleanText.endsWith("```")) {
    cleanText = cleanText.substring(0, cleanText.length - 3);
  }
  
  return cleanText.trim();
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      question,
      selectedClass,
      subject,
      chapter,
      language,
      mode,
      supportMethod,
      slideCount,
      history = []
    } = body;

    if (!selectedClass || !subject || !language || !mode) {
      return NextResponse.json(
        { error: "Missing required fields: selectedClass, subject, language, or mode" },
        { status: 400 }
      );
    }

    const model = getGeminiModel();
    const prompt = getTutorPrompt(
      selectedClass,
      subject,
      chapter || "General Topic",
      language,
      mode,
      supportMethod,
      slideCount ? parseInt(slideCount, 10) : undefined
    );

    // Format chat history for Gemini API
    const formattedHistory = history.map((msg: any) => {
      let role = 'user';
      if (msg.role === 'assistant' || msg.role === 'model') {
        role = 'model';
      }
      
      let text = '';
      if (typeof msg.content === 'object' && msg.content !== null) {
        text = JSON.stringify(msg.content);
      } else {
        text = msg.content || '';
      }

      return {
        role,
        parts: [{ text }]
      };
    });

    // Clean and merge history to guarantee strict alternation of roles (user <-> model)
    const cleanedHistory: any[] = [];
    formattedHistory.forEach((msg: any) => {
      if (msg.role === 'model' && cleanedHistory.length === 0) {
        return; 
      }

      if (cleanedHistory.length === 0) {
        cleanedHistory.push(msg);
      } else {
        const lastMsg = cleanedHistory[cleanedHistory.length - 1];
        if (lastMsg.role === msg.role) {
          lastMsg.parts[0].text += "\n" + msg.parts[0].text;
        } else {
          cleanedHistory.push(msg);
        }
      }
    });

    const userMessageContent = `
Instruction Prompt:
${prompt}

User Question / Context:
${question || "Please explain this topic or generate material as instructed."}
`;

    const contents = [
      {
        role: "user",
        parts: [{ text: `SYSTEM INSTRUCTION:\n${SYSTEM_TUTOR_PROMPT}` }]
      },
      {
        role: "model",
        parts: [{ text: "Understood. I will act as the AI Learning Companion, follow all Telangana SSC teaching rules, and format my responses strictly in JSON according to your requested schemas." }]
      },
      ...cleanedHistory,
      {
        role: "user",
        parts: [{ text: userMessageContent }]
      }
    ];

    const result = await model.generateContent({
      contents,
      generationConfig: {
        responseMimeType: "application/json",
        temperature: 0.6,
      }
    });

    const responseRaw = result.response.text();
    const responseText = cleanJSONResponse(responseRaw);
    
    try {
      const parsedJSON = JSON.parse(responseText);
      return NextResponse.json(parsedJSON);
    } catch (parseErr) {
      console.error("Failed to parse Gemini response as JSON. Cleaned response text:", responseText, parseErr);
      return NextResponse.json(
        { 
          error: "Failed to parse model response as structured data", 
          rawResponse: responseRaw 
        },
        { status: 500 }
      );
    }

  } catch (error: any) {
    console.error("CRITICAL ERROR in /api/tutor route:", error);
    
    // Detect quota or rate limit failures from Gemini
    const isQuotaError = error.status === 429 || 
                         (error.message && (
                           error.message.includes("429") || 
                           error.message.toLowerCase().includes("quota") || 
                           error.message.toLowerCase().includes("rate limit")
                         ));

    if (isQuotaError) {
      return NextResponse.json(
        { 
          error: "QUOTA_EXCEEDED",
          message: "You have exceeded your daily Gemini API free tier request quota (20 requests per day for gemini-2.5-flash). Please wait for your daily limit to reset, or configure a different GEMINI_API_KEY in your .env.local file."
        },
        { status: 429 }
      );
    }

    return NextResponse.json(
      { error: error.message || "An unexpected error occurred" },
      { status: 500 }
    );
  }
}

