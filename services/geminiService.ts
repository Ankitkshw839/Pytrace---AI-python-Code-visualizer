import { GoogleGenAI, Type, Schema } from "@google/genai";
import { TraceResponse } from "../types";

const SYSTEM_INSTRUCTION = `
You are an expert Python code execution tracer. 
Your task is to analyze the provided Python code and simulate its execution line-by-line.

Return a JSON object containing an ordered list of execution 'steps'.

Rules:
1.  **steps**: An array where each element represents a state change or a significant line execution.
2.  **line**: The 1-based line number currently being executed.
3.  **variables**: A list of objects, each having a 'name' and 'value', representing the state of local variables *after* the line executes. Values should be string representations (e.g., "[1, 2]", "'hello'").
4.  **output**: The cumulative stdout content up to this point.
5.  **explanation**: A concise, one-sentence explanation of what happened at this step (e.g., "x is incremented by 1", "Loop condition checked").
6.  If the code has loops, generate a step for each iteration's line executions.
7.  Keep the trace reasonable in length; if an infinite loop is detected or the loop is huge, summarize or cut off after ~20-30 iterations, adding a note in the explanation.
8.  Handle errors gracefully by adding a final step describing the error if the code would crash.
`;

const RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    steps: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          line: { type: Type.INTEGER, description: "1-based line number" },
          variables: {
            type: Type.ARRAY,
            description: "List of current local variables.",
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                value: { type: Type.STRING },
              },
              required: ["name", "value"],
            },
          },
          output: { type: Type.STRING, description: "Cumulative standard output" },
          explanation: { type: Type.STRING, description: "Brief description of the action" },
        },
        required: ["line", "variables", "output", "explanation"],
      },
    },
  },
  required: ["steps"],
};

export const tracePythonCode = async (code: string): Promise<TraceResponse> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Trace this Python code:\n\n${code}`,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: RESPONSE_SCHEMA,
        temperature: 0.1, // Low temperature for deterministic tracing
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");

    const rawData = JSON.parse(text);
    
    // Transform the raw variables array into a Record<string, string>
    const steps = rawData.steps.map((step: any) => {
      const variableRecord: Record<string, string> = {};
      if (Array.isArray(step.variables)) {
        step.variables.forEach((v: { name: string; value: string }) => {
          variableRecord[v.name] = v.value;
        });
      }
      return {
        ...step,
        variables: variableRecord,
      };
    });

    return { steps };
  } catch (error) {
    console.error("Gemini Trace Error:", error);
    throw error;
  }
};
