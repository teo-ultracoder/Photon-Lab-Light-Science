// ============================================================================
// APP.JS - PART 1 OF 6: CORE STATE VARIABLES & CANVAS INITIALIZATION
// ============================================================================
const canvas = document.getElementById('mainCanvas'), ctx = canvas.getContext('2d');
const sceneElements = [], sensorFluxCache = new Map(), engineConfig = { rayCount: 1600, maxBounces: 15 };
let activeTool = 'select', selectedObject = null, selectedHandle = null, isDrawingState = false;
let lineDrawStart = { x: 0, y: 0 }, currentMousePosition = { x: 0, y: 0 };
let cameraPan = { x: 0, y: 0 }, cameraZoom = 1.0, isCameraPanning = false, panStart = { x: 0, y: 0 };
let aiCurrentMode = 'quick';
let renderConfig = { targetFPS: 70, renderInterval: null };

let isCanvasDirty = true;
let staticRayCache = [];

const variantDefinitions = {
    'light': [ { value: 'bulb-360', label: '💡 Soft Yellow Isotropic Bulb' }, { value: 'coherent-laser', label: '⚡ Focused Laser Beam' } ],
    'mirror': [ { value: 'polished-spec', label: '🪞 Smooth Silver Mirror' } ],
    'prism': [ { value: 'standard-glass', label: '💎 Dispersive Triangle Prism' }, { value: 'convex-lens', label: '🔍 Refractive Biconvex Lens' } ],
    'sensor': [ { value: 'photodiode', label: '📡 Absorptive Sensor Plate' } ],
    'polarizer': [ { value: 'linear-vertical', label: '🏁 Slit Grating Filter' } ],
    'wall': [ { value: 'absorb-wall', label: '🧱 Solid Brick Wall Barrier' }, { value: 'trans-glass', label: '🌫️ Smoked Attenuation Glass' } ]
};

// ============================================================================
// UTILITY FUNCTIONS: COORDINATE CONVERSION & DISTANCE CALCULATION
// ============================================================================
function getViewportCoords(e) {
    const rect = canvas.getBoundingClientRect();
    const canvasX = (e.clientX - rect.left - cameraPan.x) / cameraZoom;
    const canvasY = (e.clientY - rect.top - cameraPan.y) / cameraZoom;
    return { x: canvasX, y: canvasY };
}

function getDistanceToSegment(point, p1, p2) {
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const len2 = dx * dx + dy * dy;
    if (len2 === 0) return Math.hypot(point.x - p1.x, point.y - p1.y);
    let t = ((point.x - p1.x) * dx + (point.y - p1.y) * dy) / len2;
    t = Math.max(0, Math.min(1, t));
    const projX = p1.x + t * dx;
    const projY = p1.y + t * dy;
    return Math.hypot(point.x - projX, point.y - projY);
}

function adjustCanvasResolution() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; isCanvasDirty = true; renderLabScene(); }
window.addEventListener('resize', adjustCanvasResolution);

document.getElementById('btn-toggle-ai')?.addEventListener('click', () => {
    document.getElementById('ai-sidebar')?.classList.toggle('open');
});

document.getElementById('btn-ai-mode-quick')?.addEventListener('click', function() {
    aiCurrentMode = 'quick';
    AIEngine.mode = 'quick';
    document.getElementById('btn-ai-mode-quick')?.classList.add('active');
    document.getElementById('btn-ai-mode-pro')?.classList.remove('active');
    const displayArea = document.getElementById('ai-chat-output');
    if (displayArea) {
        displayArea.innerHTML += `<div class="ai-bubble-response">🚀 Switched to **Quick Mode** (local physics analysis, works offline)</div>`;
        displayArea.scrollTop = displayArea.scrollHeight;
    }
});

