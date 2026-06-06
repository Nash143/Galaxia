// --- 1. CONFIGURACIÓN DE CONEXIÓN CON SUPABASE ---
import * as THREE from 'three';
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://ngugnnblkluzaudmxhri.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_u8JzAiCD0aQx6cfZToaYgw_mIGqddDo";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// --- 2. CONFIGURACIÓN BASE DE THREE.JS ---
const canvas = document.getElementById('galaxia-canvas');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x010108);
scene.fog = new THREE.FogExp2(0x010108, 0.0003);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 20, 70);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;

// --- REPRODUCTOR DE MÚSICA (NUEVO) ---
const audioFondo = document.getElementById('musica-fondo');
const btnMusica = document.getElementById('btn-musica');
const iconoMusica = document.getElementById('icono-musica');
let musicaReproduciendo = false;

// El volumen arranca al 40% para no asustar
audioFondo.volume = 0.4;

btnMusica.addEventListener('click', () => {
    if (musicaReproduciendo) {
        audioFondo.pause();
        iconoMusica.innerText = '▶️';
        btnMusica.style.boxShadow = "inset -5px -5px 10px rgba(0,0,0,0.6), 0 0 15px rgba(0, 240, 255, 0.3)";
    } else {
        audioFondo.play().catch(e => console.log("Bloqueado por el navegador, se requiere interacción:", e));
        iconoMusica.innerText = '⏸️';
        btnMusica.style.boxShadow = "inset -5px -5px 10px rgba(0,0,0,0.6), 0 0 30px rgba(255, 0, 128, 0.8)";
    }
    musicaReproduciendo = !musicaReproduciendo;
});

// --- LA NAVE ESPACIAL DEL USUARIO ---
const naveGroup = new THREE.Group();

const fuselaje = new THREE.Mesh(
    new THREE.ConeGeometry(0.3, 1.5, 16),
    new THREE.MeshStandardMaterial({ color: 0xe0e0e0, metalness: 0.9, roughness: 0.2 })
);
fuselaje.rotation.x = -Math.PI / 2;
naveGroup.add(fuselaje);

const cabina = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.15, 0.4, 4, 8),
    new THREE.MeshStandardMaterial({ color: 0x00f0ff, metalness: 0.8, roughness: 0.1, emissive: 0x002244 })
);
cabina.position.set(0, 0.1, -0.2);
cabina.rotation.x = -Math.PI / 2;
naveGroup.add(cabina);

const alaShape = new THREE.Shape();
alaShape.moveTo(0, 0); alaShape.lineTo(0.8, -0.6); alaShape.lineTo(0.8, -0.8); alaShape.lineTo(0, -0.4);
const alaGeo = new THREE.ExtrudeGeometry(alaShape, { depth: 0.05, bevelEnabled: false });
const alaMat = new THREE.MeshStandardMaterial({ color: 0x333333, metalness: 0.8, roughness: 0.5 });

const alaDer = new THREE.Mesh(alaGeo, alaMat);
alaDer.rotation.x = Math.PI / 2; alaDer.position.set(0.1, 0, 0.5); naveGroup.add(alaDer);

const alaIzq = new THREE.Mesh(alaGeo, alaMat);
alaIzq.rotation.x = Math.PI / 2; alaIzq.rotation.y = Math.PI; alaIzq.position.set(-0.1, 0, 0.5); naveGroup.add(alaIzq);

const propulsorMat = new THREE.MeshBasicMaterial({ color: 0x00ffff });
const propulsor = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 16), propulsorMat);
propulsor.position.set(0, 0, 0.7); propulsor.scale.z = 2; naveGroup.add(propulsor);

const auraPropulsor = new THREE.Mesh(
    new THREE.SphereGeometry(0.25, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0x00aaff, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending })
);
auraPropulsor.position.set(0, 0, 0.8); auraPropulsor.scale.z = 3; naveGroup.add(auraPropulsor);

naveGroup.position.set(0, -1, -3.5);
camera.add(naveGroup);
scene.add(camera);

