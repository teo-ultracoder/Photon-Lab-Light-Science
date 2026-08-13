# 📋 PHOTON LAB - COMPLETE INSTRUCTIONS & DISCLAIMERS

## ⚠️ IMPORTANT DISCLAIMERS

### 1. Educational Purpose Only
Photon Lab is an **educational simulation tool** designed for learning physics concepts. It is **NOT** a professional physics research tool and should not be used for:
- Professional optical engineering
- Commercial product design
- Scientific research requiring calibration
- Medical/healthcare applications

### 2. Physics Simulation Accuracy
- Ray tracing is approximated using Monte Carlo methods
- Results are **educational approximations**, not exact physics
- Real-world optical systems are more complex
- Use for learning concepts, NOT for precise measurements

### 3. No Data Collection
- Photon Lab runs **100% locally** in your browser
- No data is sent to servers (except optional Gemini API in Pro Mode)
- Your experiments are NOT logged or tracked
- API key for Pro Mode is stored only in your browser's localStorage

### 4. Browser Compatibility
- Works best in modern browsers (Chrome, Firefox, Edge, Safari)
- Requires HTML5 Canvas support
- Desktop/Laptop recommended for best experience
- Mobile may have limited performance

### 5. Performance Limitations
- Rendering performance depends on your computer
- Use "Battery Saver" mode (30 FPS) on older devices
- Large ray counts (3000+) may lag on slow computers
- Not recommended for devices with <2GB RAM

### 6. No Warranty
This tool is provided **AS-IS** without warranty. The developer is not responsible for:
- Data loss if you don't save your work
- Performance issues on your device
- Physics accuracy claims
- API key misuse or security breaches

---

## 📖 COMPLETE USER INSTRUCTIONS

### SECTION 1: GETTING STARTED

#### Installation
1. Download all files (index.html, app.js, physics.js, etc.)
2. Keep all files in the same folder
3. Double-click `index.html` to open in browser
4. No installation or internet required!

#### First Time Setup
- **Default Mode**: Quick Mode AI (offline, no setup)
- **Optional**: Upgrade to Pro Mode (needs free API key)
- See "AI-Setup-Guide.md" for API key instructions

#### User Interface Layout
```
┌─────────────────────────────────────────┐
│    TOOLBAR (1-7 Tools)                  │
├──────────────┬──────────┬────────────────┤
│              │          │                │
│   CANVAS     │ SIDEBAR  │  AI PANEL      │
│  (Main sim)  │ (Controls)│ (Right side)  │
│              │          │                │
└──────────────┴──────────┴────────────────┘
```

---

### SECTION 2: TOOLBAR & TOOLS

#### Tool Buttons (Click or Press 1-7)

**1️⃣ SELECT/TRANSFORM** (🔍)
- Activate: Click button or press `1`
- Function: Select and edit existing objects
- Workflow:
  1. Click on an object to select it
  2. Drag to move it
  3. Use inspector panel to adjust properties
  4. Press Delete to remove

**2️⃣ OPAQUE WALL** (🧱)
- Activate: Click button or press `2`
- Function: Creates walls that block light
- Properties: Material (solid or glass)
- Behavior: 100% opaque or 45% transparent
- Workflow:
  1. Click and drag to draw a line
  2. Release to create wall
  3. Drag midpoint to curve (if enabled)

**3️⃣ MIRROR** (🪞)
- Activate: Click button or press `3`
- Function: Reflects light rays
- Reflection Coefficient: 98% per bounce
- Workflow:
  1. Draw from start point to end point
  2. Drag curve handle for curved mirrors
  3. Light bounces at angle of reflection

**4️⃣ PRISM/LENS** (💎)
- Activate: Click button or press `4`
- Variants:
  - Standard Glass Prism (refractive index 1.65)
  - Biconvex Lens (refractive index 1.46)
- Function: Refracts light (bends it)
- Behavior: Splits white light into spectrum
- Workflow:
  1. Draw triangular or lens shape
  2. Light refracts through material
  3. Different colors bend different amounts

**5️⃣ LIGHT SENSOR** (📡)
- Activate: Click button or press `5`
- Function: Measures light intensity
- Output: Shows flux in watts
- Workflow:
  1. Draw sensor placement area
  2. Light rays are absorbed
  3. Total intensity displayed in inspector

**6️⃣ POLARIZER FILTER** (🏁)
- Activate: Click button or press `6`
- Function: Filters light waves
- Physics: Malus' Law (I = I₀ × cos²θ)
- Workflow:
  1. Draw polarizer line
  2. Light passes through if aligned
  3. Intensity reduces by cos²θ factor

**7️⃣ LIGHT SOURCE** (💡)
- Activate: Click button or press `7`
- Variants:
  - Bulb (white, 360° isotropic)
  - Laser (red, focused 632nm)
- Adjustable: Power, aperture/focus
- Workflow:
  1. Click to place light source
  2. Adjust power in inspector (0-200%)
  3. Adjust aperture (1-360°)

---

### SECTION 3: SIDEBAR CONTROLS

