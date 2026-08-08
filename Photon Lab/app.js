// ============================================================================
// APP.JS - PART 1: GLOBAL CONFIGURATIONS, SLIDERS & OPTIONS BINDINGS
// ============================================================================

const canvas = document.getElementById('mainCanvas'), ctx = canvas.getContext('2d'), sceneElements = [], sensorFluxCache = new Map(), engineConfig = { rayCount: 1200, maxBounces: 12 };
let activeTool = 'select', selectedObject = null, selectedHandle = null, isDrawingState = false, lineDrawStart = { x: 0, y: 0 }, currentMousePosition = { x: 0, y: 0 }, translationOffset = { x: 0, y: 0 };
const luxHistoryBuffer = [];
let isGraphPanelVisible = false;

const variantDefinitions = {
    'light': [ { value: 'bulb-360', label: '💡 Isotropic Bulb' }, { value: 'coherent-laser', label: '⚡ Focused Laser Beam' }, { value: 'line-flood', label: ' Wide Line Floodlight' } ],
    'mirror': [ { value: 'polished-spec', label: '🪞 Smooth Mirror' } ],
    'prism': [ { value: 'standard-glass', label: '💎 Rainbow Glass Prism' } ],
    'sensor': [ { value: 'photodiode', label: '📡 Absorptive Sensor' }, { value: 'lux-plate', label: '🏁 See-Through Lux Plate' } ],
    'polarizer': [ { value: 'linear-vertical', label: '🏁 Linear Axis Filter' } ],
    'wall': [ { value: 'absorb-wall', label: '🧱 Total Opaque Wall' }, { value: 'trans-glass', label: '🌫️ Translucent Shadow Sheet' } ]
};

function adjustCanvasResolution() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
window.addEventListener('resize', adjustCanvasResolution); adjustCanvasResolution();

const toolButtons = { 'select': document.getElementById('btn-tool-select'), 'wall': document.getElementById('btn-tool-wall'), 'mirror': document.getElementById('btn-tool-mirror'), 'prism': document.getElementById('btn-tool-prism'), 'sensor': document.getElementById('btn-tool-sensor'), 'polarizer': document.getElementById('btn-tool-polarizer'), 'light': document.getElementById('btn-tool-light') };

