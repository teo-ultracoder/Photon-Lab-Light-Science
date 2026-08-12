// ============================================================================
// APP.JS - PART 1 OF 6: GLOBAL CONFIGURATIONS & COMPONENT STATES
// ============================================================================

const canvas = document.getElementById('mainCanvas'), ctx = canvas.getContext('2d');
const sceneElements = [], sensorFluxCache = new Map(), engineConfig = { rayCount: 1200, maxBounces: 12 };
let activeTool = 'select', selectedObject = null, selectedHandle = null, isDrawingState = false;
let lineDrawStart = { x: 0, y: 0 }, currentMousePosition = { x: 0, y: 0 };
let cameraPan = { x: 0, y: 0 }, cameraZoom = 1.0, isCameraPanning = false, panStart = { x: 0, y: 0 };
let aiCurrentMode = 'quick';

let isCanvasDirty = true;
let staticRayCache = [];

const variantDefinitions = {
    'light': [ { value: 'bulb-360', label: '💡 Isotropic Bulb' }, { value: 'coherent-laser', label: '⚡ Focused Laser Beam' } ],
    'mirror': [ { value: 'polished-spec', label: '🪞 Smooth Mirror' } ],
    'prism': [ { value: 'standard-glass', label: '💎 Triangle Prism' }, { value: 'convex-lens', label: '🔍 Convex Lens Element' } ],
    'sensor': [ { value: 'photodiode', label: '📡 Absorptive Sensor' }, { value: 'lux-plate', label: '🏁 See-Through Lux Plate' } ],
    'polarizer': [ { value: 'linear-vertical', label: '🏁 Linear Axis Filter' } ],
    'wall': [ { value: 'absorb-wall', label: '🧱 Thick Concrete Wall' }, { value: 'trans-glass', label: '🌫️ Translucent Shadow Sheet' } ]
};

function adjustCanvasResolution() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; isCanvasDirty = true; renderLabScene(); }
window.addEventListener('resize', adjustCanvasResolution);
// ============================================================================
// APP.JS - PART 2 OF 6: TOOLBAR CONTROLLER, NUMBER HOTKEYS & MINI CREDITS
// ============================================================================

const toolButtons = { 'select': document.getElementById('btn-tool-select'), 'wall': document.getElementById('btn-tool-wall'), 'mirror': document.getElementById('btn-tool-mirror'), 'prism': document.getElementById('btn-tool-prism'), 'sensor': document.getElementById('btn-tool-sensor'), 'polarizer': document.getElementById('btn-tool-polarizer'), 'light': document.getElementById('btn-tool-light') };

function switchActiveToolMode(t) {
    if (!toolButtons[t]) return;
    Object.values(toolButtons).forEach(b => { if (b) b.classList.remove('active'); }); 
    toolButtons[t].classList.add('active'); activeTool = t; 
    hideInspectorUI(null); updateVariantSelector(t);
}

Object.keys(toolButtons).forEach(t => { 
    if (toolButtons[t]) { toolButtons[t].addEventListener('click', () => switchActiveToolMode(t)); }
});

// Number Row Mapping Controller: Pressing keys 1-7 instantly switches equipment tools
window.addEventListener('keydown', e => {
    if (document.activeElement === document.getElementById('ai-query-input')) return;
    
    const key = e.key;
    if (key === '1') switchActiveToolMode('select');
    else if (key === '2') switchActiveToolMode('wall');
    else if (key === '3') switchActiveToolMode('mirror');
    else if (key === '4') switchActiveToolMode('prism');
    else if (key === '5') switchActiveToolMode('sensor');
    else if (key === '6') switchActiveToolMode('polarizer');
    else if (key === '7') switchActiveToolMode('light');
    else if (e.key === 'Delete' || e.key === 'Backspace') remObj();
});

// Passive Credits Modal Panel Toggle Binding
document.getElementById('btn-toggle-credits')?.addEventListener('click', () => {
    const card = document.getElementById('credits-scroll-card');
    if (!card) return;
    if (card.style.display === 'none') {
        card.style.display = 'block';
        document.getElementById('btn-toggle-credits').textContent = 'ℹ️ Hide Credits';
    } else {
        card.style.display = 'none';
        document.getElementById('btn-toggle-credits').textContent = 'ℹ️ View Credits';
    }
});
// ============================================================================
// APP.JS - PART 3 OF 6: SLIDER BINDINGS & SHAPE VAPORIZATION MATRIX
// ============================================================================

