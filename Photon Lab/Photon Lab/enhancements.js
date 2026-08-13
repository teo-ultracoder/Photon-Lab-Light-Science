// ============================================================================
// ENHANCEMENTS.JS - ADVANCED FEATURES FOR PHOTON LAB
// ============================================================================

// UNDO/REDO SYSTEM
const UndoRedoManager = {
    history: [],
    historyIndex: -1,
    maxHistory: 50,

    save() {
        this.history = this.history.slice(0, this.historyIndex + 1);
        this.history.push(JSON.parse(JSON.stringify(sceneElements)));
        if (this.history.length > this.maxHistory) this.history.shift();
        else this.historyIndex++;
    },

    undo() {
        if (this.historyIndex > 0) {
            this.historyIndex--;
            sceneElements.length = 0;
            sceneElements.push(...JSON.parse(JSON.stringify(this.history[this.historyIndex])));
            selectedObject = null;
            hideInspectorUI(null);
            isCanvasDirty = true;
            renderLabScene();
        }
    },

    redo() {
        if (this.historyIndex < this.history.length - 1) {
            this.historyIndex++;
            sceneElements.length = 0;
            sceneElements.push(...JSON.parse(JSON.stringify(this.history[this.historyIndex])));
            selectedObject = null;
            hideInspectorUI(null);
            isCanvasDirty = true;
            renderLabScene();
        }
    }
};

// Keyboard shortcuts for undo/redo
window.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); UndoRedoManager.undo(); }
    if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.shiftKey && e.key === 'z'))) { e.preventDefault(); UndoRedoManager.redo(); }
    if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); document.getElementById('btn-system-save')?.click(); }
    if (e.key === '?') { toggleHelpPanel(); }
});

// HELP & KEYBOARD SHORTCUTS PANEL
function toggleHelpPanel() {
    let panel = document.getElementById('help-panel');
    if (!panel) {
        panel = document.createElement('div');
        panel.id = 'help-panel';
        panel.style.cssText = `
            position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
            background: rgba(15, 23, 42, 0.98); backdrop-filter: blur(20px);
            border: 2px solid #00f0ff; border-radius: 12px; padding: 24px;
            z-index: 1000; max-width: 500px; max-height: 80vh; overflow-y: auto;
            box-shadow: 0 20px 60px rgba(0,0,0,0.9);
            color: #e2e8f0; font-family: monospace; font-size: 13px;
        `;
        panel.innerHTML = `
            <h2 style="color: #00f0ff; margin: 0 0 16px 0; font-size: 18px;">⌨️ PHOTON LAB KEYBOARD SHORTCUTS</h2>
            <div style="line-height: 1.8;">
                <b>🎨 TOOLS:</b><br>
                1 = Select | 2 = Wall | 3 = Mirror | 4 = Prism<br>
                5 = Sensor | 6 = Polarizer | 7 = Light<br><br>
                
                <b>🖱️ EDITING:</b><br>
                Delete/Backspace = Remove selected<br>
                Shift/Middle-Click = Pan camera<br>
                Scroll = Adjust ray count slider<br><br>
                
                <b>💾 FILE:</b><br>
                Ctrl+S = Save to JSON<br>
                Ctrl+Z = Undo | Ctrl+Y = Redo<br><br>
                
                <b>❓ HELP:</b><br>
                ? = Show this panel<br><br>
                
                <b>💡 TIPS:</b><br>
                • Drag objects to move | Pull handles to resize<br>
                • Purple dot = curve control point<br>
                • Click empty space to deselect<br>
                • More rays = better quality but slower
            </div>
            <button onclick="document.getElementById('help-panel').remove()" 
                style="width: 100%; margin-top: 16px; padding: 8px; background: #00f0ff; color: #000; border: none; 
                border-radius: 4px; cursor: pointer; font-weight: bold;">Close (Esc)</button>
        `;
        document.body.appendChild(panel);
        
        // Close with Escape
        const closeHandler = (e) => {
            if (e.key === 'Escape' && document.getElementById('help-panel')) {
                document.getElementById('help-panel').remove();
                window.removeEventListener('keydown', closeHandler);
            }
        };
        window.addEventListener('keydown', closeHandler);
    } else {
        panel.remove();
    }
}

