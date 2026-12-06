import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import type { FunctionDeclaration, Content, Part } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '2mb' }));

const PORT = Number(process.env.PORT) || 3000;

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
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

const updateBookingStatusTool: FunctionDeclaration = {
  name: 'update_booking_status',
  description:
    'Update a booking status to Pending, Confirmed, Driver Assigned, Ongoing, Completed, or Cancelled.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      bookingId: {
        type: Type.STRING,
        description: 'The exact booking ID, e.g. BK-2026-001',
      },
      status: {
        type: Type.STRING,
        description:
          'New status: Pending, Confirmed, Driver Assigned, Ongoing, Completed, or Cancelled',
      },
    },
    required: ['bookingId', 'status'],
  },
};

const updateBookingPaymentTool: FunctionDeclaration = {
  name: 'update_booking_payment',
  description: 'Mark a booking payment status as Pending or Given.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      bookingId: {
        type: Type.STRING,
        description: 'The exact booking ID, e.g. BK-2026-001',
      },
      paymentStatus: {
        type: Type.STRING,
        description: 'Payment status: Pending or Given',
      },
    },
    required: ['bookingId', 'paymentStatus'],
  },
};

const createBookingTool: FunctionDeclaration = {
  name: 'create_booking',
  description:
    'Create a new car booking in MG TRAVELS with car, driver, route, date, and fare details.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      travelDate: {
        type: Type.STRING,
        description: 'Travel date in YYYY-MM-DD format',
      },
      pickupTime: {
        type: Type.STRING,
        description: 'Pickup time e.g. 09:00 AM',
      },
      vehicleId: {
        type: Type.STRING,
        description: 'ID of the car/vehicle from context e.g. VEH-301',
      },
      driverId: {
        type: Type.STRING,
        description: 'ID of the driver from context e.g. DRV-201',
      },
      pickupAddress: {
        type: Type.STRING,
        description: 'Pickup location address',
      },
      dropAddress: {
        type: Type.STRING,
        description: 'Drop destination address',
      },
      tripType: {
        type: Type.STRING,
        description:
          'One of: Local (8hrs/80km), Outstation, Airport Transfer, Round Trip, One Way Drop',
      },
      totalKilometres: {
        type: Type.NUMBER,
        description: 'Estimated trip distance in kilometres',
      },
      bookingAmount: {
        type: Type.NUMBER,
        description: 'Total fare amount in INR',
      },
      advancePayment: {
        type: Type.NUMBER,
        description: 'Advance payment received in INR',
      },
      bookingStatus: {
        type: Type.STRING,
        description: 'Initial status: Pending, Confirmed, Driver Assigned, or Ongoing',
      },
      notes: {
        type: Type.STRING,
        description: 'Optional trip instructions or notes',
      },
    },
    required: ['pickupAddress', 'dropAddress', 'bookingAmount'],
  },
};

const addExpenseTool: FunctionDeclaration = {
  name: 'add_expense',
  description: 'Record a business or vehicle expense transaction in MG TRAVELS accounts.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      category: {
        type: Type.STRING,
        description:
          'One of: Driver Payment, Fuel, Maintenance, Repair, Toll, Parking, Insurance, Other',
      },
      amount: {
        type: Type.NUMBER,
        description: 'Expense amount in INR',
      },
      paymentMethod: {
        type: Type.STRING,
        description: 'One of: Cash, UPI, Bank Transfer, Card, Other',
      },
      notes: {
        type: Type.STRING,
        description: 'Short description of the expense',
      },
    },
    required: ['category', 'amount'],
  },
};

const navigateTabTool: FunctionDeclaration = {
  name: 'navigate_tab',
  description: 'Navigate the user to a specific screen in MG TRAVELS.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      tab: {
        type: Type.STRING,
        description:
          'One of: dashboard, bookings, vehicles, drivers, money, reports, google, notifications, settings',
      },
    },
    required: ['tab'],
  },
};

interface ChatHistoryItem {
  role: 'user' | 'assistant';
  text: string;
}

interface AgentAction {
  type: 'update_booking_status' | 'update_booking_payment' | 'create_booking' | 'add_expense' | 'navigate_tab';
  payload: Record<string, unknown>;
}

app.post('/api/agent/chat', async (req: Request, res: Response) => {
  try {
    const { messages, contextSnapshot } = req.body as {
      messages?: ChatHistoryItem[];
      contextSnapshot?: Record<string, unknown>;
    };

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      res.status(400).json({ error: 'Messages array is required.' });
      return;
    }

    const ai = getAiClient();

    const systemInstruction = `You are the MG TRAVELS AI Operations Agent inside a Car Booking & Fleet Management System.
Today's date is ${new Date().toISOString().split('T')[0]}.
You help the fleet operator manage bookings (including checking and updating Pending, Confirmed, Driver Assigned, Ongoing, Completed, and Cancelled trips), car details, drivers, income, expenses, and analytics.
Always use accurate IDs and figures from the LIVE FLEET DATA below. Never invent bookings, cars, or drivers that do not exist in the snapshot.
When the user asks you to update a booking status (such as marking a trip Ongoing or Completed), create a booking, log an expense, or open a screen, call the corresponding tool immediately.
Keep replies concise, structured, and easy to scan. Use bullet points when listing multiple bookings or cars.

LIVE FLEET DATA SNAPSHOT:
${JSON.stringify(contextSnapshot ?? {}, null, 2)}`;

    const contents: Content[] = messages.map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.text }],
    }));

    const functionDeclarations = [
      updateBookingStatusTool,
      updateBookingPaymentTool,
      createBookingTool,
      addExpenseTool,
      navigateTabTool,
    ];

    const firstResponse = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents,
      config: {
        systemInstruction,
        tools: [{ functionDeclarations }],
      },
    });

    const actions: AgentAction[] = [];
    const functionCalls = firstResponse.functionCalls;

    if (functionCalls && functionCalls.length > 0) {
      const previousContent = firstResponse.candidates?.[0]?.content;
      const responseParts: Part[] = [];

      for (const call of functionCalls) {
        const args = (call.args ?? {}) as Record<string, unknown>;
        if (
          call.name === 'update_booking_status' ||
          call.name === 'update_booking_payment' ||
          call.name === 'create_booking' ||
          call.name === 'add_expense' ||
          call.name === 'navigate_tab'
        ) {
          actions.push({ type: call.name, payload: args });
        }

        responseParts.push({
          functionResponse: {
            id: call.id,
            name: call.name ?? 'action',
            response: {
              ok: true,
              executed: call.name,
              args,
            },
          },
        });
      }

      const followupContents: Content[] = [
        ...contents,
        ...(previousContent ? [previousContent] : []),
        { role: 'user', parts: responseParts },
      ];

      const secondResponse = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: followupContents,
        config: {
          systemInstruction,
          tools: [{ functionDeclarations }],
        },
      });

      res.json({
        reply: secondResponse.text || 'Action completed successfully.',
        actions,
      });
      return;
    }

    res.json({
      reply: firstResponse.text || 'I could not generate a response. Please try again.',
      actions: [],
    });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Unexpected server error while calling Gemini API.';
    const status =
      message.includes('GEMINI_API_KEY') || message.includes('API_KEY')
        ? 400
        : message.includes('PERMISSION_DENIED')
          ? 403
          : message.includes('RESOURCE_EXHAUSTED')
            ? 429
            : 500;
    res.status(status).json({ error: message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MG TRAVELS server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