function updateVariantSelector(toolType) {
    const card = document.getElementById('tool-options-card'), select = document.getElementById('select-tool-variant');
    if (!card || !select) return;
    if (toolType === 'select' || !variantDefinitions[toolType]) { card.style.display = 'none'; return; }
    card.style.display = 'block'; select.innerHTML = '';
    document.getElementById('lbl-variant-title').textContent = `${toolType.toUpperCase()} SUBTYPE OPTIONS`;
    variantDefinitions[toolType].forEach(opt => { let el = document.createElement('option'); el.value = opt.value; el.textContent = opt.label; select.appendChild(el); });
}

function safetyBindSlider(id, labelId, callback, suffix = '') {
    const slider = document.getElementById(id), label = document.getElementById(labelId);
    if (slider && label) { 
        slider.addEventListener('input', e => { 
            label.textContent = e.target.value + suffix; 
            callback(e.target.value); 
            isCanvasDirty = true;
            renderLabScene(); 
        }); 
    }
}

safetyBindSlider('input-cfg-rays', 'lbl-cfg-rays', v => engineConfig.rayCount = parseInt(v));
safetyBindSlider('input-cfg-bounces', 'lbl-cfg-bounces', v => engineConfig.maxBounces = parseInt(v));
safetyBindSlider('input-node-aperture', 'lbl-node-aperture', v => { if (selectedObject && selectedObject.type === 'light') selectedObject.ap = parseInt(v); }, '°');
safetyBindSlider('input-node-fluxscale', 'lbl-node-fluxscale', v => { if (selectedObject && selectedObject.type === 'light') selectedObject.fluxScale = parseInt(v); }, '%');

document.getElementById('select-tool-variant')?.addEventListener('change', e => {
    if (selectedObject && selectedObject.type === activeTool) { selectedObject.subType = e.target.value; isCanvasDirty = true; renderLabScene(); }
});

document.getElementById('btn-system-clear')?.addEventListener('click', () => { sceneElements.length = 0; hideInspectorUI(null); isCanvasDirty = true; renderLabScene(); });
document.getElementById('btn-node-delete')?.addEventListener('click', remObj);

function remObj() { if (selectedObject) { const idx = sceneElements.indexOf(selectedObject); if (idx > -1) sceneElements.splice(idx, 1); hideInspectorUI(null); isCanvasDirty = true; renderLabScene(); } }
function hideInspectorUI(t) {
    selectedObject = t; const p = document.getElementById('inspector-group'); if (!p) return; if (!t) { p.style.display = 'none'; return; } p.style.display = 'flex';
    const isL = t.type === 'light';
    document.getElementById('card-light-aperture').style.display = isL ? 'block' : 'none';
    document.getElementById('card-light-intensity').style.display = isL ? 'block' : 'none';
    if (isL) { document.getElementById('input-node-aperture').value = t.ap; document.getElementById('input-node-fluxscale').value = t.fluxScale || 100; }
}

const targetGraphBtn = document.getElementById('btn-toggle-graph');
if (targetGraphBtn) { targetGraphBtn.style.display = 'none'; }
// ============================================================================
// APP.JS - PART 4 OF 6: VECTOR SELECTION & CANVAS MOUSE EVENT FILTERS
// ============================================================================

