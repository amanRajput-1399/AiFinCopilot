import crypto from "crypto";
import Transaction from "../models/Transaction.js";
import genAI from "../config/gemini.js";
import redisClient from "../config/redis.js";

// Helper to generate md5 hash for Redis Cache Keys
const generateHash = (data) => {
  return crypto.createHash("md5").update(JSON.stringify(data)).digest("hex");
};

// Helper function to safely get model instance
const getModelInstance = () => {
  if (typeof genAI.getGenerativeModel === "function") {
    return genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      generationConfig: { responseMimeType: "application/json" },
    });
  }
  return genAI;
};

// Helper function to safely extract JSON from Gemini text response
const cleanAndParseJSON = (text) => {
  try {
    let cleaned = text.replace(/```json/gi, "").replace(/```/g, "").trim();
    const firstBrace = cleaned.indexOf("{");
    const firstBracket = cleaned.indexOf("[");
    let startIdx = -1;

    if (firstBrace !== -1 && firstBracket !== -1) {
      startIdx = Math.min(firstBrace, firstBracket);
    } else if (firstBrace !== -1) {
      startIdx = firstBrace;
    } else if (firstBracket !== -1) {
      startIdx = firstBracket;
    }

    if (startIdx !== -1) {
      const lastBrace = cleaned.lastIndexOf("}");
      const lastBracket = cleaned.lastIndexOf("]");
      const endIdx = Math.max(lastBrace, lastBracket);
      if (endIdx > startIdx) {
        cleaned = cleaned.substring(startIdx, endIdx + 1);
      }
    }
    return JSON.parse(cleaned);
  } catch (err) {
    console.error("JSON Parsing Error from Gemini output:", text);
    return null;
  }
};

