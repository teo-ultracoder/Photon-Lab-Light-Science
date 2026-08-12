// ============================================================================
// PHYSICS.JS - PART 1 OF 3: GEOMETRIC VECTOR SEGMENT INTERSECTIONS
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
// ============================================================================
// PHYSICS.JS - PART 2 OF 3: ANALYTICAL QUADRATIC BEZIER INTERSECTIONS
// ============================================================================

function calculateBezierIntersection(rayOrigin, rayDirection, p0, cp, p2) {
    let minT = Infinity, intersectPoint = null;
    const steps = 32;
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
// PHYSICS.JS - PART 3 OF 3: PROPAGATION CORE & OPTICAL DISPERSION FILTERS
// ============================================================================

function executeRayTracePipeline(sceneElements, engineConfig, sensorFluxCache) {
    const generatedPathSequences = [];
    const activeEmitters = sceneElements.filter(el => el.type === 'light');
    const structuralObstacles = sceneElements.filter(el => el.type !== 'light');
    sensorFluxCache.clear();
    let rayQueue = [];

    let optimizedRayScale = activeEmitters.length > 5 ? Math.max(80, Math.floor(engineConfig.rayCount / (activeEmitters.length * 0.45))) : engineConfig.rayCount;

    activeEmitters.forEach(lightSource => {
        let currentAperture = lightSource.ap !== undefined ? lightSource.ap : 360;
        let basePowerWeight = lightSource.fluxScale !== undefined ? lightSource.fluxScale / 100 : 1.0;
        
        let apertureStart = lightSource.ang - (currentAperture * Math.PI / 360);
        let apertureStep = currentAperture === 360 ? (Math.PI * 2) / optimizedRayScale : (currentAperture * Math.PI / 180) / Math.max(1, optimizedRayScale - 1);

        for (let i = 0; i < optimizedRayScale; i++) {
            let rayTheta = apertureStart + apertureStep * i;
            let strokeStyle = lightSource.subType === 'coherent-laser' ? 'rgba(239,68,68,' : 'rgba(254,240,138,';
            let sPos = { x: lightSource.x, y: lightSource.y };
            let sDir = { x: Math.cos(rayTheta), y: Math.sin(rayTheta) };
            
            rayQueue.push({
                pos: sPos, dir: sDir, flux: basePowerWeight, 
                stroke: strokeStyle, bounceCount: 0,
                path: [{ x: sPos.x, y: sPos.y, fluxDensity: basePowerWeight }]
            });
        }
    });

    let loopLimit = 0;
    while (rayQueue.length > 0 && loopLimit++ < 16000) {
        let currentRay = rayQueue.shift();
        let cp = currentRay.pos, cd = currentRay.dir, cFlux = currentRay.flux, currentPath = currentRay.path;
        if (currentRay.bounceCount >= engineConfig.maxBounces || cFlux < 0.01) { 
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
            let fadingCoefficient = 1.0 / (1.0 + nearestIntersection.distance * 0.0012);
            let finalFlux = cFlux * Math.max(fadingCoefficient, 0.05);
            currentPath.push({ x: nearestIntersection.x, y: nearestIntersection.y, fluxDensity: finalFlux });

            if (collidedObstacle.type === 'sensor') {
                sensorFluxCache.set(collidedObstacle, (sensorFluxCache.get(collidedObstacle) || 0) + finalFlux * 5.0);
                if (collidedObstacle.subType === 'lux-plate') {
                    let nextPos = { x: nearestIntersection.x + cd.x * 1e-1, y: nearestIntersection.y + cd.y * 1e-1 };
                    rayQueue.push({ pos: nextPos, dir: { ...cd }, flux: finalFlux * 0.8, stroke: currentRay.stroke, bounceCount: currentRay.bounceCount + 1, path: [{ x: nextPos.x, y: nextPos.y, fluxDensity: finalFlux * 0.8 }] });
                } else { generatedPathSequences.push({ path: currentPath, stroke: currentRay.stroke }); }
                continue;
            }

            if (collidedObstacle.type === 'polarizer') {
                let dx = collidedObstacle.x2 - collidedObstacle.x1, dy = collidedObstacle.y2 - collidedObstacle.y1;
                let polAngle = Math.atan2(dy, dx); let incomingAngle = Math.atan2(cd.y, cd.x);
                let passIntensity = Math.abs(Math.cos(incomingAngle - polAngle));
                if (passIntensity > 0.05) {
                    let nextPos = { x: nearestIntersection.x + cd.x * 1e-1, y: nearestIntersection.y + cd.y * 1e-1 };
                    rayQueue.push({ pos: nextPos, dir: { ...cd }, flux: finalFlux * passIntensity, stroke: currentRay.stroke, bounceCount: currentRay.bounceCount + 1, path: [{ x: nextPos.x, y: nextPos.y, fluxDensity: finalFlux * passIntensity }] });
                } else { generatedPathSequences.push({ path: currentPath, stroke: currentRay.stroke }); }
                continue;
            }

            if (collidedObstacle.type === 'wall' && collidedObstacle.subType === 'absorb-wall') {
                generatedPathSequences.push({ path: currentPath, stroke: currentRay.stroke }); continue;
            }
            if (collidedObstacle.type === 'wall' && collidedObstacle.subType === 'trans-glass') {
                let nextPos = { x: nearestIntersection.x + cd.x * 1e-1, y: nearestIntersection.y + cd.y * 1e-1 };
                rayQueue.push({ pos: nextPos, dir: { ...cd }, flux: finalFlux * 0.4, stroke: currentRay.stroke, bounceCount: currentRay.bounceCount + 1, path: [{ x: nextPos.x, y: nextPos.y, fluxDensity: finalFlux * 0.4 }] });
                generatedPathSequences.push({ path: currentPath, stroke: currentRay.stroke });
                continue;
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
                let rx = cd.x - 2 * dot * normalX; let ry = cd.y - 2 * dot * normalY;
                let nextPos = { x: nearestIntersection.x + normalX * 1e-1, y: nearestIntersection.y + normalY * 1e-1 };
                rayQueue.push({ pos: nextPos, dir: { x: rx, y: ry }, flux: finalFlux * 0.95, stroke: currentRay.stroke, bounceCount: currentRay.bounceCount + 1, path: currentPath });
            } 
            else if (collidedObstacle.type === 'prism') {
                let eta = 1.52; let isEntering = dot < 0; let nRatio = isEntering ? 1.0 / eta : eta;
                let cosI = -dot; let sinT2 = nRatio * nRatio * (1.0 - cosI * cosI);
                
                if (sinT2 <= 1.0) {
                    let cosT = Math.sqrt(1.0 - sinT2);
                    let refrX = nRatio * cd.x + (nRatio * cosI - cosT) * normalX;
                    let refrY = nRatio * cd.y + (nRatio * cosI - cosT) * normalY;
                    let nextPos = { x: nearestIntersection.x + refrX * 1e-1, y: nearestIntersection.y + refrY * 1e-1 };
                    
                    if (collidedObstacle.subType === 'standard-glass' && isEntering && currentRay.stroke.includes('254,240,138')) {
                        let channels = [
                            { style: 'rgba(248,113,113,', dAng: -0.015 },
                            { style: 'rgba(74,222,128,', dAng: 0.0 },
                            { style: 'rgba(96,165,250,', dAng: 0.015 }
                        ];
                        channels.forEach(ch => {
                            let cosA = Math.cos(ch.dAng), sinA = Math.sin(ch.dAng);
                            let rotX = refrX * cosA - refrY * sinA;
                            let rotY = refrX * sinA + refrY * cosA;
                            rayQueue.push({ pos: nextPos, dir: { x: rotX, y: rotY }, flux: finalFlux * 0.45, stroke: ch.style, bounceCount: currentRay.bounceCount + 1, path: [{ x: nextPos.x, y: nextPos.y, fluxDensity: finalFlux * 0.45 }] });
                        });
                    } else {
                        rayQueue.push({ pos: nextPos, dir: { x: refrX, y: refrY }, flux: finalFlux * 0.95, stroke: currentRay.stroke, bounceCount: currentRay.bounceCount + 1, path: currentPath });
                    }
                } else {
                    let rx = cd.x - 2 * dot * normalX; let ry = cd.y - 2 * dot * normalY;
                    let nextPos = { x: nearestIntersection.x + normalX * 1e-1, y: nearestIntersection.y + normalY * 1e-1 };
                    rayQueue.push({ pos: nextPos, dir: { x: rx, y: ry }, flux: finalFlux * 0.95, stroke: currentRay.stroke, bounceCount: currentRay.bounceCount + 1, path: currentPath });
                }
            } else {
                generatedPathSequences.push({ path: currentPath, stroke: currentRay.stroke });
            }
        } else {
            let edgeX = cp.x + (cd.x * 2000);
            let edgeY = cp.y + (cd.y * 2000);
            currentPath.push({ x: edgeX, y: edgeY, fluxDensity: cFlux });
            } else {
                generatedPathSequences.push({ path: currentPath, stroke: currentRay.stroke });
            }
        } else {
            let edgeX = cp.x + (cd.x * 2000);
            let edgeY = cp.y + (cd.y * 2000);
            currentPath.push({ x: edgeX, y: edgeY, fluxDensity: cFlux });
            generatedPathSequences.push({ path: currentPath, stroke: currentRay.stroke });
        }
    }
    return generatedPathSequences;
}