// --- CONTROLES DE CÁMARA ---
const cameraControls = {
    enabled: true, rotateSpeed: 0.008, zoomSpeed: 0.8,
    theta: Math.PI / 3, phi: Math.PI / 4, radius: 75,
    target: new THREE.Vector3(0, 0, 0), mouseDown: false, lastMouseX: 0, lastMouseY: 0
};
let touchStartDistance = 0;

canvas.addEventListener('mousedown', (e) => {
    if (!cameraControls.enabled) return;
    if (e.button === 0 || e.button === 2) {
        cameraControls.mouseDown = true; cameraControls.lastMouseX = e.clientX; cameraControls.lastMouseY = e.clientY;
        canvas.style.cursor = 'grabbing'; e.preventDefault();
    }
});
window.addEventListener('mousemove', (e) => {
    if (!cameraControls.mouseDown || !cameraControls.enabled) return;
    const deltaX = e.clientX - cameraControls.lastMouseX; const deltaY = e.clientY - cameraControls.lastMouseY;
    cameraControls.theta += deltaX * cameraControls.rotateSpeed; cameraControls.phi += deltaY * cameraControls.rotateSpeed;
    cameraControls.phi = Math.max(0.1, Math.min(Math.PI - 0.1, cameraControls.phi));
    cameraControls.lastMouseX = e.clientX; cameraControls.lastMouseY = e.clientY; updateCameraPosition();
});
window.addEventListener('mouseup', () => { cameraControls.mouseDown = false; canvas.style.cursor = 'grab'; });
canvas.addEventListener('wheel', (e) => {
    if (!cameraControls.enabled) return;
    cameraControls.radius -= e.deltaY * cameraControls.zoomSpeed * 0.05;
    cameraControls.radius = Math.max(25, Math.min(140, cameraControls.radius));
    updateCameraPosition(); e.preventDefault();
});

canvas.addEventListener('touchstart', (e) => {
    if (!cameraControls.enabled) return;
    if (e.touches.length === 2) {
        const dx = e.touches[0].clientX - e.touches[1].clientX; const dy = e.touches[0].clientY - e.touches[1].clientY;
        touchStartDistance = Math.hypot(dx, dy);
    } else if (e.touches.length === 1) {
        cameraControls.mouseDown = true; cameraControls.lastMouseX = e.touches[0].clientX; cameraControls.lastMouseY = e.touches[0].clientY;
    }
});
canvas.addEventListener('touchmove', (e) => {
    if (!cameraControls.enabled) return;
    if (e.touches.length === 2 && touchStartDistance > 0) {
        const dx = e.touches[0].clientX - e.touches[1].clientX; const dy = e.touches[0].clientY - e.touches[1].clientY;
        const currentDistance = Math.hypot(dx, dy);
        cameraControls.radius -= (currentDistance - touchStartDistance) * 0.03;
        cameraControls.radius = Math.max(25, Math.min(140, cameraControls.radius));
        touchStartDistance = currentDistance; updateCameraPosition(); e.preventDefault();
    } else if (e.touches.length === 1 && cameraControls.mouseDown) {
        cameraControls.theta += (e.touches[0].clientX - cameraControls.lastMouseX) * cameraControls.rotateSpeed;
        cameraControls.phi += (e.touches[0].clientY - cameraControls.lastMouseY) * cameraControls.rotateSpeed;
        cameraControls.phi = Math.max(0.1, Math.min(Math.PI - 0.1, cameraControls.phi));
        cameraControls.lastMouseX = e.touches[0].clientX; cameraControls.lastMouseY = e.touches[0].clientY;
        updateCameraPosition(); e.preventDefault();
    }
});
canvas.addEventListener('touchend', () => { cameraControls.mouseDown = false; touchStartDistance = 0; });