document.getElementById('btn-ai-mode-pro')?.addEventListener('click', function() {
    if (!AIEngine.geminiApiKey) {
        const result = AIEngine.showApiKeyPrompt();
        const displayArea = document.getElementById('ai-chat-output');
        if (displayArea) {
            displayArea.innerHTML += `<div class="ai-bubble-response">${result}</div>`;
            displayArea.scrollTop = displayArea.scrollHeight;
        }
        if (!AIEngine.geminiApiKey) return; // User cancelled
    }
    aiCurrentMode = 'pro';
    AIEngine.mode = 'pro';
    document.getElementById('btn-ai-mode-pro')?.classList.add('active');
    document.getElementById('btn-ai-mode-quick')?.classList.remove('active');
    const displayArea = document.getElementById('ai-chat-output');
    if (displayArea) {
        displayArea.innerHTML += `<div class="ai-bubble-response">🧠 Switched to **Pro Mode** (Gemini AI analysis, requires internet)</div>`;
        displayArea.scrollTop = displayArea.scrollHeight;
    }
});
// ============================================================================
// APP.JS - PART 2 OF 6: TOOLBAR CONTROL & HOTKEY INITIALIZERS
// ============================================================================
const toolButtons = { 'select': document.getElementById('btn-tool-select'), 'wall': document.getElementById('btn-tool-wall'), 'mirror': document.getElementById('btn-tool-mirror'), 'prism': document.getElementById('btn-tool-prism'), 'sensor': document.getElementById('btn-tool-sensor'), 'polarizer': document.getElementById('btn-tool-polarizer'), 'light': document.getElementById('btn-tool-light') };

function switchActiveToolMode(t) {
    if (!toolButtons[t]) return;
    Object.values(toolButtons).forEach(b => { if (b) b.classList.remove('active'); }); 
    toolButtons[t].classList.add('active'); activeTool = t; 
    hideInspectorUI(null); updateVariantSelector(t);
}

Object.keys(toolButtons).forEach(t => { if (toolButtons[t]) { toolButtons[t].addEventListener('click', () => switchActiveToolMode(t)); } });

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

document.getElementById('btn-toggle-credits')?.addEventListener('click', function() {
    const card = document.getElementById('credits-scroll-card');
    if (!card) return;
    if (card.style.display === 'none' || !card.style.display) { card.style.display = 'block'; this.textContent = 'ℹ️ Hide Credits'; } 
    else { card.style.display = 'none'; this.textContent = 'ℹ️ View Credits'; }
});
// ============================================================================
// APP.JS - PART 3 OF 6: CONFIGURATION CONTROL SLIDERS & SIDEBAR HANDLERS
// ============================================================================
function handleAiSubmitAction() {
    const inputField = document.getElementById('ai-query-input');
    const displayArea = document.getElementById('ai-chat-output');
    if (!inputField || !displayArea || !inputField.value.trim()) return;
    let userQueryText = inputField.value.trim();
    displayArea.innerHTML += `<div class="ai-bubble-user">${userQueryText}</div>`;
    inputField.value = '';
    
    // Show thinking indicator
    const thinkingId = 'thinking-' + Date.now();
    displayArea.innerHTML += `<div id="${thinkingId}" class="ai-bubble-response">🤔 Analyzing your scene...</div>`;
    displayArea.scrollTop = displayArea.scrollHeight;

    // Get AI response
    AIEngine.analyze(userQueryText, sceneElements, engineConfig, sensorFluxCache).then(response => {
        const thinkingEl = document.getElementById(thinkingId);
        if (thinkingEl) thinkingEl.remove();
        displayArea.innerHTML += `<div class="ai-bubble-response">${response}</div>`;
        displayArea.scrollTop = displayArea.scrollHeight;
    });
}
document.getElementById('btn-ai-submit')?.addEventListener('click', handleAiSubmitAction);

// Enter key to submit AI query
document.getElementById('ai-query-input')?.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleAiSubmitAction();
    }
});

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
        slider.addEventListener('input', e => { label.textContent = e.target.value + suffix; callback(e.target.value); isCanvasDirty = true; renderLabScene(); }); 
    }
}