#### Ray Count Slider
- **Range**: 100-3000 rays
- **Default**: 1600
- **Purpose**: Control simulation quality/speed trade-off
- **Quick Guide**:
  - 100-300: Very fast (exploration)
  - 800-1200: Balanced (recommended)
  - 2000-3000: High quality (slow)

#### Bounce Limit Slider
- **Range**: 1-30 bounces
- **Default**: 15
- **Purpose**: Maximum reflections per ray
- **Effect**: Higher = more accurate but slower

#### Performance Mode Dropdown
- **70 FPS (Smooth)**: Default, modern computers
- **30 FPS (Battery Saver)**: Old/slow computers
- **Saved**: Your choice is remembered

#### Tool Variant Selector
- Shows different options for selected tool
- Examples:
  - Light: Bulb vs Laser
  - Prism: Glass vs Lens
  - Wall: Solid vs Glass

#### Inspector Panel
Appears when object is selected:
- **Aperture** (Light): 1-360°, beam spread
- **Power** (Light): 0-200%, intensity
- **Delete Button**: Remove selected object

#### File Operations
- **💾 Export JSON**: Save scene
  - Downloads as file
  - Contains all object positions/properties
  - Settings (ray count, bounces)
  
- **📂 Import JSON**: Load scene
  - Select previously saved file
  - Restores exact scene state
  - Updates all settings

#### AI Tips Toggle
- **On**: Receive contextual AI hints every 2-4 min
- **Off**: Disable pop-ups
- **Choice**: Saved in browser

---

### SECTION 4: KEYBOARD SHORTCUTS

#### Tool Selection (Quick Access)
```
1 = Select/Transform
2 = Opaque Wall
3 = Mirror
4 = Prism/Lens
5 = Light Sensor
6 = Polarizer
7 = Light Source
```

#### Object Editing
```
Delete/Backspace = Remove selected object
Shift + Click = Pan camera
Middle-Click = Drag to pan
Scroll Wheel = Zoom in/out
```

#### File Operations
```
Ctrl+S = Save to JSON
Ctrl+Z = Undo (up to 50 steps)
Ctrl+Y = Redo
```

#### UI Control
```
? = Show/hide help panel
Enter = Submit AI query
```

---

### SECTION 5: AI ASSISTANT USAGE

#### Quick Mode (Default)
- **Always Available**: No setup needed
- **Offline**: Works without internet
- **Smart Analysis**: Detects your experiment
- **Context Aware**: Tips specific to your scene
- **Auto Popup**: Helpful hints every 2-4 minutes
- **Query Types**:
  - Physics questions ("What is refraction?")
  - Optimization ("How to make this faster?")
  - Experiment suggestions ("What experiment should I build?")
  - Troubleshooting ("Why isn't my sensor reading anything?")

#### Pro Mode (Optional)
- **Powered by Google Gemini AI**
- **Setup Required**: Free API key (5 min setup)
- **Internet Needed**: For queries
- **Better Answers**: Expert physics analysis
- **Auto-Fallback**: Reverts to Quick Mode if offline
- **See**: "AI-Setup-Guide.md" for detailed instructions

#### How to Ask Questions
1. Click the **AI Chat button** (top-right)
2. Type your physics question
3. Press Enter or click Submit
4. Wait for AI response (~2-5 seconds)

#### Example Questions
- "Why is my sensor reading 0?"
- "How do I create a rainbow?"
- "What's the difference between a lens and prism?"
- "How does polarization work?"
- "Is my setup optimized for speed?"

---

### SECTION 6: PHYSICS BASICS

#### Ray Tracing Engine
- **Method**: Monte Carlo path tracing
- **Rays per Light**: Configurable (100-3000)
- **Bounces**: Configurable (1-30)
- **Speed**: 1600 rays = ~30ms per frame

#### Light Properties
- **Bulb Light**: White (380-780nm spectrum)
- **Laser Light**: Red (632nm monochromatic)
- **Speed**: Instantaneous (not simulated)

#### Optics Phenomena
- **Reflection**: Light bounces off mirrors (98% per bounce)
- **Refraction**: Light bends through prisms
- **Dispersion**: Different wavelengths bend different amounts
- **Polarization**: Light can be filtered by angle
- **Absorption**: Sensors capture light energy

#### Sensor Measurements
- **Unit**: Watts (flux)
- **Formula**: Total energy integrated over sensor area
- **Display**: Updated every frame
- **Inspector**: Shows current reading

---

### SECTION 7: SAVING & LOADING

#### Export Your Scene (Save)
1. Click **💾 Export JSON** button
2. Browser downloads `photon-scene.json`
3. Keep file safe on your computer
4. Can be loaded anytime

#### Import Previous Scene (Load)
1. Click **📂 Import JSON** button
2. Select previously saved file
3. Scene is restored exactly
4. All settings are restored

#### Cloud Sync (Not Included)
- Photon Lab does NOT upload to cloud
- Save files manually to USB/cloud service
- Google Drive, OneDrive compatible

---

### SECTION 8: PERFORMANCE OPTIMIZATION

#### Slow Performance? Try This:

**Step 1: Reduce Ray Count**
- Move slider down to 800-1200
- Watch FPS improve in top-left corner

