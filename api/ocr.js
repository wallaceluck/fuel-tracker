const fetch = require('node-fetch');

async function recognizeReceipt(base64Data) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return { success: false, error: 'OCR_NO_KEY' };
  }
  
  try {
    let mime = 'image/jpeg';
    if (base64Data.startsWith('data:image/png')) mime = 'image/png';
    if (base64Data.startsWith('data:image/webp')) mime = 'image/webp';
    
    const b64 = base64Data.replace(/^data:image\/[a-z]+;base64,/, '');
    
    if (b64.length > 7000000) {
      return { success: false, error: 'OCR_IMAGE_TOO_LARGE' };
    }
    
    const payload = {
      contents: [{
        parts: [
          { inline_data: { mime_type: mime, data: b64 } },
          { text: '你是加油小票识别助手。只返回JSON，不要markdown。格式：{"amount":金额数字,"price":单价数字,"fuelQty":加油升数,"date":"YYYY-MM-DD"}，识别不到的填null。' }
        ]
      }],
      generationConfig: { temperature: 0, maxOutputTokens: 256 }
    };
    
    const resp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }
    );
    
    if (!resp.ok) {
      const text = await resp.text();
      console.error('Gemini API error:', resp.status, text.substring(0, 300));
      return { success: false, error: `OCR_HTTP_${resp.status}`, detail: text.substring(0, 200) };
    }
    
    const result = await resp.json();
    
    if (!result.candidates?.[0]?.content?.parts?.[0]?.text) {
      return { success: false, error: 'OCR_EMPTY', detail: JSON.stringify(result).substring(0, 200) };
    }
    
    let text = result.candidates[0].content.parts[0].text
      .trim()
      .replace(/```json/g, '')
      .replace(/```/g, '')
      .trim();
    
    const m = text.match(/\{[\s\S]*\}/);
    if (!m) {
      return { success: false, error: 'OCR_PARSE_FAILED', detail: text };
    }
    
    return { success: true, data: JSON.parse(m[0]) };
  } catch (e) {
    console.error('OCR error:', e.message);
    return { success: false, error: 'OCR_EXCEPTION', detail: e.message };
  }
}

module.exports = { recognizeReceipt };