Object.keys(toolButtons).forEach(t => { 
    if (toolButtons[t]) {
        toolButtons[t].addEventListener('click', () => { 
            Object.values(toolButtons).forEach(b => { if (b) b.classList.remove('active'); }); 
            toolButtons[t].classList.add('active'); activeTool = t; 
            hideInspectorUI(null); updateVariantSelector(t);
        });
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
    if (slider && label) { slider.addEventListener('input', e => { label.textContent = e.target.value + suffix; callback(e.target.value); }); }
}

safetyBindSlider('input-cfg-rays', 'lbl-cfg-rays', v => engineConfig.rayCount = parseInt(v));
safetyBindSlider('input-cfg-bounces', 'lbl-cfg-bounces', v => engineConfig.maxBounces = parseInt(v));
safetyBindSlider('input-node-aperture', 'lbl-node-aperture', v => { if (selectedObject && selectedObject.type === 'light') selectedObject.ap = parseInt(v); }, '°');
safetyBindSlider('input-node-fluxscale', 'lbl-node-fluxscale', v => { if (selectedObject && selectedObject.type === 'light') selectedObject.fluxScale = parseInt(v); }, '%');

document.getElementById('select-tool-variant')?.addEventListener('change', e => {
    if (selectedObject && selectedObject.type === activeTool) { selectedObject.subType = e.target.value; }
});
// ============================================================================
// APP.JS - PART 2: IO FILES MANAGEMENT & CANVAS VECTOR INTERACTIONS
// ============================================================================

document.getElementById('btn-system-clear')?.addEventListener('click', () => { sceneElements.length = 0; hideInspectorUI(null); });
document.getElementById('btn-node-delete')?.addEventListener('click', remObj);
window.addEventListener('keydown', e => { if (e.key === 'Delete' || e.key === 'Backspace') remObj(); });

document.getElementById('btn-system-save')?.addEventListener('click', () => {
    if (sceneElements.length === 0) return alert('Lab workspace empty!');
    try {
        const dataStr = JSON.stringify(sceneElements, null, 2);
        const blob = new Blob([dataStr], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = "photon_lab_experiment.json";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    } catch (err) {
        alert('Export failed structural data mismatch!');
    }
});

document.getElementById('btn-system-load')?.addEventListener('click', () => document.getElementById('file-system-uploader')?.click());

document.getElementById('file-system-uploader')?.addEventListener('change', e => {
    const f = e.target.files; 
    if (!f || f.length === 0) return; 
    const reader = new FileReader();
    reader.onload = ev => { 
        try { 
            const importedData = JSON.parse(ev.target.result); 
            if (!Array.isArray(importedData)) throw new Error("Invalid structure");
            
            sceneElements.length = 0; 
            importedData.forEach(item => {
                if (item.type === 'light') {
                    if (item.fluxScale === undefined) item.fluxScale = 100;
                    if (item.ap === undefined) item.ap = item.subType === 'coherent-laser' ? 1 : 360;
                    if (item.ang === undefined) item.ang = 0;
                } else {
                    if (item.cx === undefined) item.cx = (item.x1 + item.x2) / 2;
                    if (item.cy === undefined) item.cy = (item.y1 + item.y2) / 2;
                    if (item.isCurved === undefined) item.isCurved = false;
                }
                sceneElements.push(item);
            }); 
            hideInspectorUI(null); 
        } catch(err) { 
            alert('Invalid experiment layout file profile!'); 
        } 
        e.target.value = ''; 
    }; 
    reader.readAsText(f);
});

function remObj() { if (selectedObject) { const idx = sceneElements.indexOf(selectedObject); if (idx > -1) sceneElements.splice(idx, 1); hideInspectorUI(null); } }
function hideInspectorUI(t) {
    selectedObject = t; const p = document.getElementById('inspector-group'); if (!p) return; if (!t) { p.style.display = 'none'; return; } p.style.display = 'flex';
    const isL = t.type === 'light';
    document.getElementById('card-light-aperture').style.display = isL ? 'block' : 'none';
    document.getElementById('card-light-intensity').style.display = isL ? 'block' : 'none';
    if (isL) { document.getElementById('input-node-aperture').value = t.ap; document.getElementById('input-node-fluxscale').value = t.fluxScale || 100; }
}

let cameraPan = { x: 0, y: 0 }, cameraZoom = 1.0, isCameraPanning = false, panStart = { x: 0, y: 0 };
const mapCanvasMouseCoords = e => { const rect = canvas.getBoundingClientRect(); return { x: (e.clientX - rect.left - cameraPan.x) / cameraZoom, y: (e.clientY - rect.top - cameraPan.y) / cameraZoom }; };

canvas.addEventListener('contextmenu', e => e.preventDefault());

canvas.addEventListener('dblclick', e => {
    const mouse = mapCanvasMouseCoords(e);
    for (let obj of sceneElements) {
        if (obj.type !== 'light') {
            if (calcDistance(mouse.x, mouse.y, obj.x1, obj.y1) < 15 || calcDistance(mouse.x, mouse.y, obj.x2, obj.y2) < 15) {
                obj.isCurved = false; obj.cx = (obj.x1 + obj.x2) / 2; obj.cy = (obj.y1 + obj.y2) / 2;
                if (Math.abs(obj.x2 - obj.x1) > Math.abs(obj.y2 - obj.y1)) { obj.y2 = obj.y1; } else { obj.x2 = obj.x1; }
                return;
            }
        }
    }
});

canvas.addEventListener('mousedown', e => {
    if (e.button === 2) { isCameraPanning = true; panStart = { x: e.clientX - cameraPan.x, y: e.clientY - cameraPan.y }; return; }
    currentMousePosition = mapCanvasMouseCoords(e);
    
    if (activeTool === 'select') {
        for (let obj of sceneElements) {
            if (obj.type === 'light') {
                if (calcDistance(currentMousePosition.x, currentMousePosition.y, obj.x, obj.y) < 15) { hideInspectorUI(obj); selectedHandle = 'center'; return; }
                if (calcDistance(currentMousePosition.x, currentMousePosition.y, obj.x + Math.cos(obj.ang)*30, obj.y + Math.sin(obj.ang)*30) < 12) { hideInspectorUI(obj); selectedHandle = 'angle'; return; }
            } else {
                if (calcDistance(currentMousePosition.x, currentMousePosition.y, obj.x1, obj.y1) < 12) { hideInspectorUI(obj); selectedHandle = 'p1'; return; }
                if (calcDistance(currentMousePosition.x, currentMousePosition.y, obj.x2, obj.y2) < 12) { hideInspectorUI(obj); selectedHandle = 'p2'; return; }
                
                let handleX = obj.cx;
                let handleY = obj.cy;
                if (obj.isCurved) {
                    handleX = 0.25 * obj.x1 + 0.5 * obj.cx + 0.25 * obj.x2;
                    handleY = 0.25 * obj.y1 + 0.5 * obj.cy + 0.25 * obj.y2;
                }
                if (calcDistance(currentMousePosition.x, currentMousePosition.y, handleX, handleY) < 14) { hideInspectorUI(obj); selectedHandle = 'curve'; return; }
                
                let mid = getSegmentCenter(obj);
                if (calcDistance(currentMousePosition.x, currentMousePosition.y, mid.x, mid.y) < 15) { hideInspectorUI(obj); selectedHandle = 'mid'; lineDrawStart = { ...currentMousePosition }; return; }
            }
        }
        hideInspectorUI(null);
    } else {
        isDrawingState = true; lineDrawStart = { ...currentMousePosition };
        const subType = document.getElementById('select-tool-variant')?.value || variantDefinitions[activeTool].value;
        if (activeTool === 'light') {
            sceneElements.push({ type: 'light', subType: subType, x: currentMousePosition.x, y: currentMousePosition.y, ang: 0, ap: subType === 'coherent-laser' ? 1 : 360, fluxScale: 100 });
            isDrawingState = false; toolButtons['select'].click();
        } else {
            sceneElements.push({ type: activeTool, subType: subType, x1: lineDrawStart.x, y1: lineDrawStart.y, x2: currentMousePosition.x, y2: currentMousePosition.y, isCurved: false, cx: (lineDrawStart.x + currentMousePosition.x)/2, cy: (lineDrawStart.y + currentMousePosition.y)/2 });
            selectedObject = sceneElements[sceneElements.length - 1]; selectedHandle = 'p2';
        }
    }
});
// ============================================================================
// APP.JS - PART 3: MOTION LISTENERS, BEZIER MATH & PIPELINE RENDER ENGINE
// ============================================================================

canvas.addEventListener('mousemove', e => {
    if (isCameraPanning) { cameraPan.x = e.clientX - panStart.x; cameraPan.y = e.clientY - panStart.y; return; }
    currentMousePosition = mapCanvasMouseCoords(e);
    if (!selectedObject && !isDrawingState) return;

    if (isDrawingState && selectedObject && activeTool !== 'select') {
        selectedObject.x2 = currentMousePosition.x; selectedObject.y2 = currentMousePosition.y;
        selectedObject.cx = (selectedObject.x1 + selectedObject.x2) / 2; selectedObject.cy = (selectedObject.y1 + selectedObject.y2) / 2;
    } else if (selectedObject) {
        if (selectedObject.type === 'light') {
            if (selectedHandle === 'center') { selectedObject.x = currentMousePosition.x; selectedObject.y = currentMousePosition.y; }
            else if (selectedHandle === 'angle') { selectedObject.ang = Math.atan2(currentMousePosition.y - selectedObject.y, currentMousePosition.x - selectedObject.x); }
        } else {
            if (selectedHandle === 'p1') { 
                selectedObject.x1 = currentMousePosition.x; selectedObject.y1 = currentMousePosition.y; 
                if (!selectedObject.isCurved) { selectedObject.cx = (selectedObject.x1 + selectedObject.x2) / 2; selectedObject.cy = (selectedObject.y1 + selectedObject.y2) / 2; }
            }
            else if (selectedHandle === 'p2') { 
                selectedObject.x2 = currentMousePosition.x; selectedObject.y2 = currentMousePosition.y; 
                if (!selectedObject.isCurved) { selectedObject.cx = (selectedObject.x1 + selectedObject.x2) / 2; selectedObject.cy = (selectedObject.y1 + selectedObject.y2) / 2; }
            }
            else if (selectedHandle === 'curve') { 
                selectedObject.isCurved = true; 
                selectedObject.cx = 2 * currentMousePosition.x - 0.5 * selectedObject.x1 - 0.5 * selectedObject.x2; 
                selectedObject.cy = 2 * currentMousePosition.y - 0.5 * selectedObject.y1 - 0.5 * selectedObject.y2;
            }
            else if (selectedHandle === 'mid') {
                let dx = currentMousePosition.x - lineDrawStart.x, dy = currentMousePosition.y - lineDrawStart.y;
                selectedObject.x1 += dx; selectedObject.y1 += dy; selectedObject.x2 += dx; selectedObject.y2 += dy;
                selectedObject.cx += dx; selectedObject.cy += dy; lineDrawStart = { ...currentMousePosition };
            }
        }
    }
});

canvas.addEventListener('mouseup', () => { isCameraPanning = false; isDrawingState = false; if(selectedHandle && selectedHandle !== 'mid' && activeTool !== 'select') toolButtons['select'].click(); selectedHandle = null; });
canvas.addEventListener('wheel', e => { e.preventDefault(); cameraZoom = Math.min(Math.max(cameraZoom * (e.deltaY < 0 ? 1.1 : 0.9), 0.2), 4.0); });

const graphCanvas = document.getElementById('graphCanvas'), graphCtx = graphCanvas?.getContext('2d');

function updateSystemLoop() {
    ctx.fillStyle = '#030306'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.save(); ctx.translate(cameraPan.x, cameraPan.y); ctx.scale(cameraZoom, cameraZoom);

    const tracePaths = executeRayTracePipeline(sceneElements, engineConfig, sensorFluxCache);

    tracePaths.forEach(path => {
        if (path.length < 2) return;
        for (let i = 0; i < path.length - 1; i++) {
            ctx.beginPath(); ctx.moveTo(path[i].x, path[i].y); ctx.lineTo(path[i+1].x, path[i+1].y);
            ctx.strokeStyle = path[i].colorTemplate + Math.min(path[i].fluxDensity, 1.0) + ')';
            ctx.lineWidth = 1.8; ctx.stroke();
        }
    });

    sceneElements.forEach(obj => {
        const active = (obj === selectedObject);
        
        if (obj.type === 'light') {
            ctx.beginPath(); ctx.arc(obj.x, obj.y, 12, 0, Math.PI * 2);
            ctx.fillStyle = '#ffffff'; ctx.fill();
            ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2; ctx.stroke();
            
            ctx.beginPath(); ctx.moveTo(obj.x, obj.y); ctx.lineTo(obj.x + Math.cos(obj.ang) * 25, obj.y + Math.sin(obj.ang) * 25);
            ctx.strokeStyle = '#00f0ff'; ctx.lineWidth = 2; ctx.stroke();
        } else {
            const drawPath = () => {
                ctx.beginPath(); ctx.moveTo(obj.x1, obj.y1);
                if (obj.isCurved) { ctx.quadraticCurveTo(obj.cx, obj.cy, obj.x2, obj.y2); } else { ctx.lineTo(obj.x2, obj.y2); }
            };

            if (obj.type === 'wall') {
                ctx.lineWidth = obj.subType === 'trans-glass' ? 4 : 10;
                ctx.strokeStyle = obj.subType === 'trans-glass' ? 'rgba(186,230,253,0.3)' : '#374151';
                drawPath(); ctx.stroke();
                if (obj.subType !== 'trans-glass') {
                    ctx.lineWidth = 2; ctx.strokeStyle = '#4b5563'; ctx.stroke();
                }
            } else if (obj.type === 'mirror') {
                ctx.lineWidth = 7; ctx.strokeStyle = '#64748b'; drawPath(); ctx.stroke();
                ctx.lineWidth = 3; ctx.strokeStyle = '#e2e8f0'; drawPath(); ctx.stroke();
            } else if (obj.type === 'prism') {
                ctx.lineWidth = 12; ctx.strokeStyle = 'rgba(147,197,253,0.25)'; drawPath(); ctx.stroke();
                ctx.lineWidth = 2; ctx.strokeStyle = '#93c5fd'; drawPath(); ctx.stroke();
            } else if (obj.type === 'polarizer') {
                ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(51,65,85,0.6)'; drawPath(); ctx.stroke();
                ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(226,232,240,0.35)'; drawPath(); ctx.stroke();
            } else if (obj.type === 'sensor') {
                ctx.lineWidth = obj.subType === 'lux-plate' ? 4 : 6;
                ctx.strokeStyle = obj.subType === 'lux-plate' ? 'rgba(52,211,153,0.3)' : '#065f46';
                drawPath(); ctx.stroke();
            }

            let arcCenterX = obj.cx;
            let arcCenterY = obj.cy;
            if (obj.isCurved) {
                arcCenterX = 0.25 * obj.x1 + 0.5 * obj.cx + 0.25 * obj.x2;
                arcCenterY = 0.25 * obj.y1 + 0.5 * obj.cy + 0.25 * obj.y2;
            }

            if (obj.type === 'sensor') {
                let luxVal = Math.round(sensorFluxCache.get(obj) || 0);
                let labelYOffset = arcCenterY - 24;
                ctx.fillStyle = '#0f172a'; ctx.fillRect(arcCenterX - 18, labelYOffset - 8, 36, 16);
                ctx.strokeStyle = '#10b981'; ctx.lineWidth = 1; ctx.strokeRect(arcCenterX - 18, labelYOffset - 8, 36, 16);
                ctx.fillStyle = '#10b981'; ctx.font = 'bold 10px monospace'; ctx.fillText(luxVal + 'lx', arcCenterX - 14, labelYOffset + 3);
            }

            if (activeTool === 'select') {
                ctx.fillStyle = '#ffffff';
                ctx.beginPath(); ctx.arc(obj.x1, obj.y1, 5, 0, Math.PI * 2); ctx.fill();
                ctx.beginPath(); ctx.arc(obj.x2, obj.y2, 5, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#00f0ff'; ctx.beginPath(); ctx.arc(arcCenterX, arcCenterY, 6, 0, Math.PI * 2); ctx.fill();
            }
        }
    });

    ctx.restore();

    if (isGraphPanelVisible && graphCtx) {
        let totalFlux = 0; sensorFluxCache.forEach(v => totalFlux += v);
        luxHistoryBuffer.push(totalFlux); if (luxHistoryBuffer.length > 56) luxHistoryBuffer.shift();
        graphCtx.fillStyle = '#07070a'; graphCtx.fillRect(0, 0, graphCanvas.width, graphCanvas.height);
        graphCtx.strokeStyle = '#00f0ff'; graphCtx.lineWidth = 2; graphCtx.beginPath();
        luxHistoryBuffer.forEach((val, i) => { 
            let x = (i / 55) * graphCanvas.width; 
            let y = graphCanvas.height - Math.min((val / 200) * graphCanvas.height, graphCanvas.height - 5); 
            if (i === 0) graphCtx.moveTo(x, y); else graphCtx.lineTo(x, y); 
        });
        graphCtx.stroke();
    }
    requestAnimationFrame(updateSystemLoop);
}
requestAnimationFrame(updateSystemLoop);