safetyBindSlider('input-cfg-rays', 'lbl-cfg-rays', v => engineConfig.rayCount = parseInt(v));
safetyBindSlider('input-cfg-bounces', 'lbl-cfg-bounces', v => engineConfig.maxBounces = parseInt(v));
safetyBindSlider('input-node-aperture', 'lbl-node-aperture', v => { if (selectedObject && selectedObject.type === 'light') selectedObject.ap = parseInt(v); }, '°');
safetyBindSlider('input-node-fluxscale', 'lbl-node-fluxscale', v => { if (selectedObject && selectedObject.type === 'light') selectedObject.fluxScale = parseInt(v); }, '%');
// ============================================================================
// APP.JS - PART 4 OF 6: SELECTION INSPECTORS & STABLE ARC LOCK MATHEMATICS
// ============================================================================
document.getElementById('btn-system-clear')?.addEventListener('click', () => { 
    if (sceneElements.length === 0) return alert('Lab workspace already empty!');
    if (confirm('Purge all objects? (Ctrl+Z to undo)')) {
        UndoRedoManager.save();
        sceneElements.length = 0; 
        hideInspectorUI(null); 
        isCanvasDirty = true; 
        renderLabScene(); 
    }
});
document.getElementById('btn-node-delete')?.addEventListener('click', remObj);

function remObj() { 
    if (selectedObject) { 
        UndoRedoManager.save();
        const idx = sceneElements.indexOf(selectedObject); 
        if (idx > -1) sceneElements.splice(idx, 1); 
        hideInspectorUI(null); 
        isCanvasDirty = true; 
        renderLabScene(); 
    } 
}
function hideInspectorUI(t) {
    selectedObject = t; const p = document.getElementById('inspector-group'); if (!p) return; if (!t) { p.style.display = 'none'; return; } p.style.display = 'flex';
    const isL = t.type === 'light';
    document.getElementById('card-light-aperture').style.display = isL ? 'block' : 'none';
    document.getElementById('card-light-intensity').style.display = isL ? 'block' : 'none';
    if (isL) { document.getElementById('input-node-aperture').value = t.ap || 360; document.getElementById('input-node-fluxscale').value = t.fluxScale || 100; }
}

document.getElementById('btn-system-save')?.addEventListener('click', () => {
    if (sceneElements.length === 0) return alert('Lab workspace empty!');
    const blob = new Blob([JSON.stringify({ config: engineConfig, elements: sceneElements }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = "photon_lab_real.json"; a.click();
});

document.getElementById('btn-system-load')?.addEventListener('click', () => {
    document.getElementById('file-system-uploader')?.click();
});

document.getElementById('file-system-uploader')?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
        try {
            const data = JSON.parse(event.target?.result || '{}');
            if (data.config) engineConfig.rayCount = data.config.rayCount;
            if (data.config) engineConfig.maxBounces = data.config.maxBounces;
            sceneElements.length = 0;
            if (data.elements && Array.isArray(data.elements)) {
                sceneElements.push(...data.elements);
            }
            document.getElementById('input-cfg-rays').value = engineConfig.rayCount;
            document.getElementById('lbl-cfg-rays').textContent = engineConfig.rayCount;
            document.getElementById('input-cfg-bounces').value = engineConfig.maxBounces;
            document.getElementById('lbl-cfg-bounces').textContent = engineConfig.maxBounces;
            hideInspectorUI(null);
            isCanvasDirty = true; renderLabScene();
        } catch (err) {
            alert('Failed to load JSON: ' + err.message);
        }
    };
    reader.readAsText(file);
    e.target.value = '';
});

