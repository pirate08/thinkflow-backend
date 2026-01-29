const axios = require('axios');
const Conversation = require('../models/Conversation.model');

// --OpenRouter API Base URL and Key--
const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';
const MODEL = 'google/gemini-2.0-flash-lite-preview-02-05:free';

// --Functions to handle all api requests--

// --1. POST /api/ask-ai--
// --Ask AI a question using OpenRouter API--
const askAI = async (req, res) => {
  const startTime = Date.now();
  try {
    const { prompt } = req.body;

    // --Validation--
    if (!prompt || prompt.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Prompt is required',
      });
    }
    if (prompt.length > 5000) {
      return res.status(400).json({
        success: false,
        message: 'Prompt cannot exceed 5000 characters',
      });
    }
    console.log(`📝 Processing prompt: "${prompt.substring(0, 50)}..."`);

    // --Call OpenRouter API--
    const response = await axios.post(
      OPENROUTER_API_URL,
      {
        model: MODEL,
        messages: [{ role: 'user', content: prompt }],
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          'Content-type': 'application/json',
        },
        timeout: 30000,
      },
    );

    const aiResponse = response.data.choices[0].message.content;
    const processingTime = Date.now() - startTime;

    console.log(`✅ Prompt processed in ${processingTime} ms`);

    res.status(200).json({
      success: true,
      data: {
        response: aiResponse,
        model: MODEL,
        processingTime,
      },
    });
  } catch (error) {
    const processingTime = Date.now() - startTime;
    console.error('❌ OpenRouter API Error:', error.message);

    if (error.response) {
      return res.status(error.response.status).json({
        success: false,
        message: error.response.data?.message || 'Error from OpenRouter Api',
        error: error.response.data,
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Server Error while communicating with OpenRouter API',
      error: error.message,
    });
  }
};