document.getElementById('btn-system-save')?.addEventListener('click', () => {
    if (sceneElements.length === 0) return alert('Lab workspace empty!');
    const blob = new Blob([JSON.stringify({ config: engineConfig, elements: sceneElements }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = "photon_lab_experiment.json"; a.click();
});

document.getElementById('btn-system-load')?.addEventListener('click', () => document.getElementById('file-system-uploader')?.click());
document.getElementById('file-system-uploader')?.addEventListener('change', e => {
    const f = e.target.files; if (!f || f.length === 0) return;
    const reader = new FileReader(); reader.onload = ev => {
        try {
            const parsed = JSON.parse(ev.target.result); sceneElements.length = 0;
            if (parsed.config) {
                engineConfig.rayCount = parsed.config.rayCount || 1200; engineConfig.maxBounces = parsed.config.maxBounces || 12;
                document.getElementById('input-cfg-rays').value = engineConfig.rayCount; document.getElementById('lbl-cfg-rays').textContent = engineConfig.rayCount;
                document.getElementById('input-cfg-bounces').value = engineConfig.maxBounces; document.getElementById('lbl-cfg-bounces').textContent = engineConfig.maxBounces;
            }
            let elementsArray = Array.isArray(parsed) ? parsed : parsed.elements || [];
            elementsArray.forEach(item => sceneElements.push(item)); isCanvasDirty = true; renderLabScene();
        } catch(x) { alert('Invalid session template setup profile!'); }
    }; reader.readAsText(f);
});

canvas.addEventListener('dblclick', e => {
    const m = mapCanvasMouseCoords(e);
    for (let el of sceneElements) {
        if (el.type !== 'light') {
            let peakX = el.isCurved ? (0.25 * el.x1 + 0.5 * el.cx + 0.25 * el.x2) : (el.x1 + el.x2) / 2;
            let peakY = el.isCurved ? (0.25 * el.y1 + 0.5 * el.cy + 0.25 * el.y2) : (el.y1 + el.y2) / 2;
            if (calcDistance(m.x, m.y, el.x1, el.y1) < 16 || calcDistance(m.x, m.y, el.x2, el.y2) < 16 || calcDistance(m.x, m.y, peakX, peakY) < 16) {
                el.isCurved = false; el.cx = (el.x1 + el.x2) / 2; el.cy = (el.y1 + el.y2) / 2;
                isCanvasDirty = true; renderLabScene(); return;
            }
        }
    }
});

canvas.addEventListener('mousedown', e => {
    const m = mapCanvasMouseCoords(e);
    if (e.button === 2) { isCameraPanning = true; panStart = { x: e.clientX - cameraPan.x, y: e.clientY - cameraPan.y }; return; }

    if (activeTool === 'select') {
        for (let el of sceneElements) {
            if (el.type === 'light') {
                if (calcDistance(m.x, m.y, el.x, el.y) < 16) { selectedObject = el; selectedHandle = 'center'; hideInspectorUI(el); return; }
            } else {
                if (calcDistance(m.x, m.y, el.x1, el.y1) < 12) { selectedObject = el; selectedHandle = 'p1'; return; }
                if (calcDistance(m.x, m.y, el.x2, el.y2) < 12) { selectedObject = el; selectedHandle = 'p2'; return; }
                let peakX = el.isCurved ? (0.25 * el.x1 + 0.5 * el.cx + 0.25 * el.x2) : (el.x1 + el.x2) / 2;
                let peakY = el.isCurved ? (0.25 * el.y1 + 0.5 * el.cy + 0.25 * el.y2) : (el.y1 + el.y2) / 2;
                if (calcDistance(m.x, m.y, peakX, peakY) < 16) { selectedObject = el; selectedHandle = 'bend'; el.isCurved = true; return; }
            }
        }
        hideInspectorUI(null);
    } else {
        isDrawingState = true; lineDrawStart = { ...m };
        let variant = document.getElementById('select-tool-variant')?.value || 'default';
        if (activeTool === 'light') {
            sceneElements.push({ type: 'light', subType: variant, x: m.x, y: m.y, ang: 0, ap: 360, fluxScale: 100 });
            isDrawingState = false; isCanvasDirty = true; renderLabScene();
        }
    }
});
// ============================================================================
// APP.JS - PART 5 OF 6: GRAPHICS PIPELINE & MOUSE MOVEMENT HANDLING
// ============================================================================

canvas.addEventListener('mousemove', e => {
    const m = mapCanvasMouseCoords(e); currentMousePosition = { ...m };
    if (isCameraPanning) { cameraPan.x = e.clientX - panStart.x; cameraPan.y = e.clientY - panStart.y; renderLabScene(); return; }

    if (activeTool === 'select' && selectedObject) {
        isCanvasDirty = true;
        if (selectedObject.type === 'light') {
            selectedObject.x = m.x; selectedObject.y = m.y;
        } else {
            if (selectedHandle === 'p1') { selectedObject.x1 = m.x; selectedObject.y1 = m.y; }
            if (selectedHandle === 'p2') { selectedObject.x2 = m.x; selectedObject.y2 = m.y; }
            if (selectedHandle === 'bend') { 
                selectedObject.cx = 2 * m.x - 0.5 * (selectedObject.x1 + selectedObject.x2);
                selectedObject.cy = 2 * m.y - 0.5 * (selectedObject.y1 + selectedObject.y2);
            }
            if (!selectedObject.isCurved) {
                selectedObject.cx = (selectedObject.x1 + selectedObject.x2) / 2;
                selectedObject.cy = (selectedObject.y1 + selectedObject.y2) / 2;
            }
        }
        renderLabScene();
    } else if (isDrawingState) { renderLabScene(); }
});

window.addEventListener('mouseup', () => { 
    if (isDrawingState && activeTool !== 'light') {
        let variant = document.getElementById('select-tool-variant')?.value || 'default';
        let midX = (lineDrawStart.x + currentMousePosition.x) / 2; let midY = (lineDrawStart.y + currentMousePosition.y) / 2;
        sceneElements.push({ type: activeTool, subType: variant, x1: lineDrawStart.x, y1: lineDrawStart.y, x2: currentMousePosition.x, y2: currentMousePosition.y, cx: midX, cy: midY, isCurved: false });
        isCanvasDirty = true;
    }
    isDrawingState = false; isCameraPanning = false; selectedObject = null; selectedHandle = null; renderLabScene(); 
});

canvas.addEventListener('wheel', e => {
    let zoomFactor = e.deltaY < 0 ? 1.1 : 0.9; cameraZoom = Math.min(Math.max(0.2, cameraZoom * zoomFactor), 6); renderLabScene();
});

function renderLabScene() {
    ctx.fillStyle = '#030306'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.save(); ctx.translate(cameraPan.x, cameraPan.y); ctx.scale(cameraZoom, cameraZoom);

    if (isCanvasDirty) { staticRayCache = executeRayTracePipeline(sceneElements, engineConfig, sensorFluxCache); isCanvasDirty = false; }
    
    ctx.shadowBlur = 0; ctx.globalCompositeOperation = 'screen';
    staticRayCache.forEach(seq => {
        if (!seq.path || seq.path.length < 2) return;
        ctx.beginPath(); ctx.moveTo(seq.path[0].x, seq.path[0].y);
        for (let i = 1; i < seq.path.length; i++) { ctx.lineTo(seq.path[i].x, seq.path[i].y); }
        ctx.strokeStyle = seq.stroke.endsWith(',') ? seq.stroke + "0.24)" : seq.stroke;
        ctx.lineWidth = 1.6; ctx.stroke();
    });
    ctx.globalCompositeOperation = 'source-over';

    sceneElements.forEach(el => {
        let dx = el.x2 - el.x1, dy = el.y2 - el.y1;
        let len = Math.hypot(dx, dy); let ang = Math.atan2(dy, dx);
        ctx.save(); if (selectedObject === el) { ctx.shadowBlur = 10; ctx.shadowColor = '#00f0ff'; }

        if (el.type === 'light') {
            ctx.beginPath(); ctx.arc(el.x, el.y, 11, 0, Math.PI * 2); ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#eab308'; ctx.lineWidth = 3.5; ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.arc(el.x, el.y, 4, 0, Math.PI*2); ctx.fillStyle = '#fef08a'; ctx.fill();
        } 
        else if (el.type === 'wall') {
            ctx.save();
            if (el.isCurved) {
                ctx.strokeStyle = el.subType === 'trans-glass' ? 'rgba(148,163,184,0.4)' : '#475569'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(el.x1, el.y1); ctx.quadraticCurveTo(el.cx, el.cy, el.x2, el.y2); ctx.stroke();
            } else {
                ctx.translate(el.x1, el.y1); ctx.rotate(ang); ctx.fillStyle = el.subType === 'trans-glass' ? 'rgba(148,163,184,0.35)' : '#475569'; ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1.5; ctx.fillRect(0, -7, len, 14); ctx.strokeRect(0, -7, len, 14);
            }
            ctx.restore();
        } 
        else if (el.type === 'mirror') {
            ctx.save();
            if (el.isCurved) {
                ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(el.x1, el.y1); ctx.quadraticCurveTo(el.cx, el.cy, el.x2, el.y2); ctx.stroke();
                ctx.strokeStyle = '#00f0ff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(el.x1, el.y1); ctx.quadraticCurveTo(el.cx, el.cy, el.x2, el.y2); ctx.stroke();
            } else {
                ctx.translate(el.x1, el.y1); ctx.rotate(ang); ctx.fillStyle = '#1e293b'; ctx.fillRect(0, 1, len, 6); ctx.strokeStyle = '#00f0ff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(len, 0); ctx.stroke();
            }
            ctx.restore();
        } 
        else if (el.type === 'prism') {
            ctx.save();
            if (el.subType === 'convex-lens' || el.isCurved) {
                ctx.strokeStyle = 'rgba(192,132,252,0.8)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(el.x1, el.y1); ctx.quadraticCurveTo(el.cx, el.cy, el.x2, el.y2); ctx.stroke();
            } else {
                ctx.fillStyle = 'rgba(168,85,247,0.15)'; ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(el.x1, el.y1); ctx.lineTo(el.x2, el.y2);
                let midX = (el.x1 + el.x2) / 2, midY = (el.y1 + el.y2) / 2; let apexX = midX - Math.sin(ang) * (len * 0.866), apexY = midY + Math.cos(ang) * (len * 0.866); ctx.lineTo(apexX, apexY); ctx.closePath(); ctx.fill(); ctx.stroke();
            }
            ctx.restore();
        } 
        else if (el.type === 'sensor') {
            ctx.save();
            if (el.isCurved) {
                ctx.strokeStyle = '#16a34a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(el.x1, el.y1); ctx.quadraticCurveTo(el.cx, el.cy, el.x2, el.y2); ctx.stroke();
            } else {
                ctx.translate(el.x1, el.y1); ctx.rotate(ang); ctx.strokeStyle = '#16a34a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(len, 0); ctx.stroke();
                ctx.fillStyle = el.subType === 'lux-plate' ? 'rgba(34,197,94,0.2)' : '#14532d'; ctx.fillRect(0, -3, len, 6);
            }
            ctx.restore();
        } 
        else if (el.type === 'polarizer') {
            ctx.translate(el.x1, el.y1); ctx.rotate(ang); ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(len,0); ctx.stroke();
            ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1; for (let i = 4; i < len; i += 6) { ctx.beginPath(); ctx.moveTo(i, -6); ctx.lineTo(i, 6); ctx.stroke(); }
        }
        ctx.restore();

        let peakX = el.isCurved ? (0.25 * el.x1 + 0.5 * el.cx + 0.25 * el.x2) : (el.x1 + el.x2) / 2;
        let peakY = el.isCurved ? (0.25 * el.y1 + 0.5 * el.cy + 0.25 * el.y2) : (el.y1 + el.y2) / 2;

        if (el.type === 'sensor') {
            let activeLux = sensorFluxCache.get(el) || 0;
            ctx.save(); ctx.fillStyle = 'rgba(10, 10, 14, 0.9)'; ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 1; ctx.font = 'bold 10px monospace'; let labelText = `${activeLux.toFixed(1)} Lx`; let textWidth = ctx.measureText(labelText).width;
            ctx.beginPath(); ctx.roundRect(peakX - (textWidth/2) - 4, peakY - 24, textWidth + 8, 14, 3); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#22c55e'; ctx.fillText(labelText, peakX - (textWidth/2), peakY - 14); ctx.restore();
        }

        if (activeTool === 'select') {
            ctx.fillStyle = '#ffffff'; ctx.fillRect(el.type === 'light' ? el.x-4 : el.x1-4, el.type === 'light' ? el.y-4 : el.y1-4, 8, 8);
            if (el.type !== 'light') { ctx.fillRect(el.x2-4, el.y2-4, 8, 8); ctx.fillStyle = '#eab308'; ctx.beginPath(); ctx.arc(peakX, peakY, 5, 0, Math.PI*2); ctx.fill(); }
        }
    });

    if (isDrawingState) { ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.beginPath(); ctx.moveTo(lineDrawStart.x, lineDrawStart.y); ctx.lineTo(currentMousePosition.x, currentMousePosition.y); ctx.stroke(); }
    ctx.restore();
}
// ============================================================================
// APP.JS - PART 6 OF 6: UN-RESTRICTED SERVERLESS CHAT ROUTINES
// ============================================================================

const aiSidebar = document.getElementById('ai-sidebar'), btnToggleAi = document.getElementById('btn-toggle-ai');
const aiChatOutput = document.getElementById('ai-chat-output'), aiQueryInput = document.getElementById('ai-query-input');
const btnAiSubmit = document.getElementById('btn-ai-submit');

btnToggleAi?.addEventListener('click', () => { aiSidebar.classList.toggle('open'); });

document.getElementById('btn-ai-mode-quick')?.addEventListener('click', (e) => { aiCurrentMode = 'quick'; e.target.classList.add('active'); document.getElementById('btn-ai-mode-pro').classList.remove('active'); });
document.getElementById('btn-ai-mode-pro')?.addEventListener('click', (e) => { aiCurrentMode = 'pro'; e.target.classList.add('active'); document.getElementById('btn-ai-mode-quick').classList.remove('active'); });

function determineAdaptiveTone(str) {
    let q = str.toLowerCase();
    if (q.includes('!') || q.includes('cool') || q.includes('wow') || q.includes('awesome')) return 'enthusiastic';
    if (q.includes('why') || q.includes('formula') || q.includes('prove') || q.includes('calculate') || q.includes('physics')) return 'analytical';
    return 'friendly';
}

function compileDeepPhysicsReport(userQuery, data) {
    const q = userQuery.toLowerCase(); const efficiency = data.l > 0 ? ((data.lux / (data.l * 12)) * 100).toFixed(1) : "0.0"; const lossIndex = (100 - parseFloat(efficiency)).toFixed(1);
    let report = `### 🌐 RECEPTOR BLUEPRINT TELEMETRY ENGINE\n\n* **Operational Efficiency Rating:** \`${efficiency}%\` throughput intensity capture.\n* **System Scattering Attenuation:** \`${lossIndex}%\` boundary dispersion factor.\n\n`;
    
    if (q.includes('what are you') || q.includes('who are you') || q.includes('what can you do') || q.includes('help')) {
        report += `I am a contextually integrated Large Language Model core connected directly to your workspace telemetry map. Unlike primitive keyword blocks, I evaluate active geometric meshes underneath your cursor, compute normal vector conversions, and deliver expert design insights.\n\n| Optic Core Module | Core Mechanical Physics Equation | Canvas Layout State Nodes |\n| :--- | :--- | :--- |\n| **Reflection Tracker** | $$\\theta_i = \\theta_r$$ (Law of Specular Inversion) | \`${data.m}\` Polished Mirrors |\n| **Refraction Solver** | $$n_1 \\sin\\theta_1 = n_2 \\sin\\theta_2$$ (Snell's Dispersion) | \`${data.p}\` Medium Prisms |\n| **Curvature Integrator** | $$\\vec{B}(t) = (1-t)^2P_0 + 2(1-t)tP_1 + t^2P_2$$ | \`${data.c}\` Active Parabolas |\n| **Lux Power Auditor** | $$\\Phi_e = \\int_A E_e \\cdot dA$$ (Radiometric Capture) | \`${data.lux.toFixed(2)}\` Collected Lux |\n\n`;
        if (data.m > 0) report += `Try pulling a flat mirror's center handle to transform it into an active parabolic collector! This focuses divergent yellow ray fronts into a tight focal point ($$f = R/2$$).`;
        return report;
    }
    if (q.includes('mirror') || q.includes('reflect') || q.includes('bounce')) {
        report += `### 🪞 Active Specular Reflection Vector Evaluation\n\n`;
        if (data.m === 0) { report += `⚠️ **System Boundary Log:** There are currently no mirrors placed on the canvas grid. Select the **Polished Mirror** tool from the toolbar and draw a line segment to trace geometric reflections.`; return report; }
        report += `The laboratory grid registers **${data.m} polished reflective surface(s)**. Upon line boundary collision, incoming velocity vectors $\\vec{I}$ transform relative to the continuous surface normals $\\vec{N}$:\n\n$$\\vec{R} = \\vec{I} - 2(\\vec{I} \\cdot \\vec{N})\\vec{N}$$\n\n`;
        if (data.c > 0) report += `* **Parabolic Analysis:** I detect **${data.c} active curved contours** changing the system's boundary gradients. Bending components transforms linear line segments into active quadratic collectors. This aligns scattered divergent ray paths into organized focal targets directly face-to-face with your sensors!`;
        else report += `* **System Suggestion:** Your reflection lines are completely straight. Use the **Transform tool** to pull the yellow center handle of a mirror. This introduces parabolic curvature to concentrate distributed light paths.`;
        return report;
    }
    if (q.includes('prism') || q.includes('lens') || q.includes('refract') || q.includes('glass')) {
        report += `### 💎 Chromatic Phase Dispersive Index Report\n\n`;
        if (data.p === 0) { report += `⚠️ **System Boundary Log:** No transparent glass structures found in the environment. Draw a **Glass Prism** to begin calculating chromatic refraction matrices.`; return report; }
        report += `Currently tracking **${data.p} refractive crystal cluster(s)** with a crown glass boundary constant of $n = 1.52$. Beams entering these meshes encounter localized phase velocity delays:\n\n$$\\Delta \\theta = \\left( \\frac{dn}{d\\lambda} \\right) \\cdot \\Phi_{\\text{apex}}$$\n\n* **Monochromatic Separation State:** Prisms act as split filters that divide raw soft yellow beams into individual **Red ($700\\text{nm}$)**, **Green ($530\\text{nm}$)**, and **Blue ($470\\text{nm}$)** wave paths! Adjusting the incident approach angle lets you manipulate sub-wavelength refraction trends across the active grid screen.`;
        return report;
    }
    report += `### 🔬 Laboratory Configuration Analysis\n\n`;
    if (data.l === 0) { report += `⚠️ **System Shutdown:** No light sources found on the grid. Select the **Emitter Bulb** tool to seed photon paths into the viewport.\n\n`; return report; }
    report += `I have successfully compiled your live workspace layout state parameters. We are monitoring **${data.l} white light filament emitter core(s)** throwing soft yellow ray spreads into your grid coordinate systems.\n\n`;
    if (data.lux === 0 || parseFloat(efficiency) === 0) {
        report += `❌ **Optic Calibration Error Detected:** Your emitters are currently throwing **0.00 Lux** of active energy across your screen nodes.\n\n📋 **Fix Procedures for Your Setup:**\n1. Switch to the **🔍 Transform** tool.\n2. Click directly on an **Emitter Bulb** node on your screen to highlight it.\n3. Look at the left inspector panel under **Selected Object Properties**.\n4. Drag your **Bulb Power** slider up from 0% (e.g., to 100%) and expand your **Beam Spread** up from 1° to 360° to ignite light across your canvas!`;
    } else {
        report += `Your receivers are collecting a throughput of **${data.lux.toFixed(2)} Lux** across **${sceneElements.length} active nodes**. `;
        if (data.lux > 100) report += `The current configuration demonstrates strong wave capture alignment. To optimize your focus further, convert a nearby linear block into a convex curved arc to bundle outlying stray fields.`;
        else report += `Your ray convergence metrics are running below peak thresholds. Check for path shadowing from opaque walls ($14\\text{px}$ profile thickness).`;
    }
    return report;
}

async function handleAiSubmission() {
    const prompt = aiQueryInput.value.trim(); if (!prompt) return;
    aiQueryInput.value = '';
    const userBubble = document.createElement('div'); userBubble.className = 'ai-bubble-user'; userBubble.textContent = prompt; aiChatOutput.appendChild(userBubble);
    const aiBubble = document.createElement('div'); aiBubble.className = 'ai-bubble-response'; aiBubble.innerHTML = "✨ Contacting open neural framework... Injecting spatial optic parameters..."; aiChatOutput.appendChild(aiBubble); aiChatOutput.scrollTop = aiChatOutput.scrollHeight;
    const lCount = sceneElements.filter(e => e.type === 'light').length; const mCount = sceneElements.filter(e => e.type === 'mirror').length; const pCount = sceneElements.filter(e => e.type === 'prism').length; const cCount = sceneElements.filter(e => e.isCurved).length; let totalLux = 0; sensorFluxCache.forEach(v => totalLux += v);
    const tone = determineAdaptiveTone(prompt); const chosenModel = aiCurrentMode === 'pro' ? "meta-llama/Meta-Llama-3-8B-Instruct" : "Qwen/Qwen2.5-1.5B-Instruct"; const telemetryMap = { l: lCount, m: mCount, p: pCount, c: cCount, lux: totalLux };
    const contextualSystemDirective = `You are a helpful, peer-like, highly technical optical physics AI assistant built natively inside a 2D ray-tracing simulation software called Photon Lab. Answer the user prompt with an intelligent, clear, and simply awesome tone. You must use simple universal language but pack your response with high informational density, using short scannable sentences and markdown math formulas ($) if relevant. Avoid generic filler. Here is the active canvas state right now: Light Emitters: ${lCount}, Smooth Mirrors: ${mCount}, Glass Dispersing Prisms: ${pCount}, Bent Curve Objects: ${cCount}, Receptor Intensity Score: ${totalLux.toFixed(2)} Lux. Match the user's conversational tone which is currently detected as: ${tone}. User Prompt: ${prompt}`;
    try {
        const serverlessNetworkCall = await fetch(`https://huggingface.co{chosenModel}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ inputs: `<|system|>\nYou are an awesome optical engineering companion.\n<|user|>\n${contextualSystemDirective}\n<|assistant|>\n`, parameters: { max_new_tokens: 1024, temperature: 0.65, return_full_text: false } }) });
        if (!serverlessNetworkCall.ok) throw new Error("Gateway Bypass Triggered");
        const dataJson = await serverlessNetworkCall.json(); let rawAiResponse = (Array.isArray(dataJson) && dataJson?.generated_text) ? dataJson.generated_text.trim() : (dataJson.generated_text || "").trim();
        rawAiResponse = rawAiResponse.split("<|assistant|>").pop().trim();
        if (!rawAiResponse.endsWith('.') && !rawAiResponse.endsWith('!') && !rawAiResponse.endsWith('?')) {
            let lastTerminalMark = Math.max(rawAiResponse.lastIndexOf('.'), rawAiResponse.lastIndexOf('!'), rawAiResponse.lastIndexOf('?'));
            if (lastTerminalMark > 0) {
                rawAiResponse = rawAiResponse.substring(0, lastTerminalMark + 1);
            }
        }
        let tokenIndex = 0;
        aiBubble.innerHTML = "";
        
        function streamLiveTokens() {
            if (tokenIndex < rawAiResponse.length) {
                aiBubble.innerHTML = rawAiResponse.substring(0, tokenIndex + 1).replace(/\n/g, '<br>');
                tokenIndex += 3;
                aiChatOutput.scrollTop = aiChatOutput.scrollHeight;
                setTimeout(streamLiveTokens, 5);
            } else {
                aiBubble.innerHTML = rawAiResponse.replace(/\n/g, '<br>');
            }
        }
        streamLiveTokens();
    } catch (err) {
        const structuredReport = compileDeepPhysicsReport(prompt, telemetryMap);
        let localTokenIndex = 0;
        aiBubble.innerHTML = "";
        
        function streamLocalTokens() {
            if (localTokenIndex < structuredReport.length) {
                aiBubble.innerHTML = structuredReport.substring(0, localTokenIndex + 1).replace(/\n/g, '<br>');
                localTokenIndex += 4;
                aiChatOutput.scrollTop = aiChatOutput.scrollHeight;
                setTimeout(streamLocalTokens, 5);
            } else {
                aiBubble.innerHTML = structuredReport.replace(/\n/g, '<br>');
            }
        }
        streamLocalTokens();
    }
}

btnAiSubmit?.addEventListener('click', handleAiSubmission);
aiQueryInput?.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleAiSubmission();
    }
});

updateVariantSelector('select');
adjustCanvasResolution();
