// ============================================================================
// PHYSICS.JS - PART 1 OF 3: VECTOR INTERSECTIONS & BEZIER MATHCORE
// ============================================================================
const calcDistance = (x1, y1, x2, y2) => Math.hypot(x2 - x1, y2 - y1);
const getSegmentCenter = el => ({ x: (el.x1 + el.x2) / 2, y: (el.y1 + el.y2) / 2 });

function calculateRayIntersection(rayOrigin, rayDirection, lineStart, lineEnd) {
    const r_dx = rayDirection.x, r_dy = rayDirection.y;
    const s_dx = lineEnd.x - lineStart.x, s_dy = lineEnd.y - lineStart.y;
    const crossDet = r_dx * s_dy - r_dy * s_dx;
    if (Math.abs(crossDet) < 1e-12) return null;
    const t = ((lineStart.x - rayOrigin.x) * s_dy - (lineStart.y - rayOrigin.y) * s_dx) / crossDet;
    const u = ((lineStart.x - rayOrigin.x) * r_dy - (lineStart.y - rayOrigin.y) * r_dx) / crossDet;
    if (t > 1e-2 && u >= 0 && u <= 1) return { x: rayOrigin.x + r_dx * t, y: rayOrigin.y + r_dy * t, distance: t };
    return null;
}