// GRID SNAP HELPER
const GridSnap = {
    enabled: false,
    gridSize: 20,

    snap(pos) {
        if (!this.enabled) return pos;
        return {
            x: Math.round(pos.x / this.gridSize) * this.gridSize,
            y: Math.round(pos.y / this.gridSize) * this.gridSize
        };
    },

    toggle() {
        this.enabled = !this.enabled;
        const msg = this.enabled ? '📐 Grid snap: ON' : '📐 Grid snap: OFF';
        console.log(msg);
        return msg;
    }
};

// Grid toggle with G key
window.addEventListener('keydown', e => {
    if (e.key === 'g' && !document.activeElement.id.includes('input')) {
        e.preventDefault();
        GridSnap.toggle();
    }
});

// ADVANCED SCENE ANALYSIS
function analyzeSceneComplexity() {
    const stats = {
        totalElements: sceneElements.length,
        lightPaths: 0,
        estimatedRayCount: engineConfig.rayCount,
        totalSensorReading: 0,
        avgObjectDistance: 0,
        sceneArea: { minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity }
    };

    let totalDist = 0;
    let pairCount = 0;

    sceneElements.forEach(el => {
        if (el.type === 'light') stats.lightPaths++;
        
        // Track scene bounds
        stats.sceneArea.minX = Math.min(stats.sceneArea.minX, el.x1 || el.x);
        stats.sceneArea.maxX = Math.max(stats.sceneArea.maxX, el.x2 || el.x);
        stats.sceneArea.minY = Math.min(stats.sceneArea.minY, el.y1 || el.y);
        stats.sceneArea.maxY = Math.max(stats.sceneArea.maxY, el.y2 || el.y);

        // Calculate average distance between objects
        sceneElements.forEach(el2 => {
            if (el !== el2) {
                const dx = (el.x1 || el.x) - (el2.x1 || el2.x);
                const dy = (el.y1 || el.y) - (el2.y1 || el2.y);
                totalDist += Math.hypot(dx, dy);
                pairCount++;
            }
        });

        // Sum sensor readings
        if (el.type === 'sensor') {
            stats.totalSensorReading += sensorFluxCache.get(el) || 0;
        }
    });

    stats.avgObjectDistance = pairCount > 0 ? Math.floor(totalDist / pairCount) : 0;
    stats.sceneArea.width = stats.sceneArea.maxX - stats.sceneArea.minX;
    stats.sceneArea.height = stats.sceneArea.maxY - stats.sceneArea.minY;

    return stats;
}

// PERFORMANCE MONITORING
const PerfMonitor = {
    startTime: 0,
    frameCount: 0,
    fps: 0,
    lastCheck: Date.now(),

    tick() {
        this.frameCount++;
        const now = Date.now();
        if (now - this.lastCheck >= 1000) {
            this.fps = this.frameCount;
            this.frameCount = 0;
            this.lastCheck = now;
        }
    },

    getStats() {
        return {
            fps: this.fps,
            elementCount: sceneElements.length,
            rayCount: engineConfig.rayCount,
            bounces: engineConfig.maxBounces
        };
    }
};

// BATCH OPERATIONS
function selectAll() {
    if (sceneElements.length > 0) {
        selectedObject = sceneElements[sceneElements.length - 1];
        hideInspectorUI(selectedObject);
        isCanvasDirty = true;
        renderLabScene();
    }
}

function deleteAll() {
    if (sceneElements.length > 0 && confirm('Delete all objects? (Ctrl+Z to undo)')) {
        UndoRedoManager.save();
        sceneElements.length = 0;
        selectedObject = null;
        hideInspectorUI(null);
        isCanvasDirty = true;
        renderLabScene();
    }
}

