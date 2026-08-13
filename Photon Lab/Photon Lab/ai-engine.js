// ============================================================================
// AI-ENGINE.JS: HYBRID SMART AI ANALYSIS (Local + Gemini)
// ============================================================================

const AIEngine = {
    mode: 'quick', // 'quick' = local, 'pro' = gemini
    geminiApiKey: localStorage.getItem('gemini_api_key') || '',
    isOnline: navigator.onLine,

    // LOCAL QUICK MODE: Physics-based analysis (no internet)
    async analyzeQuick(query, sceneElements, engineConfig, sensorFluxCache) {
        const queryLower = query.toLowerCase();
        
        // Scene Statistics
        const stats = {
            totalElements: sceneElements.length,
            lightSources: sceneElements.filter(e => e.type === 'light').length,
            mirrors: sceneElements.filter(e => e.type === 'mirror').length,
            prisms: sceneElements.filter(e => e.type === 'prism').length,
            sensors: sceneElements.filter(e => e.type === 'sensor').length,
            walls: sceneElements.filter(e => e.type === 'wall').length,
            polarizers: sceneElements.filter(e => e.type === 'polarizer').length,
            rayCount: engineConfig.rayCount,
            maxBounces: engineConfig.maxBounces
        };

        // Physics Analysis
        if (queryLower.includes('brightness') || queryLower.includes('intensity') || queryLower.includes('sensor')) {
            const totalSensorFlux = Array.from(sensorFluxCache.values()).reduce((a, b) => a + b, 0);
            const sensorCount = stats.sensors;
            const avgIntensity = sensorCount > 0 ? (totalSensorFlux / sensorCount).toFixed(2) : 0;
            const brightness = totalSensorFlux > 100 ? '🔆 VERY BRIGHT' : totalSensorFlux > 30 ? '💡 BRIGHT' : totalSensorFlux > 10 ? '🌑 DIM' : '⚫ VERY DIM';
            return `📊 **Sensor Analysis**\n\n` +
                `• Brightness level: ${brightness}\n` +
                `• Active sensors: ${sensorCount}\n` +
                `• Total flux captured: ${totalSensorFlux.toFixed(2)} LUX\n` +
                `• Average per sensor: ${avgIntensity} LUX\n` +
                `• Ray count: ${stats.rayCount}\n\n` +
                `${totalSensorFlux < 10 ? '⚠️ **Low reading!** Try: more rays, closer objects, or stronger bulbs' : '✅ Good sensor readings! Experiment with different object angles.'}`;
        }

        if (queryLower.includes('refraction') || queryLower.includes('prism') || queryLower.includes('bend')) {
            const glassDispersion = 'Wavelength-dependent bending (red ~1°, violet ~2°)';
            const hasLaser = sceneElements.some(e => e.type === 'light' && e.subType === 'coherent-laser');
            return `🔬 **Refraction & Prism Analysis**\n\n` +
                `• Prisms in scene: ${stats.prisms}\n` +
                `• Refractive indices: Glass (1.65), Lens (1.46)\n` +
                `• Dispersion: ${glassDispersion}\n` +
                `• Max bounces: ${stats.maxBounces}\n` +
                `${hasLaser ? '• Laser detected: Won\'t show spectrum (monochromatic)' : '• Bulb detected: Full rainbow dispersion visible!'}\n\n` +
                `📝 **Tips:** Increase ray count to see colors better. Adjust prism angle for different spreads.`;
        }

        if (queryLower.includes('mirror') || queryLower.includes('reflect')) {
            const mirrorCount = stats.mirrors;
            const bounceQuality = stats.maxBounces >= 15 ? '📈 EXCELLENT (can see deep bounces)' : stats.maxBounces >= 8 ? '👍 GOOD' : '⚠️ LIMITED';
            return `🪞 **Reflection Analysis**\n\n` +
                `• Mirrors in scene: ${mirrorCount}\n` +
                `• Reflection coefficient: 98% per bounce\n` +
                `• Max bounces: ${stats.maxBounces} (${bounceQuality})\n` +
                `• Ray loss per bounce: ~2%\n\n` +
                `✨ **Optimization tips:**\n` +
                `- Use parallel mirrors to trap light\n` +
                `- Increase bounces for complex paths\n` +
                `- Each bounce reduces intensity by 2%`;
        }

        if (queryLower.includes('laser') || queryLower.includes('coherent')) {
            const laserCount = sceneElements.filter(e => e.type === 'light' && e.subType === 'coherent-laser').length;
            return `⚡ **Laser Emitter Analysis**\n\n` +
                `• Active lasers: ${laserCount}\n` +
                `• Wavelength: 632nm (red laser line)\n` +
                `• Coherence: Perfect (pure red, no spectrum)\n` +
                `• Power: Adjustable via sliders\n\n` +
                `🎯 **Use cases:**\n` +
                `- Precision alignment experiments\n` +
                `- Single-wavelength studies\n` +
                `- No color spreading like bulbs`;
        }

        if (queryLower.includes('performance') || queryLower.includes('optimize') || queryLower.includes('slow')) {
            const complexity = stats.totalElements * stats.rayCount * stats.maxBounces;
            const performanceRating = complexity < 50000 ? '🚀 FAST' : complexity < 200000 ? '⚡ GOOD' : '🐢 SLOW';
            return `⚙️ **Performance Analysis**\n\n` +
                `• Current ray count: ${stats.rayCount}\n` +
                `• Current bounces: ${stats.maxBounces}\n` +
                `• Scene complexity: ${stats.totalElements} objects\n` +
                `• Performance rating: ${performanceRating}\n\n` +
                `💨 **To improve speed:**\n` +
                `1. Reduce ray count to 800-1200\n` +
                `2. Reduce max bounces to 8-10\n` +
                `3. Remove unnecessary objects\n\n` +
                `📊 **For better accuracy:**\n` +
                `Increase both settings gradually.`;
        }

        if (queryLower.includes('wall') || queryLower.includes('absorb') || queryLower.includes('glass') || queryLower.includes('barrier')) {
            const opaqueWalls = sceneElements.filter(e => e.type === 'wall' && e.subType === 'absorb-wall').length;
            const transGlass = sceneElements.filter(e => e.type === 'wall' && e.subType === 'trans-glass').length;
            return `🧱 **Wall & Barrier Analysis**\n\n` +
                `• Opaque walls: ${opaqueWalls} (100% absorption)\n` +
                `• Transmission glass: ${transGlass} (45% transmission)\n\n` +
                `🛡️ **Barrier properties:**\n` +
                `- Solid walls: Block ALL light\n` +
                `- Glass: Partial transmission + dimming\n` +
                `- Use for light path control`;
        }

        if (queryLower.includes('polarizer') || queryLower.includes('polarization') || queryLower.includes('filter')) {
            const polCount = stats.polarizers;
            return `🏁 **Polarization Analysis**\n\n` +
                `• Polarizers active: ${polCount}\n` +
                `• Filter type: Linear vertical slit grating\n` +
                `• Law: Malus' Law (I = I₀ × cos²θ)\n` +
                `• Max transmission: 100% (0° angle)\n` +
                `• Min transmission: 0% (90° angle)\n\n` +
                `📐 **Angle effects:**\n` +
                `- 0°: Full intensity\n` +
                `- 45°: 50% intensity (cos²45° = 0.5)\n` +
                `- 90°: Blocked (cos²90° = 0)`;
        }

        if (queryLower.includes('help') || queryLower.includes('command') || queryLower.includes('question')) {
            return `❓ **Quick Help**\n\n` +
                `Ask about:\n` +
                `• brightness, intensity, sensor readings\n` +
                `• refraction, prism, light bending\n` +
                `• mirrors, reflections\n` +
                `• lasers, coherent light\n` +
                `• performance, optimization, speed\n` +
                `• walls, barriers, absorption\n` +
                `• polarizers, polarization, filters\n\n` +
                `💡 Press **?** key for keyboard shortcuts!`;
        }

        // Default response with scene summary
        const totalFlux = Array.from(sensorFluxCache.values()).reduce((a, b) => a + b, 0);
        return `🔬 **Scene Overview**\n\n` +
            `📦 Objects: ${stats.totalElements} total\n` +
            `💡 Light sources: ${stats.lightSources}\n` +
            `📡 Sensors detecting: ${totalFlux.toFixed(1)} LUX\n` +
            `🔄 Ray configuration: ${stats.rayCount} rays × ${stats.maxBounces} bounces\n\n` +
            `**Ask about:** brightness, refraction, mirrors, lasers, performance, walls, polarizers, or type **help**`;
    },

    // GEMINI PRO MODE: Full AI analysis (requires internet + API key)
    async analyzePro(query, sceneElements) {
        if (!this.geminiApiKey) {
            return this.showApiKeyPrompt();
        }

        if (!navigator.onLine) {
            return `❌ No internet connection. Falling back to Quick Mode analysis.\n\n${await this.analyzeQuick(query, sceneElements, {rayCount: 0, maxBounces: 0}, new Map())}`;
        }

        try {
            const sceneJson = JSON.stringify({
                query,
                elementCount: sceneElements.length,
                lightSources: sceneElements.filter(e => e.type === 'light').length,
                mirrors: sceneElements.filter(e => e.type === 'mirror').length,
                prisms: sceneElements.filter(e => e.type === 'prism').length,
                sensors: sceneElements.filter(e => e.type === 'sensor').length
            });

            const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=' + this.geminiApiKey, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{
                        parts: [{
                            text: `You are an expert optics physics advisor for a light simulation lab. A user is experimenting with: ${sceneJson}\n\nUser question: ${query}\n\nProvide a concise, practical answer with specific physics principles and simulation advice.`
                        }]
                    }],
                    generationConfig: {
                        maxOutputTokens: 300,
                        temperature: 0.7
                    }
                })
            });

            if (!response.ok) {
                return `⚠️ Gemini API error (${response.status}). Falling back to Quick Mode.\n\n${await this.analyzeQuick(query, sceneElements, {rayCount: 0, maxBounces: 0}, new Map())}`;
            }

            const data = await response.json();
            const aiResponse = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
            return `🧠 **Gemini Pro Analysis**\n\n${aiResponse}`;
        } catch (err) {
            return `⚠️ API call failed (${err.message}). Falling back to Quick Mode.\n\n${await this.analyzeQuick(query, sceneElements, {rayCount: 0, maxBounces: 0}, new Map())}`;
        }
    },

    // UNIFIED INTERFACE
    async analyze(query, sceneElements, engineConfig, sensorFluxCache) {
        if (this.mode === 'pro') {
            return await this.analyzePro(query, sceneElements);
        } else {
            return await this.analyzeQuick(query, sceneElements, engineConfig, sensorFluxCache);
        }
    },

    // API KEY MANAGEMENT
    showApiKeyPrompt() {
        const key = prompt('🔑 Enter your Gemini API key (get free key at https://makersuite.google.com/app/apikey):\n\nLeave blank to use Quick Mode instead.');
        if (key) {
            this.geminiApiKey = key;
            localStorage.setItem('gemini_api_key', key);
            return '✅ API key saved! Your Pro mode is now enabled.';
        }
        return '⚠️ No API key provided. Staying in Quick Mode (local analysis only).';
    },

    clearApiKey() {
        this.geminiApiKey = '';
        localStorage.removeItem('gemini_api_key');
        return '🧹 API key cleared. Back to Quick Mode.';
    }
};

// Monitor online status
window.addEventListener('online', () => { AIEngine.isOnline = true; });
window.addEventListener('offline', () => { AIEngine.isOnline = false; });