function updateCameraPosition() {
    const x = cameraControls.target.x + cameraControls.radius * Math.sin(cameraControls.theta) * Math.sin(cameraControls.phi);
    const y = cameraControls.target.y + cameraControls.radius * Math.cos(cameraControls.phi);
    const z = cameraControls.target.z + cameraControls.radius * Math.cos(cameraControls.theta) * Math.sin(cameraControls.phi);
    camera.position.set(x, y, z); camera.lookAt(cameraControls.target);
}
updateCameraPosition();

// --- 3. EFECTOS DE GALAXIA Y NÚCLEO REALISTA (MEJORADO) ---
const starFieldGeometry = new THREE.BufferGeometry();
const starCount = 6000;
const starPositions = new Float32Array(starCount * 3);
const starColors = new Float32Array(starCount * 3);
for (let i = 0; i < starCount; i++) {
    starPositions[i*3] = (Math.random() - 0.5) * 600;
    starPositions[i*3+1] = (Math.random() - 0.5) * 300;
    starPositions[i*3+2] = (Math.random() - 0.5) * 250 - 120;
    const colorChoice = Math.random();
    if (colorChoice < 0.6) { starColors[i*3] = 1; starColors[i*3+1] = 1; starColors[i*3+2] = 1; }
    else if (colorChoice < 0.8) { starColors[i*3] = 1; starColors[i*3+1] = 0.7; starColors[i*3+2] = 0.4; }
    else { starColors[i*3] = 0.6; starColors[i*3+1] = 0.7; starColors[i*3+2] = 1; }
}
starFieldGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
starFieldGeometry.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
const starField = new THREE.Points(starFieldGeometry, new THREE.PointsMaterial({ color: 0xffffff, size: 0.18, transparent: true, opacity: 0.9, vertexColors: true }));
scene.add(starField);

// NÚCLEO AVANZADO: Base de Icosaedro para dar textura poligonal/energética
const nucleoGroup = new THREE.Group();
scene.add(nucleoGroup);

const nucleoMat = new THREE.MeshStandardMaterial({ color: 0xffaa55, emissive: 0xff4411, emissiveIntensity: 1.8, metalness: 0.8, roughness: 0.2 });
const nucleo = new THREE.Mesh(new THREE.IcosahedronGeometry(4.2, 6), nucleoMat);
nucleoGroup.add(nucleo);

// Corona (Capa de Wireframe Exterior)
const coronaMat = new THREE.MeshBasicMaterial({ color: 0xff8844, wireframe: true, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending });
const corona = new THREE.Mesh(new THREE.IcosahedronGeometry(4.6, 4), coronaMat);
nucleoGroup.add(corona);

// Plasma Brillante (Glow Suave)
const plasmaMat = new THREE.MeshBasicMaterial({ color: 0xffaa66, transparent: true, opacity: 0.15, blending: THREE.AdditiveBlending });
const plasma = new THREE.Mesh(new THREE.IcosahedronGeometry(5.2, 12), plasmaMat);
nucleoGroup.add(plasma);

// Luces del núcleo
const luzCentral = new THREE.PointLight(0xffaa66, 3.5, 400); luzCentral.castShadow = true; scene.add(luzCentral);
const luzPulsante = new THREE.PointLight(0xff4411, 2.0, 250); scene.add(luzPulsante);
scene.add(new THREE.AmbientLight(0x111133));

function createDustRing(count, minRadius, maxRadius, color, size, opacity, ySpread) {
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
        const radius = minRadius + Math.random() * maxRadius;
        const angle = Math.random() * Math.PI * 2;
        pos[i*3] = Math.cos(angle) * radius;
        pos[i*3+1] = (Math.random() - 0.5) * ySpread;
        pos[i*3+2] = Math.sin(angle) * radius;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({ color: color, size: size, transparent: true, opacity: opacity, blending: THREE.AdditiveBlending });
    const ring = new THREE.Points(geo, mat);
    scene.add(ring);
    return ring;
}
const dustRing = createDustRing(8000, 10, 80, 0x88aaff, 0.11, 0.45, 5);
const dustRing2 = createDustRing(6000, 20, 70, 0xffaa88, 0.1, 0.4, 4);

