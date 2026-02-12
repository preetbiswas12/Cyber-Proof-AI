import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { HumanMessage, SystemMessage } from '@langchain/core/messages';
import { logger } from './logger';
import { AiAnalysisResult } from '../types/index';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class AiService {
  private chatModel: ChatGoogleGenerativeAI;

  constructor() {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error('GEMINI_API_KEY is not set');
    }

    this.chatModel = new ChatGoogleGenerativeAI({
      apiKey: process.env.GEMINI_API_KEY,
      modelName: 'gemini-pro',
      temperature: 0.3,
      maxOutputTokens: 500,
    });
  }

  async analyzeLocation(locationId: number, claimId?: number): Promise<AiAnalysisResult> {
    try {
      // Fetch location and claim details
      const location = await prisma.location.findUnique({
        where: { id: locationId },
        include: {
          signals: {
            take: 50,
            orderBy: { createdAt: 'desc' },
          },
          claims: {
            where: claimId ? { id: claimId } : undefined,
            take: 1,
          },
        },
      });

      if (!location) {
        throw new Error(`Location ${locationId} not found`);
      }

      const claim = location.claims[0];
      if (!claim) {
        throw new Error(`No claim found for location ${locationId}`);
      }

      // Aggregate signal data
      const smsSignals = location.signals.filter((s) => s.deviceType === 'keypad_sms');
      const androidSignals = location.signals.filter(
        (s) => s.deviceType === 'android' || s.deviceType === 'android_expo'
      );
      const avgAndroidConfidence =
        androidSignals.length > 0
          ? androidSignals.reduce((sum, s) => sum + s.confidence, 0) / androidSignals.length
          : 0;

      // Build the prompt for Gemini
      const systemPrompt = `You are an expert Civic Auditor AI specializing in infrastructure verification.
Your role is to analyze community reports and sensor data to determine the likelihood that a civic claim is true.
Consider:
- Multiple independent reports increase confidence
- Different device types (SMS, Android sensors) provide different evidence types
- Location consistency is crucial
- Recency of reports matters

Always respond with a JSON object containing: { "confidence": number (0-100), "reasoning": string, "recommendation": string }
`;

      const userPrompt = `
Analyze this infrastructure claim:

Location: ${location.name} (${location.type})
Coordinates: ${location.latitude}, ${location.longitude}
Claim Status: ${claim.status}
Claim Description: ${claim.description || 'N/A'}

Evidence Summary:
- SMS/Keypad Reports: ${smsSignals.length} reports
- Android Sensor Reports: ${androidSignals.length} reports
- Average Sensor Confidence: ${(avgAndroidConfidence * 100).toFixed(1)}%
- Total Unique Signal Points: ${location.signals.length}
- Time Range: Last ${Math.floor((Date.now() - location.signals[location.signals.length - 1]?.createdAt.getTime()) / 1000 / 3600)} hours

Recent Signals:
${location.signals
  .slice(0, 10)
  .map(
    (s) =>
      `- [${s.createdAt.toISOString()}] ${s.deviceType} (${s.signalType}): Confidence ${(s.confidence * 100).toFixed(1)}%`
  )
  .join('\n')}

Based on this evidence, what is your confidence that the claim status "${claim.status}" is accurate?
Provide specific reasoning considering the signal patterns and consistency.
`;

      logger.info(`Analyzing location ${locationId} with Gemini API`);

      const response = await this.chatModel.invoke([
        new SystemMessage(systemPrompt),
        new HumanMessage(userPrompt),
      ]);

      const content = response.content as string;

      // Parse JSON response
      let analysisResult: AiAnalysisResult;
      try {
        // Extract JSON from response (handle markdown code blocks)
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (!jsonMatch) {
          throw new Error('No JSON found in response');
        }
        const parsed = JSON.parse(jsonMatch[0]);
        analysisResult = {
          confidence: Math.min(Math.max(parsed.confidence || 50, 0), 100),
          reasoning: parsed.reasoning || 'No reasoning provided',
          recommendation: parsed.recommendation || 'Needs further verification',
        };
      } catch (parseError) {
        logger.warn('Failed to parse Gemini response, using defaults', {
          content,
          error: parseError,
        });
        analysisResult = {
          confidence: 50,
          reasoning: 'AI analysis failed to parse',
          recommendation: 'Manual review required',
        };
      }

      logger.info(`Analysis complete for location ${locationId}`, analysisResult);
      return analysisResult;
    } catch (error) {
      logger.error('Error in AI analysis', { error, locationId });
      throw error;
    }
  }

  async parseSmsMessage(message: string): Promise<{ type: string; location?: string; status?: string }> {
    try {
      const prompt = `Parse this SMS message about infrastructure status.
Message: "${message}"

Extract: { "type": "water_pump|school|healthcare|other", "location": "location_name", "status": "working|broken|maintenance", "confidence": 0-1 }

Respond only with valid JSON.`;

      const response = await this.chatModel.invoke([
        new SystemMessage('You are an SMS parsing expert. Extract structured data from infrastructure reports.'),
        new HumanMessage(prompt),
      ]);

      const content = response.content as string;
      const jsonMatch = content.match(/\{[\s\S]*\}/);

      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }

      return { type: 'unknown' };
    } catch (error) {
      logger.warn('Failed to parse SMS with AI', { error, message });
      return { type: 'unknown' };
    }
  }
}

export const aiService = new AiService();