function calculateBezierIntersection(rayOrigin, rayDirection, p0, cp, p2) {
    let minT = Infinity, intersectPoint = null;
    const steps = 40;
    for (let i = 0; i < steps; i++) {
        let t1 = i / steps, t2 = (i + 1) / steps;
        let mt1 = 1 - t1, mt2 = 1 - t2;
        let xa = mt1 * mt1 * p0.x + 2 * mt1 * t1 * cp.x + t1 * t1 * p2.x;
        let ya = mt1 * mt1 * p0.y + 2 * mt1 * t1 * cp.y + t1 * t1 * p2.y;
        let xb = mt2 * mt2 * p0.x + 2 * mt2 * t2 * cp.x + t2 * t2 * p2.x;
        let yb = mt2 * mt2 * p0.y + 2 * mt2 * t2 * cp.y + t2 * t2 * p2.y;
        let res = calculateRayIntersection(rayOrigin, rayDirection, {x: xa, y: ya}, {x: xb, y: yb});
        if (res && res.distance < minT) {
            minT = res.distance;
            intersectPoint = { x: res.x, y: res.y, distance: res.distance, segmentT: t1 };
        }
    }
    return intersectPoint;
}
// ============================================================================
// PHYSICS.JS - PART 2 OF 3: CHROMATIC SPECTRAL WAVELENGTH TRANSLATION
// ============================================================================
function getWavelengthColor(wl) {
    let r = 0, g = 0, b = 0;
    if (wl >= 380 && wl < 440) { r = -(wl - 440) / (440 - 380); b = 1.0; }
    else if (wl >= 440 && wl < 490) { g = (wl - 440) / (490 - 440); b = 1.0; }
    else if (wl >= 490 && wl < 510) { g = 1.0; b = -(wl - 510) / (510 - 490); }
    else if (wl >= 510 && wl < 580) { r = (wl - 510) / (580 - 510); g = 1.0; }
    else if (wl >= 580 && wl < 645) { r = 1.0; g = -(wl - 645) / (645 - 580); }
    else if (wl >= 645 && wl <= 780) { r = 1.0; }
    let factor = 0.3 + 0.7 * (780 - wl) / (780 - 700);
    if (wl < 420) factor = 0.3 + 0.7 * (wl - 380) / (420 - 380);
    return `rgba(${Math.floor(r * 255)},${Math.floor(g * 255)},${Math.floor(b * 255)},`;
}
// ============================================================================
// PHYSICS.JS - PART 3 OF 3: PIPELINE EXECUTION & SOFT YELLOW SPECTRA
// ============================================================================
function executeRayTracePipeline(sceneElements, engineConfig, sensorFluxCache) {
    const generatedPathSequences = [];
    const activeEmitters = sceneElements.filter(el => el.type === 'light');
    const structuralObstacles = sceneElements.filter(el => el.type !== 'light');
    sensorFluxCache.clear();
    let rayQueue = [];

    let baseRaysPerSource = Math.floor(engineConfig.rayCount / Math.max(1, activeEmitters.length));

    activeEmitters.forEach(lightSource => {
        let currentAperture = lightSource.ap !== undefined ? lightSource.ap : 360;
        let basePowerWeight = lightSource.fluxScale !== undefined ? lightSource.fluxScale / 100 : 1.0;
        let apertureStart = lightSource.ang - (currentAperture * Math.PI / 360);
        let apertureStep = (currentAperture * Math.PI / 180) / Math.max(1, baseRaysPerSource - 1);

        for (let i = 0; i < baseRaysPerSource; i++) {
            let rayTheta = apertureStart + apertureStep * i;
            let sPos = { x: lightSource.x, y: lightSource.y };
            let sDir = { x: Math.cos(rayTheta), y: Math.sin(rayTheta) };

            if (lightSource.subType === 'coherent-laser') {
                rayQueue.push({
                    pos: sPos, dir: sDir, flux: basePowerWeight, wl: 632,
                    stroke: 'rgba(239,68,68,', bounceCount: 0,
                    path: [{ x: sPos.x, y: sPos.y, fluxDensity: basePowerWeight }]
                });
            } else {
                // FIXED SOFT GOLDEN YELLOW DISPERSIVE LIGHT EMISSION ARRAY
                const spectralBands = [565, 570, 575, 580, 585, 590];
                spectralBands.forEach(wl => {
                    rayQueue.push({
                        pos: sPos, dir: sDir, flux: (basePowerWeight / spectralBands.length) * 1.6, wl: wl,
                        stroke: getWavelengthColor(wl), bounceCount: 0,
                        path: [{ x: sPos.x, y: sPos.y, fluxDensity: basePowerWeight / spectralBands.length }]
                    });
                });
            }
        }
    });

    let loopLimit = 0;
    while (rayQueue.length > 0 && loopLimit++ < 16000) {
        let currentRay = rayQueue.shift();
        let cp = currentRay.pos, cd = currentRay.dir, cFlux = currentRay.flux, currentPath = currentRay.path;
        if (currentRay.bounceCount >= engineConfig.maxBounces || cFlux < 0.003) { 
            generatedPathSequences.push({ path: currentPath, stroke: currentRay.stroke }); 
            continue; 
        }

        let nearestIntersection = null, collidedObstacle = null, curveIntersectionData = null;
        structuralObstacles.forEach(obstacle => {
            let contact = null;
            if (obstacle.isCurved && obstacle.cx !== undefined) {
                contact = calculateBezierIntersection(cp, cd, {x: obstacle.x1, y: obstacle.y1}, {x: obstacle.cx, y: obstacle.cy}, {x: obstacle.x2, y: obstacle.y2});
            } else {
                contact = calculateRayIntersection(cp, cd, { x: obstacle.x1, y: obstacle.y1 }, { x: obstacle.x2, y: obstacle.y2 });
            }
            if (contact && (!nearestIntersection || contact.distance < nearestIntersection.distance)) { 
                nearestIntersection = contact; collidedObstacle = obstacle; 
                curveIntersectionData = contact.segmentT;
            }
        });

        if (nearestIntersection) {
            let fadingCoefficient = 1.0 / (1.0 + nearestIntersection.distance * 0.0001);
            let finalFlux = cFlux * Math.max(fadingCoefficient, 0.2);
            currentPath.push({ x: nearestIntersection.x, y: nearestIntersection.y, fluxDensity: finalFlux });

            if (collidedObstacle.type === 'wall') {
                if (collidedObstacle.subType === 'trans-glass') {
                    let nextPos = { x: nearestIntersection.x + cd.x * 2e-1, y: nearestIntersection.y + cd.y * 2e-1 };
                    rayQueue.push({ pos: nextPos, dir: { ...cd }, flux: finalFlux * 0.45, wl: currentRay.wl, stroke: currentRay.stroke, bounceCount: currentRay.bounceCount + 1, path: [{ x: nextPos.x, y: nextPos.y, fluxDensity: finalFlux * 0.45 }] });
                }
                generatedPathSequences.push({ path: currentPath, stroke: currentRay.stroke }); 
                continue;
            }
            if (collidedObstacle.type === 'sensor') {
                sensorFluxCache.set(collidedObstacle, (sensorFluxCache.get(collidedObstacle) || 0) + finalFlux * 15.0);
                generatedPathSequences.push({ path: currentPath, stroke: currentRay.stroke });
                continue;
            }
            if (collidedObstacle.type === 'polarizer') {
                let dx = collidedObstacle.x2 - collidedObstacle.x1, dy = collidedObstacle.y2 - collidedObstacle.y1;
                let polAngle = Math.atan2(dy, dx); let incomingAngle = Math.atan2(cd.y, cd.x);
                let passIntensity = Math.abs(Math.cos(incomingAngle - polAngle));
                if (passIntensity > 0.01) {
                    let nextPos = { x: nearestIntersection.x + cd.x * 2e-1, y: nearestIntersection.y + cd.y * 2e-1 };
                    rayQueue.push({ pos: nextPos, dir: { ...cd }, flux: finalFlux * passIntensity, wl: currentRay.wl, stroke: currentRay.stroke, bounceCount: currentRay.bounceCount + 1, path: [{ x: nextPos.x, y: nextPos.y, fluxDensity: finalFlux * passIntensity }] });
                } else { generatedPathSequences.push({ path: currentPath, stroke: currentRay.stroke }); }
                continue;
            }

            let normalX = 0, normalY = 0;
            if (collidedObstacle.isCurved && curveIntersectionData !== null) {
                let t = curveIntersectionData;
                let tX = 2 * (1 - t) * (collidedObstacle.cx - collidedObstacle.x1) + 2 * t * (collidedObstacle.x2 - collidedObstacle.cx);
                let tY = 2 * (1 - t) * (collidedObstacle.cy - collidedObstacle.y1) + 2 * t * (collidedObstacle.y2 - collidedObstacle.cy);
                let len = Math.hypot(tX, tY); normalX = -tY / (len || 1); normalY = tX / (len || 1);
            } else {
                let dx = collidedObstacle.x2 - collidedObstacle.x1; let dy = collidedObstacle.y2 - collidedObstacle.y1;
                let len = Math.hypot(dx, dy); normalX = -dy / (len || 1); normalY = dx / (len || 1);
            }
            let dotProd = cd.x * normalX + cd.y * normalY;
            if (dotProd > 0) { normalX = -normalX; normalY = -normalY; dotProd = -dotProd; }

            if (collidedObstacle.type === 'mirror') {
                let rx = cd.x - 2 * dotProd * normalX; let ry = cd.y - 2 * dotProd * normalY;
                let outPos = { x: nearestIntersection.x + normalX * 1e-2, y: nearestIntersection.y + normalY * 1e-2 };
                rayQueue.push({ pos: outPos, dir: { x: rx, y: ry }, flux: finalFlux * 0.98, wl: currentRay.wl, stroke: currentRay.stroke, bounceCount: currentRay.bounceCount + 1, path: [{ x: outPos.x, y: outPos.y, fluxDensity: finalFlux * 0.98 }] });
                continue;
            }
            if (collidedObstacle.type === 'prism') {
                let baseRefractiveIndex = collidedObstacle.subType === 'convex-lens' ? 1.46 : 1.65;
                let eta = baseRefractiveIndex + (5200 / Math.pow(currentRay.wl, 2)); 
                let incidentAngleCos = -dotProd;
                let sinT2 = (1.0 - incidentAngleCos * incidentAngleCos) / (eta * eta);
                if (sinT2 <= 1.0) {
                    let refrAngleCos = Math.sqrt(1.0 - sinT2);
                    let refrDirX = (cd.x / eta) + (normalX / eta - normalX * refrAngleCos);
                    let refrDirY = (cd.y / eta) + (normalY / eta - normalY * refrAngleCos);
                    let nextPos = { x: nearestIntersection.x + refrDirX * 2e-1, y: nearestIntersection.y + refrDirY * 2e-1 };
                    rayQueue.push({ pos: nextPos, dir: { x: refrDirX, y: refrDirY }, flux: finalFlux * 0.92, wl: currentRay.wl, stroke: currentRay.stroke, bounceCount: currentRay.bounceCount + 1, path: [{ x: nextPos.x, y: nextPos.y, fluxDensity: finalFlux * 0.92 }] });
                } else {
                    let rx = cd.x - 2 * dotProd * normalX; let ry = cd.y - 2 * dotProd * normalY;
                    let outPos = { x: nearestIntersection.x + normalX * 1e-2, y: nearestIntersection.y + normalY * 1e-2 };
                    rayQueue.push({ pos: outPos, dir: { x: rx, y: ry }, flux: finalFlux * 0.92, wl: currentRay.wl, stroke: currentRay.stroke, bounceCount: currentRay.bounceCount + 1, path: [{ x: outPos.x, y: outPos.y, fluxDensity: finalFlux * 0.92 }] });
                }
                continue;
            }
        } else {
            let farX = cp.x + cd.x * 2500, farY = cp.y + cd.y * 2500;
            currentPath.push({ x: farX, y: farY, fluxDensity: cFlux * 0.2 });
            generatedPathSequences.push({ path: currentPath, stroke: currentRay.stroke });
        }
    }
    return generatedPathSequences;
}
