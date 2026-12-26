/**
 * Gemini 聊天機器人後端服務
 * 提供 API 端點與 Google Gemini AI 進行互動，以及其他有趣的 API 服務
 */

// 引入必要的套件
const express = require('express');
const cors = require('cors');
require('dotenv').config(); // 載入環境變數
const { GoogleGenerativeAI } = require('@google/generative-ai'); // Google Gemini AI SDK
const axios = require('axios'); // HTTP 請求工具

// 初始化 Express 應用
const app = express();
const port = process.env.PORT || 10000;

/**
 * 中間件配置
 */
// 啟用壓縮，減少傳輸大小
const compression = require('compression');
app.use(compression());

// 設定快取控制，提高回應速度
const cacheControl = require('express-cache-controller');
app.use(cacheControl({
  maxAge: 300 // 5分鐘快取時間
}));

// 啟用 CORS，解決跨域請求問題
const allowedOrigins = new Set([
  'https://chihpao.com',
  'https://www.chihpao.com',
  'https://funnywebsitegoodapi.vercel.app',
  ...(process.env.CORS_ORIGIN || '').split(',').map(value => value.trim()).filter(Boolean),
]);
app.use(cors({
  origin: (origin, done) => done(null, allowedOrigins.has(origin)),
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// 啟用 JSON 請求解析，並限制請求大小以防止濫用
app.use(express.json({ limit: '1mb' }));

/**
 * Google Gemini AI 配置
 */
const { conversation, instruction, directAnswer } = require('../conversation');
const geminiApiKey = process.env.GEMINI_API_KEY;
const model = geminiApiKey
  ? new GoogleGenerativeAI(geminiApiKey).getGenerativeModel({
      systemInstruction: instruction,
      model: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
    })
  : null;

async function generateGeminiResponse(contents) {
  for (let attempt = 0; ; attempt++) {
    try {
      const result = await model.generateContent({ contents }, { timeout: 7500 });
      const text = result.response.text().trim();
      if (!text) throw new Error('Empty reply');
      return text;
    } catch (error) {
      if (attempt || ![500, 502, 503, 504].includes(error.status)) throw error;
      await new Promise(resolve => setTimeout(resolve, 350));
    }
  }
}

// ===== API 端點 =====

// 1. 聊天機器人 API
app.post('/api/chatbot', async (req, res) => {
  const userMessage = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
  res.setHeader('Cache-Control', 'no-store');
  
  if (!userMessage) {
    return res.status(400).json({ reply: "請提供訊息內容" });
  }

  const contents = conversation(userMessage, req.body.history);
  if (!contents) return res.status(400).json({ reply: '訊息過長或紀錄格式錯誤。' });
  const answer = directAnswer(userMessage);
  if (answer) return res.json({ reply: answer });
  if (!model) {
    return res.status(503).json({ reply: 'AI 服務尚未設定，請稍後再試。' });
  }

  try {
    const aiResponse = await generateGeminiResponse(contents);
    res.json({ reply: aiResponse });
  } catch (error) {
    console.error('AI 回應生成失敗', error.status || error.name);
    res.status(502).json({ reply: '與 AI 服務通訊時發生錯誤，請稍後再試。' });
  }
});

// 2. 笑話 API
app.get('/api/joke', async (req, res) => {
  try {
    const { data } = await axios.get('https://official-joke-api.appspot.com/random_joke', { timeout: 2500 });
    if (typeof data?.setup === 'string' && typeof data?.punchline === 'string') {
      return res.json(data);
    }
  } catch (error) {
    console.warn('笑話來源暫時無法使用', error.code || error.response?.status);
  }
  const localJokes = [
    { setup: '貓咪為什麼坐在電腦前？', punchline: '牠在等滑鼠出現。' },
    { setup: '程式設計師上咖啡館會點什麼？', punchline: 'Java。' },
    { setup: '為什麼橘貓不用設鬧鐘？', punchline: '牠的肚子會準時響。' },
  ];
  res.setHeader('Cache-Control', 'no-store');
  return res.json(localJokes[Math.floor(Math.random() * localJokes.length)]);
});

// 3. 迷因 API
app.get('/api/memes', async (req, res) => {
  try {
    const response = await axios.get('https://memes.tw/wtf/api');
    console.log('迷因 API 回應收到');
    res.json(response.data);
  } catch (error) {
    console.error('取得迷因時發生錯誤:', error);
    res.status(500).json({ error: '無法取得迷因', details: error.message });
  }
});

// 4. 貓咪 API
app.get('/api/cats', async (req, res) => {
  try {
    const response = await axios.get('https://api.thecatapi.com/v1/images/search?limit=10');
    console.log('貓咪 API 回應收到');
    res.json(response.data);
  } catch (error) {
    console.error('取得貓咪圖片時發生錯誤:', error);
    res.status(500).json({ error: '無法取得貓咪圖片', details: error.message });
  }
});

// 5. 狗狗 API
app.get('/api/dogs', async (req, res) => {
  try {
    const response = await axios.get('https://dog.ceo/api/breeds/image/random/10');
    console.log('狗狗 API 回應收到');
    res.json(response.data);
  } catch (error) {
    console.error('取得狗狗圖片時發生錯誤:', error);
    res.status(500).json({ error: '無法取得狗狗圖片', details: error.message });
  }
});

// 6. 根路徑 - API 狀態檢查
app.get('/', (req, res) => {
  res.setHeader('Cache-Control', 'public, max-age=60'); // 1分鐘快取
  res.send('TaTa API 服務運行中 - 包含 Chatbot、笑話、迷因、貓咪和狗狗 API!');
});

// 7. 健康檢查端點 - Vercel 用於監控服務
app.get('/health', (req, res) => {
  res.setHeader('Cache-Control', 'no-store'); // 不快取健康檢查
  res.status(200).json({ status: 'ok', message: 'API 服務正常運行中' });
});

// 錯誤處理中間件
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  console.error('全域錯誤處理:', err);
  res.status(500).json({ error: '伺服器錯誤' });
});

module.exports = app;

if (require.main === module) {
  app.listen(port, () => console.log("API 服務運行於連接埠 ", port));
}