// SCENE TEMPLATES (quick presets)
const SceneTemplates = {
    'Double Slit': function() {
        UndoRedoManager.save();
        sceneElements.length = 0;
        sceneElements.push({ type: 'light', subType: 'bulb-360', x: 100, y: 300, ang: 0, ap: 30, fluxScale: 100 });
        sceneElements.push({ type: 'wall', subType: 'absorb-wall', x1: 400, y1: 200, x2: 400, y2: 250, cx: 400, cy: 225, isCurved: false });
        sceneElements.push({ type: 'wall', subType: 'absorb-wall', x1: 400, y1: 350, x2: 400, y2: 400, cx: 400, cy: 375, isCurved: false });
        sceneElements.push({ type: 'sensor', subType: 'photodiode', x1: 700, y1: 250, x2: 700, y2: 350, cx: 700, cy: 300, isCurved: false });
        isCanvasDirty = true; renderLabScene();
    },

    'Prism Spectrum': function() {
        UndoRedoManager.save();
        sceneElements.length = 0;
        sceneElements.push({ type: 'light', subType: 'bulb-360', x: 100, y: 300, ang: 0, ap: 20, fluxScale: 150 });
        sceneElements.push({ type: 'prism', subType: 'standard-glass', x1: 350, y1: 250, x2: 450, y2: 350, cx: 400, cy: 270, isCurved: true });
        sceneElements.push({ type: 'sensor', subType: 'photodiode', x1: 550, y1: 200, x2: 550, y2: 400, cx: 550, cy: 300, isCurved: false });
        isCanvasDirty = true; renderLabScene();
    },

    'Mirror Reflection': function() {
        UndoRedoManager.save();
        sceneElements.length = 0;
        sceneElements.push({ type: 'light', subType: 'coherent-laser', x: 100, y: 250, ang: 0, ap: 5, fluxScale: 100 });
        sceneElements.push({ type: 'mirror', subType: 'polished-spec', x1: 300, y1: 150, x2: 300, y2: 350, cx: 300, cy: 250, isCurved: false });
        sceneElements.push({ type: 'mirror', subType: 'polished-spec', x1: 500, y1: 250, x2: 600, y2: 150, cx: 550, cy: 200, isCurved: false });
        sceneElements.push({ type: 'sensor', subType: 'photodiode', x1: 650, y1: 100, x2: 650, y2: 200, cx: 650, cy: 150, isCurved: false });
        isCanvasDirty = true; renderLabScene();
    }
};

function loadTemplate(name) {
    if (SceneTemplates[name]) {
        SceneTemplates[name]();
        return `✅ Loaded template: ${name}`;
    }
    return `❌ Template not found`;
}

// Initialize undo history
window.addEventListener('load', () => {
    UndoRedoManager.save();
});