// 1. Get all transactions (With Redis Cache)
export const getExpenses = async (req, res) => {
  try {
    const cacheKey = `transactions:${req.user.id}`;

    if (redisClient && redisClient.isOpen) {
      const cachedData = await redisClient.get(cacheKey);
      if (cachedData) {
        return res.status(200).json(JSON.parse(cachedData));
      }
    }

    const transactions = await Transaction.find({ userId: req.user.id }).sort({ date: -1 });

    if (redisClient && redisClient.isOpen) {
      await redisClient.setEx(cacheKey, 600, JSON.stringify(transactions));
    }

    res.status(200).json(transactions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 2. Add transaction & clear Cache
export const addExpense = async (req, res) => {
  try {
    const { title, amount, category, type, date, mode } = req.body;
    const transaction = await Transaction.create({
      userId: req.user.id,
      title,
      amount: parseFloat(amount),
      category: category || "General",
      type: type || "expense",
      date: date || new Date(),
      mode: mode || "Manual",
    });

    if (redisClient && redisClient.isOpen) {
      await redisClient.del(`transactions:${req.user.id}`);
    }

    res.status(201).json(transaction);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 3. Delete transaction & clear Cache
export const deleteExpense = async (req, res) => {
  try {
    await Transaction.findOneAndDelete({ _id: req.params.id, userId: req.user.id });

    if (redisClient && redisClient.isOpen) {
      await redisClient.del(`transactions:${req.user.id}`);
    }

    res.status(200).json({ message: "Transaction deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 4. Gemini AI Receipt OCR Scanner
export const scanReceipt = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No receipt file uploaded" });
    }

    const base64Data = req.file.buffer.toString("base64");
    const mimeType = req.file.mimetype || "image/webp";

    const imagePart = {
      inlineData: {
        data: base64Data,
        mimeType: mimeType,
      },
    };

    const prompt = `
Analyze this receipt/bill image carefully. Extract:
1. "title": Merchant or main bill name (e.g. Walmart, Electricity Bill, Restaurant Name).
2. "amount": Final total numerical amount paid (number only, e.g. 450.50).
3. "category": Choose one relevant category (e.g. Food, Shopping, Bills & Subscriptions, Utilities, General).

Return ONLY a valid JSON object strictly matching this format without markdown code blocks:
{
  "title": "Merchant Name",
  "amount": 250,
  "category": "Food"
}
`;

    const model = getModelInstance();
    const result = await model.generateContent([prompt, imagePart]);
    const rawText = result.response.text();
    const parsedData = cleanAndParseJSON(rawText);

    if (!parsedData || typeof parsedData.amount === "undefined") {
      return res.status(422).json({ error: "Failed to extract clear details from receipt image" });
    }

    const title = parsedData.title || req.file.originalname.split(".")[0] || "Receipt Expense";
    const amount = parseFloat(parsedData.amount) || 0;
    const category = parsedData.category || "General";

    const transaction = await Transaction.create({
      userId: req.user.id,
      title,
      amount,
      category,
      type: "expense",
      mode: "OCR Receipt",
      date: new Date(),
    });

    if (redisClient && redisClient.isOpen) {
      await redisClient.del(`transactions:${req.user.id}`);
    }

    return res.status(200).json({
      success: true,
      transaction,
      parsedData,
    });
  } catch (error) {
    console.error("Receipt Scanning Error Details:", error);
    return res.status(500).json({ error: error.message || "Failed to process receipt image" });
  }
};

// 5. Smart AI Voice Expense Parser (FIXED MODEL & USER REF)
export const parseVoiceExpense = async (req, res) => {
  try {
    const { prompt } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: "Voice prompt is required." });
    }

    let title = prompt;
    let amount = 0;
    let category = "General";

    try {
      const model = getModelInstance();
      const aiPrompt = `
Extract expense details from this spoken text: "${prompt}".
Return ONLY a JSON object strictly matching this structure without markdown blocks:
{
  "title": "Short item name or description",
  "amount": numeric_amount,
  "category": "Food & Dining" | "Travel & Transport" | "Shopping" | "Bills & Subscriptions" | "General"
}
`;
      const result = await model.generateContent(aiPrompt);
      const parsed = cleanAndParseJSON(result.response.text());

      if (parsed) {
        title = parsed.title || title;
        amount = parseFloat(parsed.amount) || 0;
        category = parsed.category || category;
      }
    } catch (aiErr) {
      console.warn("Gemini voice parse fallback to regex:", aiErr);
      const amountMatch = prompt.match(/\d+/);
      amount = amountMatch ? parseFloat(amountMatch[0]) : 0;
    }

    // Save using correct Transaction model & userId
    const newTransaction = await Transaction.create({
      userId: req.user.id,
      title,
      amount,
      category,
      type: "expense",
      mode: "Voice AI",
      date: new Date()
    });

    // Invalidate Redis Cache
    if (redisClient && redisClient.isOpen) {
      await redisClient.del(`transactions:${req.user.id}`);
    }

    return res.status(201).json({
      success: true,
      message: "Voice expense processed successfully",
      transaction: newTransaction
    });
  } catch (error) {
    console.error("Voice parse error:", error);
    return res.status(500).json({ error: error.message || "Failed to parse voice command." });
  }
};

// 6. Gemini AI Optimization Suggestions (WITH REDIS CACHE)
export const getAIOptimizations = async (req, res) => {
  try {
    const { expenses } = req.body;

    if (!expenses || !Array.isArray(expenses) || expenses.length === 0) {
      return res.status(200).json({ success: true, suggestions: {}, optimizations: {} });
    }

    const cacheKey = `ai_opt:${req.user?.id || 'gen'}:${generateHash(expenses)}`;

    if (redisClient && redisClient.isOpen) {
      const cached = await redisClient.get(cacheKey);
      if (cached) {
        console.log("⚡ Serving AI Optimizations from Redis Cache");
        return res.status(200).json(JSON.parse(cached));
      }
    }

    const categoryTotals = expenses.reduce((acc, curr) => {
      const cat = curr.category || "General";
      const amt = Number(curr.amount) || 0;
      acc[cat] = (acc[cat] || 0) + amt;
      return acc;
    }, {});

    const totalSpent = Object.values(categoryTotals).reduce((a, b) => a + b, 0) || 1;

    const categoryBreakdown = Object.keys(categoryTotals).map((cat) => ({
      category: cat,
      totalAmount: categoryTotals[cat],
      percentageOfTotal: Number(((categoryTotals[cat] / totalSpent) * 100).toFixed(1)),
    }));

    const prompt = `
You are an expert personal financial advisor.
Analyze these real user expense categories:
${JSON.stringify(categoryBreakdown, null, 2)}

Provide actionable cost-reduction tips and potential savings for each category.
Return ONLY a valid JSON object matching this schema without markdown code blocks:
{
  "Category Name": {
    "tip": "Short 1-line actionable advice based on spending.",
    "savings": 300
  }
}
`;

    const model = getModelInstance();
    const result = await model.generateContent(prompt);
    const rawText = result.response.text();
    const parsedData = cleanAndParseJSON(rawText) || {};

    const responsePayload = {
      success: true,
      suggestions: parsedData,
      optimizations: parsedData,
    };

    if (redisClient && redisClient.isOpen) {
      await redisClient.setEx(cacheKey, 86400, JSON.stringify(responsePayload));
    }

    return res.status(200).json(responsePayload);
  } catch (error) {
    console.error("Gemini AI Optimization Error Details:", error);
    return res.status(500).json({
      success: false,
      error: error.message || "Failed to generate AI optimizations",
    });
  }
};

// 7. AI Automated Debt Strategy Engine (WITH REDIS CACHE)
export const getAIDebtStrategy = async (req, res) => {
  try {
    const { debts } = req.body;

    if (!debts || !Array.isArray(debts) || debts.length === 0) {
      return res.status(200).json({ strategy: null });
    }

    const cacheKey = `ai_debt:${req.user?.id || 'gen'}:${generateHash(debts)}`;

    if (redisClient && redisClient.isOpen) {
      const cached = await redisClient.get(cacheKey);
      if (cached) {
        console.log("⚡ Serving AI Debt Strategy from Redis Cache");
        return res.status(200).json(JSON.parse(cached));
      }
    }

    const prompt = `
You are an expert financial advisor specializing in debt payoff strategies (Snowball/Avalanche).
Analyze these active user debts:
${JSON.stringify(debts, null, 2)}

Calculate optimal repayment priority order and estimate payoff details.
Return ONLY a valid JSON object matching this exact schema without markdown code blocks:

{
  "recommendedStrategy": "Avalanche",
  "summary": "Focusing on highest interest / burden liabilities first to maximize interest savings.",
  "totalMonthsToPayoff": 12,
  "estimatedInterestSaved": 4500,
  "payoffPriority": [
    {
      "loanName": "Loan Name",
      "priorityRank": 1,
      "monthlyPayment": 5000,
      "aiReason": "Specific concise financial reason why to pay this debt first."
    }
  ]
}
`;

    const model = getModelInstance();
    const result = await model.generateContent(prompt);
    const rawText = result.response.text();
    const parsedData = cleanAndParseJSON(rawText);

    const responsePayload = { strategy: parsedData };

    if (redisClient && redisClient.isOpen) {
      await redisClient.setEx(cacheKey, 86400, JSON.stringify(responsePayload));
    }

    return res.status(200).json(responsePayload);
  } catch (error) {
    console.error("AI Debt Strategy Error Details:", error);
    return res.status(500).json({ error: error.message || "Failed to generate AI debt strategy" });
  }
};

// 8. Ask FinAI Chatbot (WITH REDIS CACHE)
export const chatWithAI = async (req, res) => {
  try {
    const { prompt: userPrompt, message, userName, expenses } = req.body;
    const finalMessage = userPrompt || message;

    if (!finalMessage) {
      return res.status(400).json({ error: "Message or prompt is required" });
    }

    const safeExpenses = Array.isArray(expenses) ? expenses : [];
    const safeUserName = userName || "User";

    const cacheKey = `ai_chat:${generateHash({ msg: finalMessage.trim().toLowerCase(), exp: safeExpenses })}`;

    if (redisClient && redisClient.isOpen) {
      const cached = await redisClient.get(cacheKey);
      if (cached) {
        console.log("⚡ Serving AI Chat Response from Redis Cache");
        return res.status(200).json(JSON.parse(cached));
      }
    }

    const model = getModelInstance();

    const aiPrompt = `
You are FinCopilot AI Assistant, helping ${safeUserName}.
User's Recent Transactions Context: ${JSON.stringify(safeExpenses)}
User Question: ${finalMessage}

Respond strictly in clear, helpful, and concise English. Keep response short and relevant to personal finance.
`;

    const result = await model.generateContent(aiPrompt);
    const replyText = result.response.text();

    const responsePayload = { reply: replyText, message: replyText };

    if (redisClient && redisClient.isOpen) {
      await redisClient.setEx(cacheKey, 43200, JSON.stringify(responsePayload));
    }

    return res.status(200).json(responsePayload);
  } catch (error) {
    console.error("AI Chat Error Details:", error);
    return res.status(500).json({ error: error.message || "Failed to get AI response" });
  }
};