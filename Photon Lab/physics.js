// ============================================================================
// PHYSICS.JS - PART 1: GEOMETRIC COUPLING & COMPONENT SEGMENT INTERSECTIONS
// ============================================================================

const calcDistance = (x1, y1, x2, y2) => Math.hypot(x2 - x1, y2 - y1);
const getSegmentCenter = el => ({ x: (el.x1 + el.x2) / 2, y: (el.y1 + el.y2) / 2 });

function calculateRayIntersection(rayOrigin, rayDirection, lineStart, lineEnd) {
    const r_dx = rayDirection.x, r_dy = rayDirection.y;
    const s_dx = lineEnd.x - lineStart.x, s_dy = lineEnd.y - lineStart.y;
    const det = r_dx * s_dy - r_dy * s_dx;
    if (Math.abs(det) < 1e-12) return null;
    const t = ((lineStart.x - rayOrigin.x) * s_dy - (lineStart.y - rayOrigin.y) * s_dx) / det;
    const u = ((lineStart.x - rayOrigin.x) * r_dy - (lineStart.y - rayOrigin.y) * r_dx) / det;
    if (t > 1e-3 && u >= 0 && u <= 1) return { x: rayOrigin.x + r_dx * t, y: rayOrigin.y + r_dy * t, distance: t };
    return null;
}

function calculateBezierIntersection(rayOrigin, rayDirection, p0, cp, p2) {
    let minT = Infinity, intersectPoint = null;
    const steps = 30;
    for (let i = 0; i < steps; i++) {
        let t1 = i / steps, t2 = (i + 1) / steps;
        let xa = (1 - t1) * (1 - t1) * p0.x + 2 * (1 - t1) * t1 * cp.x + t1 * t1 * p2.x;
        let ya = (1 - t1) * (1 - t1) * p0.y + 2 * (1 - t1) * t1 * cp.y + t1 * t1 * p2.y;
        let xb = (1 - t2) * (1 - t2) * p0.x + 2 * (1 - t2) * t2 * cp.x + t2 * t2 * p2.x;
        let yb = (1 - t2) * (1 - t2) * p0.y + 2 * (1 - t2) * t2 * cp.y + t2 * t2 * p2.y;
        let res = calculateRayIntersection(rayOrigin, rayDirection, {x: xa, y: ya}, {x: xb, y: yb});
        if (res && res.distance < minT) {
            minT = res.distance;
            intersectPoint = { x: res.x, y: res.y, distance: res.distance, segmentT: t1 };
        }
    }
    return intersectPoint;
}
// ============================================================================
// PHYSICS.JS - PART 2: REALTIME TRACE LOOPS WITH TIGHT YELLOW DISTANCE FADING
// ============================================================================