// --- 4. SISTEMA DINÁMICO DE ESTRELLAS (AHORA COMO MINI-SOLES) ---
const estrellasDeRecuerdos = [];
const coloresEstrella = [0xffaa66, 0xff8866, 0xff6688, 0xdd88ff, 0x88aaff, 0x66ffcc, 0xffaa99, 0xffcc88, 0xff99aa, 0xffcc66, 0xffaaff];

let hoveredStar = null;
let originalStarScale = new Map();
let originalEmissive = new Map();
let estrellasEnAnimacion = [];

function inyectarEstrellaEnEscena(datosRecuerdo, animarLlegada = false) {
    const colorElegido = coloresEstrella[Math.floor(Math.random() * coloresEstrella.length)];
    const starGroup = new THREE.Group();
    
    // Estrella Principal (Icosaedro brillante)
    const baseRadius = 0.6 + Math.random() * 0.4;
    const estrellaMat = new THREE.MeshStandardMaterial({ 
        color: colorElegido, emissive: colorElegido, emissiveIntensity: 1.2, metalness: 0.5, roughness: 0.2
    });
    const estrellaMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(baseRadius, 2), estrellaMat);
    starGroup.add(estrellaMesh);
    
    // Aura tipo Plasma / Wireframe
    const auraMat = new THREE.MeshBasicMaterial({ color: colorElegido, wireframe: true, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending });
    const auraMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(baseRadius * 1.4, 1), auraMat);
    starGroup.add(auraMesh);
    
    starGroup.datosOrbita = {
        radio: datosRecuerdo.radio, velocidad: datosRecuerdo.velocidad, angulo: datosRecuerdo.angulo,
        altura: datosRecuerdo.altura, color: colorElegido, offsetY: Math.random() * Math.PI * 2, twinkleSpeed: 1.5 + Math.random() * 2.5,
        rotationSpeed: 0.01 + Math.random() * 0.02
    };
    
    starGroup.posicionFinal = {
        x: Math.cos(datosRecuerdo.angulo) * datosRecuerdo.radio,
        z: Math.sin(datosRecuerdo.angulo) * datosRecuerdo.radio,
        y: datosRecuerdo.altura
    };
    
    starGroup.userData = {
        id: datosRecuerdo.id, titulo: datosRecuerdo.titulo, fecha: datosRecuerdo.fecha,
        descripcion: datosRecuerdo.descripcion, imagenes: datosRecuerdo.imagenes 
    };
    
    starGroup.elementosRotatorios = { estrella: estrellaMesh, aura: auraMesh };

    originalStarScale.set(starGroup, starGroup.scale.clone());
    originalEmissive.set(starGroup, 1.2);
    
    if (animarLlegada) {
        const anguloSalida = Math.random() * Math.PI * 2;
        starGroup.position.set(Math.cos(anguloSalida) * 140, (Math.random() - 0.5) * 35, Math.sin(anguloSalida) * 140);
        starGroup.enAnimacionLlegada = true; starGroup.progresoLlegada = 0; starGroup.velocidadLlegada = 0.008 + Math.random() * 0.012;
        estrellasEnAnimacion.push(starGroup);
    } else {
        starGroup.position.set(starGroup.posicionFinal.x, starGroup.posicionFinal.y, starGroup.posicionFinal.z);
        starGroup.enAnimacionLlegada = false;
    }

    scene.add(starGroup);
    estrellasDeRecuerdos.push(starGroup);
}

// --- 5. CARGAR DESDE SUPABASE ---
async function sincronizarGalaxiaConNube() {
    const { data, error } = await supabase.from('recuerdos').select('*');
    if (error) { console.error("Error sincronizando:", error); return; }
    if (data) data.forEach(recuerdo => inyectarEstrellaEnEscena(recuerdo, false));
}
sincronizarGalaxiaConNube();

