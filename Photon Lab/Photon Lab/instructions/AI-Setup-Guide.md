# 🤖 PHOTON LAB - AI SETUP GUIDE

## Quick Summary

Photon Lab has **two AI modes**:

| Feature | Quick Mode | Pro Mode |
|---------|-----------|----------|
| **Setup** | ✅ None! | ⚙️ One-time (5 min) |
| **Works Offline** | ✅ Yes | ❌ Needs Internet |
| **Speed** | ⚡ Instant | 📊 2-5 seconds |
| **AI Power** | 📚 Smart Local | 🧠 Google Gemini |
| **Cost** | Free | Free API key |

---

## 🟢 QUICK MODE (Default - No Setup Needed!)

### What It Does
- Analyzes YOUR current experiment
- Gives physics tips specific to your scene
- Runs completely offline
- No internet, no account, no password

### How to Use
1. Click the **AI Chat** button (top-right, says "🤖")
2. Type any physics question
3. Press **Enter** or click **Send**
4. Get instant response!

### Example Questions
```
"How do I increase the brightness?"
"What is refraction?"
"Why is my sensor reading 0?"
"How does polarization work?"
"Can you optimize my setup?"
```

### Smart Auto-Tips
Every 2-4 minutes, you'll get contextual tips like:
- "💡 Missing Light Source" (if canvas is empty)
- "🪞 2 Mirrors Detected" (if you have mirrors)
- "📡 Add a Sensor" (if you're missing sensors)

**Toggle Tips On/Off:**
- Checkbox in sidebar: "🤖 AI Tips & Hints"
- Unchecking disables pop-ups

### AI Analysis Includes
- Scene element count (lights, mirrors, sensors, etc.)
- Brightness calculations from sensor readings
- Performance metrics (objects, ray count, bounces)
- Physics-specific advice based on your setup
- Optimization suggestions for speed/accuracy

---

## 🔵 PRO MODE (Optional - Requires Setup)

### What It Does
- Uses **Google Gemini 2.0-Flash AI**
- Expert physics analysis
- Can answer complex questions
- Automatically falls back to Quick Mode if offline

### Why Use Pro Mode?
- 💎 Better answers for complex questions
- 🧠 Understands advanced physics concepts
- 🌈 Explains phenomena in detail
- 📈 Provides research-level insights
- 🔄 Remembers conversation context

### Pro vs Quick Comparison

**Quick Mode Response:**
```
"💡 Light Intensity Tip
Increase the 💡 Bulb Power slider to get brighter 
results. The sensor will detect more flux!"
```

**Pro Mode Response:**
```
"Light intensity can be optimized by increasing 
the bulb power, which directly increases photon 
flux. For a 60W bulb with 30° aperture, you should 
see approximately 2000 lux at the sensor location. 
If you're getting less, check for absorption by 
intermediate objects. Consider adding more mirrors 
or reducing the distance between light and sensor."
```

---

## ⚙️ PRO MODE SETUP (5 Minutes)

### Step 1: Get Free API Key

**Visit Google AI Studio:**
1. Go to: https://makersuite.google.com/app/apikey
2. Click **"Create API key"** button
3. Select **"Create API key in new project"**
4. Copy the generated key
   - Looks like: `AIzaSyDXXXXXXXXXXXXXXXXXXXXXXXXXXX`

### Step 2: Enter Key in Photon Lab

**Method 1: Quick Button**
1. Click **Pro** button in top-right (next to Quick)
2. Browser pop-up: "Enter your Gemini API key"
3. Paste your API key
4. Click **OK**
5. Done! ✅

**Method 2: Manual Entry**
1. Open your browser's Developer Console (F12)
2. Paste this command:
   ```javascript
   localStorage.setItem('gemini_api_key', 'YOUR_KEY_HERE');
   ```
3. Replace `YOUR_KEY_HERE` with actual key
4. Press Enter

### Step 3: Verify It Works

1. Switch to **Pro Mode** (click Pro button)
2. Ask a simple question: "What is light?"
3. Wait for response (2-5 seconds)
4. If you get an answer, setup is complete! ✅

---

## 🔐 API KEY SECURITY

### What Photon Lab Does With Your Key
- ✅ Stores it locally in browser (localStorage)
- ✅ Sends ONLY your question + scene data to Google
- ✅ Uses ONLY for Gemini API calls
- ✅ Never logs or stores responses

### What Photon Lab Does NOT Do
- ❌ Send your data to other servers
- ❌ Store your key anywhere except your browser
- ❌ Share your key with third parties
- ❌ Use your key for anything except API calls

### Your Browser Storage
- Key is stored in localStorage
- Survives page refresh
- Cleared only if you clear browser cache
- Only accessible from this website

---

## ✅ HOW TO USE PRO MODE

### Basic Query

1. Switch to **Pro Mode** (button in top-right)
2. Type a question in the chat box
3. Press **Enter** or click **Send**
4. Wait 2-5 seconds for response
5. Read the detailed analysis

### Example Questions for Pro Mode

**Physics Concepts:**
```
"Explain Snell's law and how it affects light in prisms"
"What is chromatic dispersion?"
"How does Malus' Law apply to polarizers?"
```

**Experiment Help:**
```
"I want to demonstrate total internal reflection"
"How do I measure the refractive index with this tool?"
"Can you explain what's happening in my current scene?"
```

**Troubleshooting:**
```
"Why aren't my sensors detecting any light?"
"How can I improve the simulation accuracy?"
"What configuration would show interference patterns?"
```

**Advanced:**
```
"What's the relationship between ray count and measurement accuracy?"
"Explain the physics behind the 98% reflection coefficient"
"How does Monte Carlo ray tracing work in this simulation?"
```

---

## 🔄 SWITCHING MODES

### Quick Mode → Pro Mode
1. Click **Pro** button (top-right)
2. If you already have key saved:
   - Activates immediately ✅
3. If first time:
   - Prompts for API key
   - Saves in browser
   - Ready to use

### Pro Mode → Quick Mode
1. Click **Quick** button (top-right)
2. Switches immediately ✅
3. No data is lost
4. Can switch back anytime

### Auto-Fallback
If Pro Mode fails (offline, bad key, etc.):
- ✅ Automatically switches to Quick Mode
- ✅ You still get an answer
- ✅ Shows message: "Fell back to Quick Mode"

---

## 🆘 TROUBLESHOOTING PRO MODE

### Problem: "API key is invalid"

**Solution:**
1. Go to https://makersuite.google.com/app/apikey
2. Verify your API key is active
3. Copy the FULL key (don't trim spaces)
4. Go back to Photon Lab
5. Click Pro button again
6. Paste fresh key

### Problem: "Request failed" or "Error"

**Possible Causes:**
1. **No Internet**: Check WiFi/connection
   - Solution: Wait for connection, retry
   
2. **API Key Invalid**: Key expired or disabled
   - Solution: Generate new key from Google
   
3. **Quota Exceeded**: Too many requests
   - Solution: Wait 24 hours, Google resets daily
   
4. **Browser Issue**: Cache corrupted
   - Solution: Clear cache (Ctrl+Shift+Delete), try again

### Problem: "Pro mode not working, keep getting Quick Mode"

**Solution:**
1. Clear browser cache:
   - Chrome: Ctrl+Shift+Delete
   - Firefox: Ctrl+Shift+Delete
   - Edge: Ctrl+Shift+Delete
2. Refresh page (F5)
3. Re-enter API key
4. Try again

### Problem: "I forgot my API key"

**Solution:**
1. Go to https://makersuite.google.com/app/apikey
2. Find your existing key or create new one
3. Copy it
4. Return to Photon Lab
5. Click Pro button
6. Paste key

---

## 📊 PRO MODE CAPABILITIES

### What Pro Mode Can Answer

✅ **Physics Questions**
- "What is the wavelength of red light?"
- "How does Fresnel reflection work?"
- "Explain refraction in detail"

✅ **Experiment Design**
- "How do I build an interferometer?"
- "What setup shows total internal reflection?"
- "Can this tool simulate fiber optics?"

✅ **Analysis**
- "What's happening in my current scene?"
- "Why are these values different?"
- "Is this physically correct?"

✅ **Optimization**
- "How can I make this more accurate?"
- "What's the best ray count for this?"
- "Should I increase bounces?"

### What Pro Mode Cannot Do

❌ Not designed for:
- Real-world optical engineering
- Professional physics research
- Precise measurements
- Hardware recommendations

---

## 💰 COST & LIMITS

### Google Gemini API Pricing
- **Free Tier**: 60 requests/minute
- **Cost**: $0.075 per 1000 input tokens (cheap!)
- **Typical Cost**: ~$0.001 per question ($0.001 = 0.1 cents)
- **Monthly Budget**: Can ask 1000s of questions for ~$1

### Rate Limits
- Free tier: 60 queries/minute
- That's enough for normal use
- If you hit limit, wait 1 minute

### For Students
- Many schools have free API credits
- Ask your CS/Science teacher
- Can also ask family to share Google account

---

## 🛡️ PRIVACY & DATA

### What Gets Sent to Google?
1. Your question text
2. Scene summary (object types/counts)
3. Current settings (ray count, bounces)

### What Gets Sent to Photon Lab Servers?
- ❌ Nothing! (Photon Lab has no servers)

### What Gets Stored?
- ✅ Your API key: Stored locally in browser
- ✅ Your scenes: Saved as files on your computer
- ❌ No cloud storage, no server logging

### GDPR & Data Protection
- Your data stays on your computer
- Google handles API data per their privacy policy
- No personal data is collected
- See Google's privacy policy: https://policies.google.com/privacy

---

## 🚀 ADVANCED TIPS

### Batch Processing
You can ask multiple questions in a row:
1. Ask question 1, wait for answer
2. Ask follow-up question 2
3. Pro Mode remembers context
4. Continue conversation naturally

### Context Awareness
Pro Mode remembers:
- Your previous questions
- Current scene elements
- Settings you've adjusted
- Questions you've asked

This helps it give better answers! 💡

### Getting Better Answers

**Vague Question:**
```
"How does light work?"
→ Generic answer
```

**Specific Question:**
```
"In my scene with a prism and white light source, 
why are the dispersed wavelengths spreading at 
different angles?"
→ Detailed, specific answer
```

**Asking Pro to Analyze Your Scene:**
```
"Analyze my current experiment and suggest 
improvements for accuracy"
→ Pro Mode examines your setup and gives 
   tailored recommendations
```

---

## 📞 GETTING HELP

### Questions About Quick Mode?
- Press `?` in Photon Lab for help panel
- Read README.md file
- Check Instructions-and-Disclaimers.md

### Questions About Pro Mode Setup?
- Read this file (AI-Setup-Guide.md)
- Visit https://makersuite.google.com (Google's docs)
- Ask the AI! (both modes can help)

### API Key Issues?
- Visit: https://support.google.com/api
- Check your API quota: https://console.cloud.google.com
- Review API documentation

---

## ✅ QUICK SETUP CHECKLIST

### For Quick Mode (No Setup!)
- [ ] Open Photon Lab
- [ ] Click AI Chat button (top-right)
- [ ] Type question
- [ ] Press Enter
- ✅ Done!

### For Pro Mode Setup
- [ ] Visit https://makersuite.google.com/app/apikey
- [ ] Click "Create API key"
- [ ] Copy the generated key
- [ ] Return to Photon Lab
- [ ] Click "Pro" button
- [ ] Paste API key
- [ ] Click OK
- [ ] Ask test question
- ✅ Done!

---

## 🎓 EDUCATIONAL BENEFITS

### Why Use AI?

**Quick Mode:**
- ✅ Learn physics concepts
- ✅ Get instant feedback
- ✅ Understand your experiments
- ✅ Works offline in classroom

**Pro Mode:**
- ✅ Deep physics understanding
- ✅ Expert-level explanations
- ✅ Research-quality insights
- ✅ Prepare for tests/exams

### In the Classroom
- Teachers can enable Quick Mode for all students (no setup!)
- Pro Mode optional for advanced students
- Both modes are free
- No privacy concerns

---

## 📝 NOTES

- This guide assumes you have basic computer skills
- All screenshots and steps current as of August 2026
- Photon Lab runs in your browser (no installation)
- Google API key is free for educational use
- Keep your API key private!

---

**Last Updated:** August 2026  
**Version:** 3.2  

**Need more help?** Ask the AI assistant in Photon Lab, or check the other instruction files!

🌟 **Happy experimenting!** 🌟
