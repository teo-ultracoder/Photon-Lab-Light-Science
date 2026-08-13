# 🔬 PHOTON LAB v3.2 - QUICK START GUIDE

Welcome to the enhanced Photon Lab! This is a powerful light simulation tool with AI analysis.

## 🚀 GET STARTED IN 30 SECONDS

1. **Double-click** `index.html` to launch
2. **Choose a tool** (buttons at top or press 1-7)
3. **Draw on the canvas** to place optical elements
4. **Watch the light rays** simulate in real-time!

---

## 🎮 KEYBOARD SHORTCUTS

### Tools (Quick Access)
```
1 = Select/Transform     5 = Light Sensor
2 = Opaque Wall          6 = Polarizer Filter
3 = Mirror               7 = Light Bulb/Laser
4 = Prism/Lens
```

### Editing
```
Delete/Backspace = Remove selected object
Shift + Click = Pan camera
? = Show help panel
```

### File & Undo
```
Ctrl+S = Save scene as JSON
Ctrl+Z = Undo
Ctrl+Y = Redo
```

---

## 🤖 AI ASSISTANT (NEW!)

### Quick Mode (Default)
- 💚 **Always works**, no setup needed
- 📊 Analyzes your actual scene
- ⚡ Instant responses
- Works **offline**

### Pro Mode (Enhanced)
- 🧠 Uses Google Gemini AI
- 🌐 Requires internet + free API key
- 📈 Expert physics analysis
- Falls back to Quick Mode if offline

**Get free API key:** https://makersuite.google.com/app/apikey

**How to use:**
1. Click **Pro** button in top-right
2. Paste your API key (one-time setup)
3. Ask any physics question!

---

## 💡 WHAT CAN YOU DO?

### Create Optical Experiments
- **Double Slit**: Create interference patterns
- **Prism Spectrum**: See light dispersion
- **Mirror Reflection**: Trace light paths
- **Polarization**: Study light filtering
- **Sensor Networks**: Measure light intensity

### Adjust Simulation
- **Ray Count**: 100-3000 rays per light source
- **Bounce Limit**: 1-30 reflections/refractions
- **Object Properties**: Aperture, power, curvature
- **Save/Load**: Keep your designs in JSON format

---

## 🔧 OBJECT TYPES

| Tool | Purpose | Properties |
|------|---------|-----------|
| 💡 Light | Emit rays | Bulb (white) or Laser (red) |
| 🪞 Mirror | Reflect rays | Smooth reflection (98%) |
| 💎 Prism | Refract rays | Glass (1.65) or Lens (1.46) |
| 📡 Sensor | Measure light | Shows LUX reading |
| 🧱 Wall | Block rays | Solid or translucent glass |
| 🏁 Polarizer | Filter light | Linear slit grating |

---

## 📊 PHYSICS BEHIND THE SCENES

- **Ray Tracing**: Monte Carlo path tracing with 1600+ rays
- **Wavelength Simulation**: 565-590nm (yellow light spectrum)
- **Refraction**: Snell's law with dispersion
- **Polarization**: Malus' Law (cos²θ intensity reduction)
- **Sensor Readings**: Integrates flux over detection area

---

## ⚙️ PERFORMANCE TIPS

**Smooth Performance (Fast):**
- Ray Count: 800-1200
- Max Bounces: 8-10
- Fewer objects

**High Quality (Accurate):**
- Ray Count: 2000-3000
- Max Bounces: 15-25
- Scene complexity OK

Look at **FPS counter** (top-left) to monitor performance.

---

## 🎓 EDUCATIONAL USE

This tool is perfect for:
- ✅ High school physics labs
- ✅ University optics courses
- ✅ Light behavior visualization
- ✅ Experiment design
- ✅ Understanding wave properties

Great for teaching:
- Reflection & refraction
- Light dispersion
- Interference patterns
- Polarization
- Sensor technology

---

## 🐛 TROUBLESHOOTING

**"No light is showing"**
- Increase ray count slider
- Move objects closer together
- Check that light source is active

**"App is slow"**
- Reduce ray count
- Reduce bounce limit
- Delete unused objects

**"Sensor shows 0"**
- Add more light sources
- Increase bulb power
- Position sensor directly in light path

**"AI is not responding"**
- Try Quick Mode (default)
- Check internet for Pro Mode
- Refresh the page

---

## 💾 SAVE & LOAD YOUR WORK

1. Click **"💾 Export JSON"** to save
2. Your browser will download the file
3. Click **"📂 Import JSON"** to load later
4. Works on any computer!

---

## 🌟 COOL EXPERIMENTS TO TRY

### 1. Double Slit Interference
```
Light → Two narrow walls → Sensor
See the classic interference pattern!
```

### 2. Laser Through Polarizers
```
Laser → Polarizer 1 → Polarizer 2 → Sensor
Rotate filters to see intensity change
```

### 3. White Light Spectrum
```
Bulb → Prism → Sensor
Watch the rainbow spread!
```

### 4. Total Internal Reflection
```
Light inside prism → Different angles
Find the critical angle where light traps
```

---

## 🎨 COLORS & VISUAL FEEDBACK

- **Cyan handles**: Object control points
- **Purple dot**: Curve control (drag to bend)
- **Yellow preview**: Object being placed
- **Blue info**: FPS, ray count, bounces
- **Green sensor reading**: Light intensity in LUX

---

## 📱 MOBILE & TABLET

- Tap to place objects
- Pinch to zoom
- Two-finger pan for camera movement
- Full responsive interface

---

## 🤝 CREDITS

**Created by:** Teo Lu Kai (Student)  
**Physics Advisor:** Ms. Tang (Science Teacher)  
**AI Powered by:** Google Gemini 2.0-Flash  
**Physics Engine:** Custom ray tracing with spectral simulation

---

## 📝 CHANGELOG (v3.2)

✨ **NEW:**
- Hybrid AI system (Quick + Pro modes)
- Undo/Redo (Ctrl+Z / Ctrl+Y)
- Help panel (? key)
- Performance monitoring
- Enhanced scene analysis

🐛 **FIXED:**
- Ray rendering bug (was missing rays)
- Missing coordinate conversion
- Object placement now works perfectly
- Save/load functionality

⚡ **IMPROVED:**
- Faster physics calculations
- Better error handling
- Smoother UI/UX
- More educational tooltips

---

## 🎯 WHAT'S NEXT?

Want to experiment more?
1. Try different object combinations
2. Ask the AI for optimization tips
3. Save your discoveries
4. Share with classmates!

**Questions?** Press **?** for keyboard help or ask the AI assistant!

🌟 **Enjoy creating light experiments!** 🌟