**Step 2: Lower Bounce Limit**
- Reduce from 15 to 8-10
- Faster but less accurate

**Step 3: Enable Battery Saver Mode**
- Select "30 FPS" from Performance dropdown
- Renders at lower framerate

**Step 4: Delete Unused Objects**
- Select and press Delete
- Fewer objects = faster rendering

#### For Accuracy (If Computer is Fast):
- Increase Ray Count to 2000-3000
- Increase Bounce Limit to 20-25
- Keep at 70 FPS mode

---

### SECTION 9: TROUBLESHOOTING

#### Problem: "No light rays appear"
**Solution:**
1. Increase Ray Count slider to 2000+
2. Ensure light source has power > 0%
3. Move objects closer together
4. Check that sensor is positioned to receive light

#### Problem: "App is very slow/laggy"
**Solution:**
1. Reduce Ray Count (try 500-800)
2. Reduce Bounce Limit (try 5-8)
3. Switch to Battery Saver mode (30 FPS)
4. Delete unused objects
5. Close other browser tabs

#### Problem: "Sensor shows 0 flux"
**Solution:**
1. Move sensor directly in light path
2. Increase light power slider
3. Reduce number of mirrors (each loses 2%)
4. Add more light sources
5. Increase ray count

#### Problem: "Can't place objects where I click"
**Solution:**
1. Make sure correct tool is selected (check color highlight)
2. Try pressing the number key (1-7)
3. Refresh page with F5
4. Clear browser cache

#### Problem: "AI Assistant not working"
**Solution:**
1. Quick Mode: Ensure toggle is ON
2. Pro Mode: Check internet connection
3. Pro Mode: Verify API key was entered correctly
4. Try switching between Quick/Pro modes
5. Refresh the page

#### Problem: "Can't load saved scene"
**Solution:**
1. Ensure file is the correct `.json` file
2. File shouldn't be corrupted
3. Try downloading a backup copy
4. If file is lost, rebuild the scene manually

---

### SECTION 10: BEST PRACTICES

#### Safe Experimentation
- ✅ Save frequently (Ctrl+S)
- ✅ Use Undo (Ctrl+Z) for mistakes
- ✅ Try one change at a time
- ✅ Ask AI before major changes

#### Accurate Measurements
- Use Ray Count 2000+ for accuracy
- Use Bounce Limit 15+ for complex scenes
- Place sensors perpendicular to light
- Account for reflection losses

#### Educational Use
- Start with simple scenes (1 light + 1 sensor)
- Build complexity gradually
- Compare different configurations
- Save your best experiments

#### Sharing Your Work
- Export as JSON file
- Share the file with others
- They can load it on their computer
- Include description of experiment

---

### SECTION 11: SYSTEM REQUIREMENTS

#### Minimum Requirements
- Browser: Chrome, Firefox, Edge, Safari
- RAM: 2GB
- Storage: 5MB (for app files)
- Internet: Not required (unless using Pro Mode)

#### Recommended
- Browser: Latest version
- RAM: 4GB+
- GPU: Dedicated graphics (faster rendering)
- Internet: For Pro Mode API

#### Mobile/Tablet
- Generally works but not optimized
- Touch screen supported
- Slower performance expected
- Small screen can be cramped

---

### SECTION 12: CREDITS & LICENSE

**Developer**: Teo Lu Kai (Student)  
**Physics Advisor**: Ms. Tang (Science Teacher)  
**AI Engine**: Google Gemini 2.0-Flash (optional)  
**Ray Tracing**: Custom implementation  

**License**: Educational use only  
**Share With**: Classmates, teachers, students  
**Modify**: Not recommended without technical knowledge  

---

### SECTION 13: FEEDBACK & IMPROVEMENTS

### Report Issues
- Note the exact error
- Describe what you were doing
- List your browser/computer info
- Email or contact developer

### Feature Requests
- Think of new optical elements?
- Want better visualization?
- Need additional analysis?
- Contact developer with details

---

## ✅ QUICK REFERENCE CHECKLIST

### Before Starting Experiment
- [ ] All files in same folder
- [ ] Browser is up to date
- [ ] Sufficient disk space (5MB)

### During Experiment
- [ ] Save frequently (Ctrl+S)
- [ ] Monitor FPS (top-left)
- [ ] Adjust ray count if laggy
- [ ] Use Undo if mistakes (Ctrl+Z)

### After Experiment
- [ ] Export scene (Ctrl+S)
- [ ] Note interesting results
- [ ] Consider sharing with others
- [ ] Try different configurations

---

## 🎓 EDUCATIONAL RESOURCES

### Topics This Tool Teaches
- Light and optics
- Ray tracing
- Refraction & reflection
- Wavelength and color
- Polarization
- Interference patterns
- Sensor technology

### Suggested Experiments
1. **Double Slit**: Create interference pattern
2. **Prism Spectrum**: See light dispersion
3. **Polarizer Array**: Test Malus' Law
4. **Mirror Labyrinth**: Trace complex paths
5. **Sensor Network**: Map intensity

---

**Last Updated**: August 2026  
**Version**: 3.2  
**Questions?** Press `?` in the app or check README.md