// --- 6. INTERACCIONES MOUSE / RAYCASTING ---
function clearHoverEffect() {
    if (hoveredStar) {
        const originalScale = originalStarScale.get(hoveredStar);
        if (originalScale) hoveredStar.scale.copy(originalScale);
        if (hoveredStar.elementosRotatorios.estrella.material) hoveredStar.elementosRotatorios.estrella.material.emissiveIntensity = originalEmissive.get(hoveredStar) || 1.2;
        hoveredStar = null;
        document.getElementById('hover-tooltip').style.opacity = '0';
    }
}

function applyHoverEffect(starGroup) {
    if (hoveredStar === starGroup || starGroup.enAnimacionLlegada) return;
    clearHoverEffect();
    hoveredStar = starGroup;
    starGroup.scale.set(1.35, 1.35, 1.35);
    starGroup.elementosRotatorios.estrella.material.emissiveIntensity = 2.0; // Brillo máximo
    
    const tooltip = document.getElementById('hover-tooltip');
    if (tooltip) {
        document.getElementById('tooltip-texto').textContent = starGroup.userData.titulo;
        tooltip.style.opacity = '1';
        tooltip.style.left = `${cameraControls.lastMouseX + 15}px`;
        tooltip.style.top = `${cameraControls.lastMouseY - 30}px`;
    }
}

function aplicarPulsoNucleo() {
    nucleoMat.emissiveIntensity = 3.5;
    plasmaMat.opacity = 0.4;
    luzPulsante.intensity = 3.5;
    setTimeout(() => {
        nucleoMat.emissiveIntensity = 1.8;
        plasmaMat.opacity = 0.15;
        luzPulsante.intensity = 2.0;
    }, 400);
}

const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

canvas.addEventListener('mousemove', (event) => {
    if (!cameraControls.enabled || cameraControls.mouseDown) return;
    mouse.x = (event.clientX / renderer.domElement.clientWidth) * 2 - 1;
    mouse.y = -(event.clientY / renderer.domElement.clientHeight) * 2 + 1;
    raycaster.setFromCamera(mouse, camera);
    
    // Detección mejorada: verificamos los hijos del grupo
    const nucleoIntersects = raycaster.intersectObjects([nucleo, corona, plasma]);
    if (nucleoIntersects.length > 0) {
        nucleoMat.emissiveIntensity = 2.5;
        canvas.style.cursor = 'pointer';
        return;
    } else {
        nucleoMat.emissiveIntensity = 1.8;
        canvas.style.cursor = 'grab';
    }

    // Identificar a qué grupo de estrella pertenece el mesh intersectado
    const allStarMeshes = estrellasDeRecuerdos.flatMap(group => group.children);
    const intersects = raycaster.intersectObjects(allStarMeshes);
    if (intersects.length > 0) {
        const starGroup = intersects[0].object.parent;
        applyHoverEffect(starGroup);
        canvas.style.cursor = 'pointer';
    } else {
        clearHoverEffect();
    }
});

canvas.addEventListener('click', (event) => {
    if (!cameraControls.enabled || cameraControls.mouseDown) return;
    mouse.x = (event.clientX / renderer.domElement.clientWidth) * 2 - 1;
    mouse.y = -(event.clientY / renderer.domElement.clientHeight) * 2 + 1;
    raycaster.setFromCamera(mouse, camera);
    
    if (raycaster.intersectObjects([nucleo, corona, plasma]).length > 0) {
        aplicarPulsoNucleo(); document.getElementById('formulario-modal').classList.remove('oculto');
        return;
    }
    
    const allStarMeshes = estrellasDeRecuerdos.flatMap(group => group.children);
    const intersects = raycaster.intersectObjects(allStarMeshes);
    if (intersects.length > 0) mostrarRecuerdo(intersects[0].object.parent);
});

// --- 7. MANEJO DE INTERFAZ HTML Y SISTEMA DE VIAJE CINEMÁTICO ---
const modalForm = document.getElementById('formulario-modal');
const visorModal = document.getElementById('visor-modal');

document.getElementById('btn-cerrar-form').addEventListener('click', () => modalForm.classList.add('oculto'));
document.getElementById('btn-cerrar-visor').addEventListener('click', () => visorModal.classList.add('oculto'));