// FIXED LOCK MATHEMATICS: Forces the purple bend control anchor to perfectly stay locked on its curve line
function enforceHandleAnchorTrackingOnCurve(el) {
    if (el.cx === undefined || el.cy === undefined) return;
    let mx = (el.x1 + el.x2) / 2; let my = (el.y1 + el.y2) / 2;
    let nx = -(el.y2 - el.y1); let ny = el.x2 - el.x1;
    let nLen = Math.hypot(nx, ny) || 1;
    let dx = el.cx - mx; let dy = el.cy - my;
    let dotProd = dx * nx + dy * ny;
    let dist = Math.hypot(dx, dy);
    el.cx = mx + (nx / nLen) * dist * (dotProd < 0 ? -1 : 1);
    el.cy = my + (ny / nLen) * dist * (dotProd < 0 ? -1 : 1);
}
// ============================================================================
// APP.JS - PART 5 OF 6: DRAG-DROP INTERACTIONS & CANVAS INTERFACERS
// ============================================================================
canvas.addEventListener('mousedown', e => {
    const mouse = getViewportCoords(e);
    if (e.button === 1 || e.shiftKey) { isCameraPanning = true; panStart.x = e.clientX - cameraPan.x; panStart.y = e.clientY - cameraPan.y; return; }

    if (activeTool === 'select') {
        let objectFound = false; selectedHandle = null; selectedObject = null;
        for (let el of sceneElements) {
            if (el.type === 'light') {
                if (Math.hypot(mouse.x - el.x, mouse.y - el.y) < 18) { selectedObject = el; selectedHandle = 'center'; objectFound = true; break; }
            } else {
                if (Math.hypot(mouse.x - el.x1, mouse.y - el.y1) < 14) { selectedObject = el; selectedHandle = 'p1'; objectFound = true; break; }
                else if (Math.hypot(mouse.x - el.x2, mouse.y - el.y2) < 14) { selectedObject = el; selectedHandle = 'p2'; objectFound = true; break; }
                else if (el.cx !== undefined && Math.hypot(mouse.x - el.cx, mouse.y - el.cy) < 14) { selectedObject = el; selectedHandle = 'cp'; objectFound = true; break; }
                else if (getDistanceToSegment(mouse, {x: el.x1, y: el.y1}, {x: el.x2, y: el.y2}) < 14) { selectedObject = el; selectedHandle = 'body'; objectFound = true; break; }
            }
        }
        if (!objectFound) { selectedObject = null; }
        hideInspectorUI(selectedObject);
    } else {
        // FIXED TRACKING FLAGS: Set explicit separate variables to guarantee placement drops activate on release
        isDrawingState = true; 
        lineDrawStart.x = mouse.x; lineDrawStart.y = mouse.y;
        currentMousePosition.x = mouse.x; currentMousePosition.y = mouse.y;
    }
    isCanvasDirty = true; renderLabScene();
});

canvas.addEventListener('mousemove', e => {
    const mouse = getViewportCoords(e);
    currentMousePosition.x = mouse.x; currentMousePosition.y = mouse.y;
    if (isCameraPanning) { cameraPan.x = e.clientX - panStart.x; cameraPan.y = e.clientY - panStart.y; isCanvasDirty = true; renderLabScene(); return; }

    if (activeTool === 'select' && selectedObject && selectedHandle) {
        if (selectedObject.type === 'light') {
            selectedObject.x = mouse.x; selectedObject.y = mouse.y;
        } else {
            if (selectedHandle === 'p1') { selectedObject.x1 = mouse.x; selectedObject.y1 = mouse.y; }
            else if (selectedHandle === 'p2') { selectedObject.x2 = mouse.x; selectedObject.y2 = mouse.y; }
            else if (selectedHandle === 'cp') { 
                let mx = (selectedObject.x1 + selectedObject.x2) / 2;
                let my = (selectedObject.y1 + selectedObject.y2) / 2;
                let nx = -(selectedObject.y2 - selectedObject.y1);
                let ny = selectedObject.x2 - selectedObject.x1;
                let nLen = Math.hypot(nx, ny) || 1;
                let proj = ((mouse.x - mx) * nx + (mouse.y - my) * ny) / (nLen * nLen);
                selectedObject.cx = mx + (nx / nLen) * (proj * nLen);
                selectedObject.cy = my + (ny / nLen) * (proj * nLen);
            }
            else if (selectedHandle === 'body') {
                let dx = mouse.x - lineDrawStart.x, dy = mouse.y - lineDrawStart.y;
                selectedObject.x1 += dx; selectedObject.y1 += dy;
                selectedObject.x2 += dx; selectedObject.y2 += dy;
                if (selectedObject.cx !== undefined) { selectedObject.cx += dx; selectedObject.cy += dy; }
                lineDrawStart.x = mouse.x; lineDrawStart.y = mouse.y;
            }
            enforceHandleAnchorTrackingOnCurve(selectedObject);
        }
    }
    isCanvasDirty = true; renderLabScene();
});