// ============================================================================
// AI POPUP SYSTEM - Context-aware tips based on current experiment
// ============================================================================
const AIPopupManager = {
    isRunning: false,
    popupTimeout: null,
    
    analyzeScene() {
        // Count object types in the scene
        const counts = {
            lights: sceneElements.filter(e => e.type === 'light').length,
            mirrors: sceneElements.filter(e => e.type === 'mirror').length,
            prisms: sceneElements.filter(e => e.type === 'prism').length,
            sensors: sceneElements.filter(e => e.type === 'sensor').length,
            walls: sceneElements.filter(e => e.type === 'wall').length,
            polarizers: sceneElements.filter(e => e.type === 'polarizer').length
        };
        return counts;
    },
    
    generateContextualTip() {
        const scene = this.analyzeScene();
        const isEmpty = Object.values(scene).every(v => v === 0);
        
        // EMPTY SCENE
        if (isEmpty) {
            return {
                title: "🚀 Get Started!",
                text: "Your canvas is empty! Try adding a 💡 light source and 📡 sensor to begin. Press tool buttons 1-7 to select objects."
            };
        }
        
        // CONTEXT-SPECIFIC TIPS
        const tips = [];
        
        if (scene.lights === 0) {
            tips.push({
                title: "💡 Missing Light Source",
                text: "Add a light source (tool 7) to illuminate your scene! Choose between isotropic bulbs or focused lasers."
            });
        }
        
        if (scene.sensors === 0) {
            tips.push({
                title: "📡 Add a Sensor",
                text: "Place a sensor (tool 5) to detect light. Sensors measure total flux and show intensity distribution!"
            });
        }
        
        if (scene.mirrors > 0 && scene.sensors > 0) {
            tips.push({
                title: `🪞 ${scene.mirrors} Mirror${scene.mirrors > 1 ? 's' : ''} Detected`,
                text: `Each reflection loses ~2% intensity. With ${scene.mirrors} mirror(s), trace how light bounces and weakens with each bounce!`
            });
        }
        
        if (scene.prisms > 0) {
            tips.push({
                title: `💎 Prism Experiment Setup`,
                text: "Your prism will split white light into a spectrum via chromatic dispersion. Different wavelengths bend at different angles!"
            });
        }
        
        if (scene.polarizers > 0) {
            tips.push({
                title: `🏁 Polarizer Active`,
                text: `Malus' Law: intensity = I₀ × cos²θ. Rotate your polarizer to see intensity drop quadratically with angle!`
            });
        }
        
        if (scene.walls > 0) {
            tips.push({
                title: `🧱 Wall Configuration`,
                text: "Opaque walls block 100% of light. Smoked glass (transparent wall) lets ~45% through. Use walls to channel light paths!"
            });
        }
        
        if (scene.lights > 0 && scene.mirrors > 2) {
            tips.push({
                title: "🔀 Complex Reflection Path",
                text: "With multiple mirrors, trace how rays bounce between them. Watch for interference patterns if light paths overlap!"
            });
        }
        
        if (scene.sensors > 1) {
            tips.push({
                title: `📡 Multi-Sensor Array (${scene.sensors} sensors)`,
                text: "Multiple sensors let you measure spatial intensity distribution. Position them to map the light pattern!"
            });
        }
        
        if (scene.lights > 0) {
            const totalObjects = Object.values(scene).reduce((a, b) => a + b, 0);
            tips.push({
                title: "⚙️ Performance Tip",
                text: `With ${totalObjects} objects, you can increase ray count for accuracy or reduce it for speed. Check the FPS in top-left!`
            });
        }
        
        // Return a random contextual tip, or fallback
        if (tips.length > 0) {
            return tips[Math.floor(Math.random() * tips.length)];
        }
        
        return {
            title: "🧪 Experiment Active",
            text: "Nice setup! Adjust ray count and bounce limit sliders to fine-tune accuracy vs. performance."
        };
    },
    
    start() {
        if (this.isRunning) return;
        this.isRunning = true;
        this.scheduleNextPopup();
    },
    
    stop() {
        if (this.popupTimeout !== null) clearTimeout(this.popupTimeout);
        this.isRunning = false;
        const popup = document.getElementById('ai-popup-modal');
        if (popup) popup.remove();
    },
    
    scheduleNextPopup() {
        if (!this.isRunning) return;
        // Random interval between 2-4 minutes
        const delay = 120000 + Math.random() * 120000;
        this.popupTimeout = setTimeout(() => {
            this.showContextualTip();
            this.scheduleNextPopup();
        }, delay);
    },
    
    showContextualTip() {
        const tip = this.generateContextualTip();
        const popup = document.createElement('div');
        popup.id = 'ai-popup-modal';
        popup.style.cssText = `
            position: fixed; bottom: 20px; right: 20px; width: 320px;
            background: linear-gradient(135deg, rgba(0, 240, 255, 0.15), rgba(100, 200, 255, 0.1));
            backdrop-filter: blur(10px); border: 2px solid #00f0ff;
            border-radius: 12px; padding: 16px; z-index: 999;
            box-shadow: 0 10px 40px rgba(0, 240, 255, 0.2);
            font-family: monospace; color: #e2e8f0; animation: slideIn 0.3s ease-out;
        `;
        popup.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: start; gap: 12px;">
                <div style="flex: 1;">
                    <div style="font-weight: 600; color: #00f0ff; font-size: 14px; margin-bottom: 6px;">${tip.title}</div>
                    <div style="font-size: 12px; line-height: 1.5;">${tip.text}</div>
                </div>
                <button onclick="this.closest('#ai-popup-modal').remove()" style="
                    background: none; border: none; color: #00f0ff; font-size: 16px;
                    cursor: pointer; padding: 0; width: 20px; height: 20px;
                ">✕</button>
            </div>
        `;
        
        // Add animation keyframes if not already present
        if (!document.getElementById('ai-popup-styles')) {
            const style = document.createElement('style');
            style.id = 'ai-popup-styles';
            style.textContent = `
                @keyframes slideIn {
                    from { transform: translateX(400px); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
            `;
            document.head.appendChild(style);
        }
        
        document.body.appendChild(popup);
        
        // Auto-dismiss after 8 seconds
        setTimeout(() => {
            if (popup.parentNode) popup.remove();
        }, 8000);
    }
};