function mostrarRecuerdo(estrellaGroup) {
    const data = estrellaGroup.userData;
    document.getElementById('visor-titulo').innerText = data.titulo;
    document.getElementById('visor-fecha').innerText = data.fecha;
    document.getElementById('visor-descripcion').innerText = data.descripcion;
    
    const galeria = document.getElementById('visor-galeria');
    galeria.innerHTML = '';
    
    if (data.imagenes && data.imagenes.length > 0) {
        data.imagenes.forEach(url => {
            const img = document.createElement('img'); img.src = url; img.loading = 'lazy'; galeria.appendChild(img);
        });
    }
    visorModal.classList.remove('oculto');
}

// Lógica Navegación
const navModal = document.getElementById('navegacion-modal');
document.getElementById('btn-navegar').addEventListener('click', () => { actualizarListaNavegacion(); navModal.classList.remove('oculto'); });
document.getElementById('btn-cerrar-navegacion').addEventListener('click', () => navModal.classList.add('oculto'));

function actualizarListaNavegacion() {
    const listaEstrellasUI = document.getElementById('lista-estrellas');
    listaEstrellasUI.innerHTML = '';
    const estrellasValidas = estrellasDeRecuerdos.filter(e => !e.enAnimacionLlegada);

    if (estrellasValidas.length === 0) return listaEstrellasUI.innerHTML = '<div style="color:white;text-align:center;">No hay recuerdos...</div>';

    estrellasValidas.forEach((estrella) => {
        const item = document.createElement('div'); item.className = 'item-navegacion';
        const nombre = document.createElement('span'); nombre.className = 'item-nombre'; nombre.innerText = "⭐ " + estrella.userData.titulo;
        const btnViajar = document.createElement('button'); btnViajar.className = 'btn-viajar'; btnViajar.innerText = 'Viajar 🚀';
        
        btnViajar.onclick = () => iniciarViaje(estrella);
        item.appendChild(nombre); item.appendChild(btnViajar); listaEstrellasUI.appendChild(item);
    });
}

function easeInOutQuint(x) { return x < 0.5 ? 16 * x * x * x * x * x : 1 - Math.pow(-2 * x + 2, 5) / 2; }

let animacionViaje = null;
let lineasWarp = null;