canvas.addEventListener('mouseup', () => { 
    isCameraPanning = false; 
    if (isDrawingState) { 
        const sub = document.getElementById('select-tool-variant')?.value || 'default'; 
        if (activeTool === 'light') { 
            UndoRedoManager.save();
            sceneElements.push({ type: 'light', subType: sub, x: lineDrawStart.x, y: lineDrawStart.y, ang: 0, ap: 360, fluxScale: 100 }); 
        } else if (activeTool !== 'select') { 
            UndoRedoManager.save();
            let midX = (lineDrawStart.x + currentMousePosition.x) / 2; 
            let midY = (lineDrawStart.y + currentMousePosition.y) / 2; 
            sceneElements.push({ type: activeTool, subType: sub, x1: lineDrawStart.x, y1: lineDrawStart.y, x2: currentMousePosition.x, y2: currentMousePosition.y, cx: midX, cy: midY, isCurved: true }); 
        } 
        isDrawingState = false; 
    }
    selectedHandle = null; isCanvasDirty = true; renderLabScene();
});
// ============================================================================
// APP.JS - PART 6 OF 6: RENDERING PIPELINE & HIGH VALUE CONTRAST VISUALS
// ============================================================================
function renderLabScene() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save(); ctx.translate(cameraPan.x, cameraPan.y); ctx.scale(cameraZoom, cameraZoom);

    if (typeof executeRayTracePipeline === 'function') {
        staticRayCache = executeRayTracePipeline(sceneElements, engineConfig, sensorFluxCache);
        staticRayCache.forEach(r => {
            if (r.path.length < 2) return;
            ctx.beginPath(); ctx.moveTo(r.path[0].x, r.path[0].y);
            for (let j = 1; j < r.path.length; j++) ctx.lineTo(r.path[j].x, r.path[j].y);
            ctx.strokeStyle = r.stroke + (r.path[r.path.length - 1]?.fluxDensity || 1.0) + ")";
            ctx.lineWidth = 1.8; ctx.stroke();
        });
    }

    sceneElements.forEach(el => {
        ctx.save(); ctx.lineWidth = selectedObject === el ? 4.0 : 2.0;
        
        if (el.type === 'wall') { ctx.strokeStyle = el.subType === 'trans-glass' ? 'rgba(100,116,139,0.5)' : '#451a03'; ctx.lineWidth = el.subType === 'trans-glass' ? 6 : 14; } 
        else if (el.type === 'mirror') { ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 4; } 
        else if (el.type === 'prism') { ctx.strokeStyle = 'rgba(56,189,248,0.7)'; ctx.lineWidth = 8; } 
        else if (el.type === 'sensor') { ctx.strokeStyle = '#166534'; ctx.lineWidth = 7; } 
        else if (el.type === 'polarizer') { ctx.strokeStyle = '#6b21a8'; ctx.lineWidth = 3; }
        
        if (el.type === 'light') {
            ctx.beginPath(); ctx.arc(el.x, el.y, 11, 0, Math.PI * 2);
            ctx.fillStyle = '#ffffff';
            ctx.strokeStyle = el.subType === 'coherent-laser' ? '#ef4444' : '#fef08a'; 
            ctx.lineWidth = 3.5; ctx.fill(); ctx.stroke();
            if (el.subType !== 'coherent-laser') { ctx.beginPath(); ctx.arc(el.x, el.y, 22, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(254,240,138,0.15)'; ctx.lineWidth = 1; ctx.stroke(); }
        } else {
            // FIXED OPTICAL LAYER: Strictly check constraints so curves don't draw duplicate fallback ghost sticks behind themselves
            ctx.beginPath();
            if (el.isCurved && el.cx !== undefined && el.cy !== undefined) { 
                ctx.moveTo(el.x1, el.y1);
                ctx.quadraticCurveTo(el.cx, el.cy, el.x2, el.y2); 
            } else { 
                ctx.moveTo(el.x1, el.y1);
                ctx.lineTo(el.x2, el.y2); 
            }
            ctx.stroke();

            if (el.type === 'mirror') { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(el.x1, el.y1); ctx.lineTo(el.x2, el.y2); ctx.stroke(); }
            if (el.type === 'sensor' && el.cx !== undefined) {
                let luxIntensity = Math.floor(sensorFluxCache.get(el) || 0);
                ctx.fillStyle = 'rgba(15,23,42,0.9)'; ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 1.5;
                ctx.fillRect(el.cx - 38, el.cy - 38, 76, 20); ctx.strokeRect(el.cx - 38, el.cy - 38, 76, 20);
                ctx.fillStyle = '#22c55e'; ctx.font = 'bold 10px monospace'; ctx.textAlign = 'center'; ctx.fillText(luxIntensity + ' LUX', el.cx, el.cy - 24);
            }
            ctx.fillStyle = '#00f0ff'; ctx.fillRect(el.x1 - 5, el.y1 - 5, 10, 10); ctx.fillRect(el.x2 - 5, el.y2 - 5, 10, 10);
            if (el.cx !== undefined) { ctx.fillStyle = '#a855f7'; ctx.beginPath(); ctx.arc(el.cx, el.cy, 6, 0, Math.PI * 2); ctx.fill(); }
        }
        ctx.restore();
    });

    if (isDrawingState) { 
        ctx.lineWidth = 2; 
        // FIXED PREVIEW INTERCEPTOR: Renders a circle ring shell instead of a stick line when placing a soft yellow bulb source
        if (activeTool === 'light') {
            ctx.strokeStyle = 'rgba(254,240,138,0.5)';
            ctx.beginPath(); ctx.arc(lineDrawStart.x, lineDrawStart.y, 11, 0, Math.PI * 2); ctx.stroke();
            ctx.beginPath(); ctx.arc(lineDrawStart.x, lineDrawStart.y, 22, 0, Math.PI * 2); ctx.stroke();
        } else {
            ctx.strokeStyle = 'rgba(254,240,138,0.4)';
            ctx.beginPath(); ctx.moveTo(lineDrawStart.x, lineDrawStart.y);
            ctx.lineTo(currentMousePosition.x, currentMousePosition.y); ctx.stroke(); 
        }
    }
    ctx.restore();
    
    // PERFORMANCE OVERLAY
    ctx.save();
    ctx.fillStyle = '#00f0ff';
    ctx.font = '11px monospace';
    ctx.fillText(`FPS: ${PerfMonitor.fps} | Objects: ${sceneElements.length} | Rays: ${engineConfig.rayCount}`, 10, 20);
    ctx.fillText(`Bounces: ${engineConfig.maxBounces} | Mode: ${aiCurrentMode.toUpperCase()}`, 10, 35);
    ctx.restore();
    
    isCanvasDirty = false;
}
adjustCanvasResolution();

// Dynamic FPS-based render loop
function startRenderLoop() {
    if (renderConfig.renderInterval !== null) clearInterval(renderConfig.renderInterval);
    const interval = 1000 / renderConfig.targetFPS;
    renderConfig.renderInterval = setInterval(() => { 
        PerfMonitor.tick();
        isCanvasDirty = true; 
        renderLabScene(); 
    }, interval);
}

// Initialize render loop with saved FPS from localStorage
const savedFPS = localStorage.getItem('photon_lab_fps');
if (savedFPS) renderConfig.targetFPS = parseInt(savedFPS);
startRenderLoop();

// FPS selector event listener
document.getElementById('select-fps-mode')?.addEventListener('change', e => {
    renderConfig.targetFPS = parseInt(e.target.value);
    localStorage.setItem('photon_lab_fps', renderConfig.targetFPS);
    startRenderLoop();
});

// AI Popups toggle
document.getElementById('toggle-ai-popups')?.addEventListener('change', e => {
    localStorage.setItem('photon_lab_ai_popups', e.target.checked);
    if (e.target.checked) AIPopupManager.start();
    else AIPopupManager.stop();
});

// Load saved FPS mode in selector
window.addEventListener('load', () => {
    const selector = document.getElementById('select-fps-mode');
    if (selector) selector.value = renderConfig.targetFPS.toString();
    const aiToggle = document.getElementById('toggle-ai-popups');
    if (aiToggle && localStorage.getItem('photon_lab_ai_popups') !== 'false') {
        aiToggle.checked = true;
        AIPopupManager.start();
    }
});
