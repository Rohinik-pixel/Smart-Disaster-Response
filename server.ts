import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is not configured in environment secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function handleGeminiError(err: unknown) {
  const message = err instanceof Error ? err.message : String(err);
  if (message.includes('GEMINI_API_KEY is not configured')) {
    return { status: 500, error: message };
  }
  if (message.includes('403') || message.includes('PERMISSION_DENIED') || message.includes('API_KEY_INVALID')) {
    return {
      status: 403,
      error: 'Gemini API key authentication failed. Please verify GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (message.includes('429') || message.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      error: 'Gemini API rate or quota limit reached. Please retry shortly or check quota settings.',
    };
  }
  return {
    status: 500,
    error: `AI processing error: ${message}`,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  // Health endpoint
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'aegisgeo-api' });
  });

  // 1. Multimodal Vision & Damage Assessment Endpoint
  app.post('/api/ai/vision-assess', async (req, res) => {
    try {
      const { imageBase64, mimeType, scenarioContext } = req.body as {
        imageBase64?: string;
        mimeType?: string;
        scenarioContext?: string;
      };

      if (!imageBase64 || !mimeType) {
        res.status(400).json({ error: 'Missing imageBase64 or mimeType in request.' });
        return;
      }

      const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
      if (!allowedTypes.includes(mimeType)) {
        res.status(400).json({ error: 'Unsupported image format. Please provide JPEG, PNG, or WebP.' });
        return;
      }

      const ai = getGeminiClient();
      const prompt = `You are a specialist Computer Vision and Remote Sensing Assessment Agent for disaster response (UAV & Earth Observation satellite imagery).
Analyze the provided aerial or satellite image carefully.
Context provided by operator: ${scenarioContext || 'Post-disaster rapid assessment frame.'}

Identify up to 8 salient objects or affected zones visible in the image across these classes: "Person", "Vehicle", "Building", "Road", "Bridge", or "FloodedArea".
For each detection:
- Provide a normalized bounding box [ymin, xmin, ymax, xmax] where coordinates are integers from 0 to 1000.
- Classify damageSeverity as "Severe", "Moderate", "Minor", or "Intact".
- Estimate confidence as a number between 0.50 and 0.99.
- Provide a concise factual assessmentNote describing what is visually observed (e.g., "Submerged ground floor", "Stranded white sedan on flooded lane", "Collapsed bridge approach").

Also provide an overall sceneSummary (2-3 crisp technical sentences), inundationEstimatePct (0-100 integer), and recommendedPriority ("P1 - Immediate", "P2 - High", or "P3 - Monitor").`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType,
                data: imageBase64,
              },
            },
            { text: prompt },
          ],
        },
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              sceneSummary: { type: Type.STRING },
              inundationEstimatePct: { type: Type.INTEGER },
              recommendedPriority: { type: Type.STRING },
              detections: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    label: { type: Type.STRING },
                    objectClass: { type: Type.STRING },
                    damageSeverity: { type: Type.STRING },
                    confidence: { type: Type.NUMBER },
                    bbox: {
                      type: Type.ARRAY,
                      items: { type: Type.INTEGER },
                    },
                    assessmentNote: { type: Type.STRING },
                  },
                  required: ['label', 'objectClass', 'damageSeverity', 'confidence', 'bbox', 'assessmentNote'],
                },
              },
            },
            required: ['sceneSummary', 'inundationEstimatePct', 'recommendedPriority', 'detections'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (err) {
      const mapped = handleGeminiError(err);
      res.status(mapped.status).json({ error: mapped.error });
    }
  });

  // 2. Multi-Agent Emergency Response Coordinator Endpoint
  app.post('/api/ai/agentic-plan', async (req, res) => {
    try {
      const {
        disasterType,
        affectedAreaName,
        cloudCoverPct,
        floodDepthMeters,
        blockedCorridors,
        availableTeams,
        detectionsSummary,
      } = req.body as {
        disasterType?: string;
        affectedAreaName?: string;
        cloudCoverPct?: number;
        floodDepthMeters?: number;
        blockedCorridors?: string;
        availableTeams?: string;
        detectionsSummary?: string;
      };

      const ai = getGeminiClient();
      const prompt = `Coordinate 5 specialized Agentic AI modules for a disaster assessment & emergency response decision-support plan.
Input Telemetry & Situation Brief:
- Disaster Event: ${disasterType || 'Severe Riverine Flood & Cyclone Surge'}
- Target Corridor: ${affectedAreaName || 'Kuttanad-Alappuzha Lower Basin'}
- Optical Cloud Cover: ${cloudCoverPct ?? 72}% (note: when cloud cover > 40%, rely on ISRO RISAT/EOS-04 C-band SAR + low-altitude UAV)
- Observed Peak Water Depth: ${floodDepthMeters ?? 1.8} meters
- Road/Bridge Status: ${blockedCorridors || 'NH-66 River Bridge approach washed out; East Bund Road submerged'}
- Available Response Resources: ${availableTeams || '3 Swift-Water Rescue Boats, 2 Medical Triage Vans, 1 Mobile Telecom Relay, 400 Relief Kits'}
- Georeferenced Detections Summary: ${detectionsSummary || '14 stranded buildings, 4 immobile vehicles, 2 damaged bridges, 6 isolated persons'}

Produce structured outputs from all 5 specialized agents with clear, explainable, quantitative reasoning:
1. imageInterpretationAgent: Sensor fusion insights (EO/SAR + UAV) and key observed anomalies.
2. damageAnalysisAgent: Infrastructure & structural damage synthesis and population exposure estimate.
3. spatialReasoningAgent: Accessibility bottlenecks, safe staging hubs, and viable detour corridors.
4. prioritizationAgent: Ranked list of 3 priority sectors (P1, P2, P3) with rationale and urgency score (0-100).
5. responsePlanningAgent: Concrete, explainable deployment plan mapping specific teams/equipment to target sectors with expected turnaround window and human-verification check.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              executiveBrief: { type: Type.STRING },
              recommendedSensorMode: { type: Type.STRING },
              agents: {
                type: Type.OBJECT,
                properties: {
                  imageInterpretation: {
                    type: Type.OBJECT,
                    properties: {
                      summary: { type: Type.STRING },
                      keySignals: { type: Type.ARRAY, items: { type: Type.STRING } },
                    },
                    required: ['summary', 'keySignals'],
                  },
                  damageAnalysis: {
                    type: Type.OBJECT,
                    properties: {
                      summary: { type: Type.STRING },
                      criticalAssetsImpacted: { type: Type.ARRAY, items: { type: Type.STRING } },
                    },
                    required: ['summary', 'criticalAssetsImpacted'],
                  },
                  spatialReasoning: {
                    type: Type.OBJECT,
                    properties: {
                      summary: { type: Type.STRING },
                      accessConstraints: { type: Type.ARRAY, items: { type: Type.STRING } },
                    },
                    required: ['summary', 'accessConstraints'],
                  },
                  prioritization: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        rank: { type: Type.STRING },
                        sectorName: { type: Type.STRING },
                        riskIndex: { type: Type.INTEGER },
                        rationale: { type: Type.STRING },
                      },
                      required: ['rank', 'sectorName', 'riskIndex', 'rationale'],
                    },
                  },
                  responsePlanning: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        unitAssigned: { type: Type.STRING },
                        targetLocation: { type: Type.STRING },
                        actionDirective: { type: Type.STRING },
                        explainableJustification: { type: Type.STRING },
                        estimatedWindow: { type: Type.STRING },
                      },
                      required: ['unitAssigned', 'targetLocation', 'actionDirective', 'explainableJustification', 'estimatedWindow'],
                    },
                  },
                },
                required: ['imageInterpretation', 'damageAnalysis', 'spatialReasoning', 'prioritization', 'responsePlanning'],
              },
            },
            required: ['executiveBrief', 'recommendedSensorMode', 'agents'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (err) {
      const mapped = handleGeminiError(err);
      res.status(mapped.status).json({ error: mapped.error });
    }
  });

  // 3. Interactive Geospatial Decision Analyst Chat Endpoint
  app.post('/api/ai/analyst-chat', async (req, res) => {
    try {
      const { question, missionContext } = req.body as {
        question?: string;
        missionContext?: string;
      };

      if (!question || !question.trim()) {
        res.status(400).json({ error: 'Question cannot be empty.' });
        return;
      }

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Active Mission Context:\n${missionContext || 'Standard post-flood UAV & satellite assessment mission.'}\n\nOperator Question:\n${question}`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            'You are the AegisGeo Geospatial Decision-Support Analyst. Answer concisely using plain, structured engineering prose and concrete metrics from the provided mission context. Emphasize explainability, photogrammetric confidence, road accessibility, and human-in-the-loop verification. Keep responses under 180 words unless a detailed table or briefing is requested.',
        },
      });

      res.json({ answer: response.text ?? 'No response generated.' });
    } catch (err) {
      const mapped = handleGeminiError(err);
      res.status(mapped.status).json({ error: mapped.error });
    }
  });

  // Vite dev middleware or static production serving
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AegisGeo server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