function iniciarViaje(estrella) {
    navModal.classList.add('oculto'); cameraControls.enabled = false;
    propulsorMat.color.setHex(0xff00ff); auraPropulsor.material.color.setHex(0xff00ff); propulsor.scale.z = 8; auraPropulsor.scale.z = 10;
    
    const warpGeo = new THREE.BufferGeometry(); const warpCount = 600; const warpPos = new Float32Array(warpCount * 3);
    for(let i=0; i < warpCount; i++) {
        warpPos[i*3] = (Math.random() - 0.5) * 60; warpPos[i*3+1] = (Math.random() - 0.5) * 60; warpPos[i*3+2] = -Math.random() * 150 - 10;
    }
    warpGeo.setAttribute('position', new THREE.BufferAttribute(warpPos, 3));
    const warpMat = new THREE.PointsMaterial({ color: 0x00ffff, size: 0.25, transparent: true, opacity: 0, blending: THREE.AdditiveBlending });
    lineasWarp = new THREE.Points(warpGeo, warpMat); camera.add(lineasWarp);

    const startTheta = cameraControls.theta; const startPhi = cameraControls.phi; const startRadius = cameraControls.radius; const fovOriginal = camera.fov;
    const dx = estrella.position.x; const dy = estrella.position.y; const dz = estrella.position.z; const distEstrella = Math.hypot(dx, dy, dz);
    
    const targetRadius = distEstrella + 12; 
    const targetPhi = Math.acos(Math.min(0.999, Math.max(-0.999, dy / distEstrella))) || Math.PI / 2;
    let targetTheta = Math.atan2(dx, dz);
    
    let diff = targetTheta - startTheta;
    while (diff > Math.PI) { targetTheta -= Math.PI * 2; diff = targetTheta - startTheta; }
    while (diff < -Math.PI) { targetTheta += Math.PI * 2; diff = targetTheta - startTheta; }

    const duracionMs = 2800; const startTime = performance.now();
    if (animacionViaje) cancelAnimationFrame(animacionViaje);

    function pasoViaje(tiempoActual) {
        const t = Math.min((tiempoActual - startTime) / duracionMs, 1); const easeT = easeInOutQuint(t);

        cameraControls.theta = startTheta + diff * easeT; cameraControls.phi = startPhi + (targetPhi - startPhi) * easeT;
        cameraControls.radius = startRadius + (targetRadius - startRadius) * easeT; updateCameraPosition();
        
        const fovPico = Math.sin(t * Math.PI); camera.fov = fovOriginal + (fovPico * 45); camera.updateProjectionMatrix();

        if(warpMat) warpMat.opacity = fovPico;
        const positions = warpGeo.attributes.position.array;
        for(let i=0; i < warpCount; i++) {
            positions[i*3+2] += 4.0; if(positions[i*3+2] > 5) positions[i*3+2] = -150;
        }
        warpGeo.attributes.position.needsUpdate = true;

        naveGroup.rotation.z = -diff * fovPico * 0.8; naveGroup.rotation.x = fovPico * 0.15;
        naveGroup.position.x = (Math.random() - 0.5) * fovPico * 0.2; naveGroup.position.y = -1 + (Math.random() - 0.5) * fovPico * 0.2;

        if (t < 1) animacionViaje = requestAnimationFrame(pasoViaje);
        else {
            cameraControls.enabled = true;
            propulsorMat.color.setHex(0x00ffff); auraPropulsor.material.color.setHex(0x00aaff); propulsor.scale.z = 2; auraPropulsor.scale.z = 3;
            naveGroup.rotation.z = 0; naveGroup.rotation.x = 0; naveGroup.position.x = 0; naveGroup.position.y = -1;
            camera.fov = fovOriginal; camera.updateProjectionMatrix();
            if (lineasWarp) { camera.remove(lineasWarp); warpGeo.dispose(); warpMat.dispose(); lineasWarp = null; }
            mostrarRecuerdo(estrella);
        }
    }
    animacionViaje = requestAnimationFrame(pasoViaje);
}

// --- 8. ENVÍO DEL FORMULARIO Y SUBIDA ---
const formRecuerdo = document.getElementById('recuerdo-form');
formRecuerdo.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btnGuardar = document.getElementById('btn-guardar'); const textoOriginalBtn = btnGuardar.innerText;
    btnGuardar.innerText = "Lanzando..."; btnGuardar.disabled = true;
    
    try {
        const archivosFisicos = document.getElementById('imagen').files;
        if (archivosFisicos.length === 0) throw new Error("Selecciona una foto espacial.");

        const urlsImagenes = [];
        for (let i = 0; i < archivosFisicos.length; i++) {
            const arc = archivosFisicos[i]; const nom = `${Date.now()}_${i}_${arc.name.replace(/\s+/g, '_')}`;
            const { error: err1 } = await supabase.storage.from('imagenes-recuerdos').upload(nom, arc);
            if (err1) throw err1;
            const { data: urlD } = supabase.storage.from('imagenes-recuerdos').getPublicUrl(nom);
            urlsImagenes.push(urlD.publicUrl);
        }

        const orbita = {
            titulo: document.getElementById('titulo').value, fecha: document.getElementById('fecha').value,
            descripcion: document.getElementById('descripcion').value, imagenes: urlsImagenes,
            radio: Math.random() * 55 + 15, velocidad: 0.0015 + Math.random() * 0.016, angulo: Math.random() * Math.PI * 2, altura: (Math.random() - 0.5) * 8
        };

        const { data: insData, error: err2 } = await supabase.from('recuerdos').insert([orbita]).select();
        if (err2) throw err2;
        if (insData && insData[0]) inyectarEstrellaEnEscena(insData[0], true);
        
        aplicarPulsoNucleo(); formRecuerdo.reset(); modalForm.classList.add('oculto');
    } catch (err) { alert("Fallo: " + err.message); } 
    finally { btnGuardar.innerText = textoOriginalBtn; btnGuardar.disabled = false; }
});

