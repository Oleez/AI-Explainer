# Setup Instructions for AI Explainer Extension

## 🔧 Configuration Required

This is a **demo version** of the AI Explainer Extension. To make it fully functional, you need to add your own API key.

### Step 1: Get Your Gemini API Key

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy your API key

### Step 2: Add Your API Key

1. Open `popup.js` in the extension folder
2. Find the line that says `// Demo version - Replace with your own API key`
3. Replace the demo function with your actual API implementation:

```javascript
// Replace this demo function:
async function getDemoExplanation(text) {
  // Demo code...
}

// With this real implementation:
async function getLatestGeminiModel() {
  const GEMINI_API_KEY = 'YOUR_API_KEY_HERE'; // Replace with your actual key
  
  try {
    const listUrl = `https://generativelanguage.googleapis.com/v1/models?key=${GEMINI_API_KEY}`;
    const res = await fetch(listUrl, { timeout: 5000 });
    const data = await res.json();
    
    if (data.models) {
      const model = data.models.find(m => 
        m.supportedGenerationMethods && 
        m.supportedGenerationMethods.includes('generateContent') && 
        m.name.includes('gemini') &&
        !m.name.includes('preview') &&
        !m.name.includes('beta')
      );
      
      if (model) {
        const modelName = model.name.split('/')[1];
        return { modelName, apiVersion: 'v1' };
      }
    }
  } catch (error) {
    console.warn('Failed to fetch models:', error);
  }
  
  return { modelName: 'gemini-2.5-flash', apiVersion: 'v1' };
}

async function getRealExplanation(text) {
  const GEMINI_API_KEY = 'YOUR_API_KEY_HERE'; // Replace with your actual key
  const { modelName, apiVersion } = await getLatestGeminiModel();
  const url = `https://generativelanguage.googleapis.com/${apiVersion}/models/${modelName}:generateContent?key=${GEMINI_API_KEY}`;
  
  const trimmed = text.length > 4000 ? text.slice(0, 4000) : text;
  const prompt = `Concisely explain in simple terms (<= 80 words): ${trimmed}`;

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{
        role: 'user',
        parts: [{ text: prompt }]
      }],
      generationConfig: { temperature: 0.7, maxOutputTokens: 512 }
    })
  });

  const data = await res.json();
  if (data.candidates && data.candidates.length > 0) {
    return data.candidates[0].content.parts[0].text;
  }
  throw new Error('No explanation available');
}
```

### Step 3: Update the Main Function

Replace the `run()` function call to use your real API:

```javascript
// Change this line in the run() function:
const explanation = await getDemoExplanation(selectedText);

// To this:
const explanation = await getRealExplanation(selectedText);
```

### Step 4: Load the Extension

1. Open Chrome and go to `chrome://extensions/`
2. Enable Developer Mode
3. Click "Load unpacked" and select this folder
4. Test the extension!

## ⚠️ Important Notes

- **Never share your API key** publicly
- **Monitor your API usage** to avoid unexpected charges
- **Keep your API key secure** - don't commit it to version control
- This demo version has **no real API calls** - it's safe to share

## 🚀 Ready to Use

Once configured, your extension will:
- ✅ Make real AI API calls
- ✅ Track daily usage limits
- ✅ Provide actual explanations
- ✅ Handle errors gracefully

---

*Need help? Check the main README.md for more details.*