function executeRayTracePipeline(sceneElements, engineConfig, sensorFluxCache) {
    const generatedPathSequences = [];
    const activeEmitters = sceneElements.filter(el => el.type === 'light');
    const structuralObstacles = sceneElements.filter(el => el.type !== 'light');
    sensorFluxCache.clear();
    let rayQueue = [];

    activeEmitters.forEach(lightSource => {
        let apertureStart = lightSource.ang - (lightSource.ap * Math.PI / 360);
        let apertureStep = (lightSource.ap * Math.PI / 180) / (engineConfig.rayCount - (lightSource.ap === 360 ? 0 : 1));
        let basePowerWeight = lightSource.fluxScale !== undefined ? lightSource.fluxScale / 100 : 1.0;

        for (let i = 0; i < engineConfig.rayCount; i++) {
            let rayTheta = apertureStart + apertureStep * i;
            let standardYellowBeam = [
                { strokeTemplate: 'rgba(255,210,60,', dispersionFactor: 1.0, isWhite: false }
            ];

            if (lightSource.subType === 'coherent-laser') {
                standardYellowBeam = [{ strokeTemplate: 'rgba(255,160,0,', dispersionFactor: 1.0 }];
            }

            standardYellowBeam.forEach(waveComponent => {
                let sPos = { x: lightSource.x, y: lightSource.y };
                let sDir = { x: Math.cos(rayTheta), y: Math.sin(rayTheta) };
                rayQueue.push({ pos: sPos, dir: sDir, flux: basePowerWeight, wave: waveComponent, bounceCount: 0, angleFilter: null, path: [{ x: sPos.x, y: sPos.y, fluxDensity: basePowerWeight, colorTemplate: waveComponent.strokeTemplate }] });
            });
        }
    });

    while (rayQueue.length > 0) {
        let currentRay = rayQueue.shift();
        let cp = currentRay.pos, cd = currentRay.dir, cFlux = currentRay.flux, wComp = currentRay.wave, currentPath = currentRay.path;
        if (currentRay.bounceCount >= engineConfig.maxBounces || cFlux < 0.01) { generatedPathSequences.push(currentPath); continue; }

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
            let fadingCoefficient = 1.0 / (1.0 + nearestIntersection.distance * 0.0125);
            let finalFlux = cFlux * Math.max(fadingCoefficient, 0.22);
            currentPath.push({ x: nearestIntersection.x, y: nearestIntersection.y, fluxDensity: finalFlux, colorTemplate: wComp.strokeTemplate });

            if (collidedObstacle.type === 'sensor') {
                sensorFluxCache.set(collidedObstacle, (sensorFluxCache.get(collidedObstacle) || 0) + finalFlux * 4.0);
                if (collidedObstacle.subType === 'lux-plate') {
                    let nextPos = { x: nearestIntersection.x + cd.x * 1e-2, y: nearestIntersection.y + cd.y * 1e-2 };
                    rayQueue.push({ pos: nextPos, dir: { ...cd }, flux: finalFlux * 0.8, wave: wComp, bounceCount: currentRay.bounceCount + 1, path: [{ x: nextPos.x, y: nextPos.y, fluxDensity: finalFlux * 0.8, colorTemplate: wComp.strokeTemplate }] });
                } else { generatedPathSequences.push(currentPath); }
                continue;
            }

            if (collidedObstacle.type === 'polarizer') {
                let dx = collidedObstacle.x2 - collidedObstacle.x1, dy = collidedObstacle.y2 - collidedObstacle.y1;
                let polAngle = Math.atan2(dy, dx);
                let incomingAngle = Math.atan2(cd.y, cd.x);
                let passIntensity = Math.abs(Math.cos(incomingAngle - polAngle));
                if (passIntensity > 0.1) {
                    let nextPos = { x: nearestIntersection.x + cd.x * 1e-2, y: nearestIntersection.y + cd.y * 1e-2 };
                    rayQueue.push({ pos: nextPos, dir: { ...cd }, flux: finalFlux * passIntensity, wave: wComp, bounceCount: currentRay.bounceCount + 1, path: [{ x: nextPos.x, y: nextPos.y, fluxDensity: finalFlux * passIntensity, colorTemplate: wComp.strokeTemplate }] });
                } else { generatedPathSequences.push(currentPath); }
                continue;
            }

            if (collidedObstacle.type === 'wall' && collidedObstacle.subType === 'absorb-wall') {
                generatedPathSequences.push(currentPath); continue;
            }

            let normalX = 0, normalY = 0;
            if (collidedObstacle.isCurved && curveIntersectionData !== null) {
                let t = curveIntersectionData;
                let tx = 2 * (1 - t) * (collidedObstacle.cx - collidedObstacle.x1) + 2 * t * (collidedObstacle.x2 - collidedObstacle.cx);
                let ty = 2 * (1 - t) * (collidedObstacle.cy - collidedObstacle.y1) + 2 * t * (collidedObstacle.y2 - collidedObstacle.cy);
                let tLen = Math.hypot(tx, ty); normalX = -ty / tLen; normalY = tx / tLen;
            } else {
                let dx = collidedObstacle.x2 - collidedObstacle.x1, dy = collidedObstacle.y2 - collidedObstacle.y1;
                let segLen = Math.hypot(dx, dy); normalX = -dy / segLen; normalY = dx / segLen;
            }

            let dot = cd.x * normalX + cd.y * normalY;
            if (dot > 0) { normalX = -normalX; normalY = -normalY; dot = -dot; }

            if (collidedObstacle.type === 'mirror') {
                cd.x -= 2 * dot * normalX; cd.y -= 2 * dot * normalY;
            } else if (collidedObstacle.type === 'prism') {
                let yellowSpectrum = [
                    { strokeTemplate: 'rgba(235,100,0,', dispersionFactor: 0.98 },
                    { strokeTemplate: 'rgba(255,200,0,', dispersionFactor: 1.0 },
                    { strokeTemplate: 'rgba(255,240,120,', dispersionFactor: 1.02 }
                ];
                yellowSpectrum.forEach(spec => {
                    let n2 = 1.54 * spec.dispersionFactor;
                    let eta = 1.0 / n2, k = 1.0 - eta * eta * (1.0 - dot * dot);
                    let newDir = { x: cd.x, y: cd.y };
                    if (k >= 0) {
                        newDir.x = eta * cd.x - (eta * dot + Math.sqrt(k)) * normalX;
                        newDir.y = eta * cd.y - (eta * dot + Math.sqrt(k)) * normalY;
                    }
                    let nextP = { x: nearestIntersection.x + newDir.x * 1e-2, y: nearestIntersection.y + newDir.y * 1e-2 };
                    rayQueue.push({ pos: nextP, dir: newDir, flux: finalFlux * 0.4, wave: spec, bounceCount: currentRay.bounceCount + 1, path: [{ x: nextP.x, y: nextP.y, fluxDensity: finalFlux * 0.4, colorTemplate: spec.strokeTemplate }] });
                });
                continue;
            } else if (collidedObstacle.type === 'wall' && collidedObstacle.subType === 'trans-glass') {
                let nextPos = { x: nearestIntersection.x + cd.x * 1e-2, y: nearestIntersection.y + cd.y * 1e-2 };
                rayQueue.push({ pos: nextPos, dir: { ...cd }, flux: finalFlux * 0.4, wave: wComp, bounceCount: currentRay.bounceCount + 1, path: [{ x: nextPos.x, y: nextPos.y, fluxDensity: finalFlux * 0.4, colorTemplate: wComp.strokeTemplate }] });
                generatedPathSequences.push(currentPath); continue;
            }

            let nextP = { x: nearestIntersection.x + cd.x * 1e-2, y: nearestIntersection.y + cd.y * 1e-2 };
            rayQueue.push({ pos: nextP, dir: { ...cd }, flux: finalFlux, wave: wComp, bounceCount: currentRay.bounceCount + 1, path: currentPath });
        } else {
            let boundaryDist = 2500;
            let boundaryFading = 1.0 / (1.0 + boundaryDist * 0.015);
            let edgeFlux = cFlux * Math.max(boundaryFading, 0.22);
            currentPath.push({ x: cp.x + cd.x * boundaryDist, y: cp.y + cd.y * boundaryDist, fluxDensity: edgeFlux, colorTemplate: wComp.strokeTemplate });
            generatedPathSequences.push(currentPath);
        }
    }
    return generatedPathSequences;
}