window.addEventListener('resize', () => { camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix(); renderer.setSize(window.innerWidth, window.innerHeight); });

// --- 9. RENDER LOOP ---
const reloj = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);
    const tiempo = reloj.getElapsedTime();

    // Animación avanzada del Núcleo
    nucleo.rotation.y = tiempo * 0.15;
    corona.rotation.y = -tiempo * 0.1; corona.rotation.x = tiempo * 0.05;
    plasma.rotation.z = tiempo * 0.12;
    
    // El núcleo respira (escala sube y baja)
    const scalePulse = 1 + Math.sin(tiempo * 1.5) * 0.03;
    nucleoGroup.scale.set(scalePulse, scalePulse, scalePulse);

    dustRing.rotation.y = tiempo * 0.015; dustRing2.rotation.y = tiempo * 0.01;
    
    if (!animacionViaje && naveGroup) {
        naveGroup.position.y = -1 + Math.sin(tiempo * 2) * 0.05; naveGroup.rotation.z = Math.sin(tiempo * 1.5) * 0.02;
    }
    
    for (let i = estrellasEnAnimacion.length - 1; i >= 0; i--) {
        const strGrp = estrellasEnAnimacion[i];
        if (strGrp.enAnimacionLlegada) {
            strGrp.progresoLlegada += strGrp.velocidadLlegada;
            if (strGrp.progresoLlegada >= 1) {
                strGrp.position.set(strGrp.posicionFinal.x, strGrp.posicionFinal.y, strGrp.posicionFinal.z);
                strGrp.enAnimacionLlegada = false; estrellasEnAnimacion.splice(i, 1);
            } else {
                const t = strGrp.progresoLlegada; const easeT = 1 - Math.pow(1 - t, 3);
                const aIni = Math.atan2(strGrp.position.z, strGrp.position.x); const rIni = Math.hypot(strGrp.position.x, strGrp.position.z);
                const aAct = aIni + (strGrp.datosOrbita.angulo - aIni) * easeT; const rAct = rIni + (strGrp.datosOrbita.radio - rIni) * easeT;
                strGrp.position.x = Math.cos(aAct) * rAct; strGrp.position.z = Math.sin(aAct) * rAct;
                strGrp.position.y = strGrp.position.y + (strGrp.posicionFinal.y - strGrp.position.y) * 0.08;
                const scale = 0.5 + t * 0.8; strGrp.scale.set(scale, scale, scale);
            }
        }
    }
    
    estrellasDeRecuerdos.forEach((strGrp) => {
        if (strGrp.enAnimacionLlegada) return;
        strGrp.datosOrbita.angulo += strGrp.datosOrbita.velocidad;
        strGrp.position.x = Math.cos(strGrp.datosOrbita.angulo) * strGrp.datosOrbita.radio;
        strGrp.position.z = Math.sin(strGrp.datosOrbita.angulo) * strGrp.datosOrbita.radio;
        strGrp.position.y = strGrp.datosOrbita.altura + Math.sin(tiempo * 0.7 + strGrp.datosOrbita.offsetY) * 0.6;
        
        // Rotar las capas internas de cada estrella
        strGrp.elementosRotatorios.estrella.rotation.y += strGrp.datosOrbita.rotationSpeed * 2;
        strGrp.elementosRotatorios.aura.rotation.x -= strGrp.datosOrbita.rotationSpeed;
        strGrp.elementosRotatorios.aura.rotation.y += strGrp.datosOrbita.rotationSpeed;
        
        if (hoveredStar !== strGrp) {
            strGrp.elementosRotatorios.estrella.material.emissiveIntensity = 0.8 + Math.sin(tiempo * strGrp.datosOrbita.twinkleSpeed + strGrp.datosOrbita.radio) * 0.4;
        }
    });
    
    renderer.render(scene, camera);
}
animate();