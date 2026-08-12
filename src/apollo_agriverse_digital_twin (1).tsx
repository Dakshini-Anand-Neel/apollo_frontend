// Main React digital-twin implementation.
import React, { useRef, useEffect, useState, useMemo } from 'react';
import * as THREE from 'three';
import {
  Sun, CloudRain, Cloud, Beaker, Sprout, Map, RefreshCw, Play, Pause,
  PanelLeft, ZoomIn, Layers, Activity, AlertTriangle, ChevronRight, 
  Wind, Droplets, Leaf, Thermometer, BarChart3, Bell, Settings, CheckCircle2, FileText
} from 'lucide-react';
import { 
  LineChart, Line, ResponsiveContainer, YAxis, XAxis, Tooltip, 
  AreaChart, Area, CartesianGrid, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts';

const MAX_DAYS = 150;

const NAV_ITEMS = [
  { id: 'twin', label: 'Digital Twin', icon: Map },
  { id: 'weather', label: 'Weather Intelligence', icon: CloudRain },
  { id: 'soil', label: 'Intelligent Soil', icon: Layers },
  { id: 'lifecycle', label: 'Grape Lifecycle', icon: Sprout },
  { id: 'hydrogel', label: 'Intelligent Hydrogels', icon: Droplets },
  { id: 'mulch', label: 'Smart Mulching', icon: Leaf },
  { id: 'predictions', label: 'Predictions', icon: Activity },
  { id: 'recommendations', label: 'Recommendations', icon: CheckCircle2 },
  { id: 'simulation', label: 'Simulation', icon: Play },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'alerts', label: 'Alerts', icon: Bell },
  { id: 'reports', label: 'Reports', icon: FileText },
];

const MOCK_WEATHER_DATA = Array.from({ length: 7 }).map((_, i) => ({
  day: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i],
  rainfall: Math.random() * 15,
  temp: 22 + Math.random() * 12,
}));

export default function App() {
  const mountRef = useRef<HTMLDivElement>(null);

  const [activeTab, setActiveTab] = useState('twin');
  const [zoomLevel, setZoomLevel] = useState<0 | 1 | 2 | 3>(0); // 0: Farm, 1: Field, 2: Crop, 3: Soil
  const [weather, setWeather] = useState<'normal' | 'sun' | 'rain'>('normal');
  const [simulationDay, setSimulationDay] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showSidebar, setShowSidebar] = useState(true);
  const [showHudPanels, setShowHudPanels] = useState(true);
  const [showFormulaModal, setShowFormulaModal] = useState(false);

  // Simulation Data
  const [moistureHistory, setMoistureHistory] = useState<number[]>(() => Array(15).fill(60));
  const [gelHistory, setGelHistory] = useState<number[]>(() => Array(15).fill(80));
  const [simData, setSimData] = useState({
    yield: 0.0,
    diseaseRisk: 'Low',
    soilMoisture: 62.4,
    hydrogelEfficiency: 80,
    waterStress: 0.2,
    irrigationNeed: 'NOT REQUIRED',
  });

  // Use refs for the animation loop to read latest state without re-triggering useEffect
  const dayRef = useRef(simulationDay);
  const weatherRef = useRef(weather);
  const zoomRef = useRef(zoomLevel);
  const gelSatRef = useRef(simData.hydrogelEfficiency);

  useEffect(() => { dayRef.current = simulationDay; }, [simulationDay]);
  useEffect(() => { weatherRef.current = weather; }, [weather]);
  useEffect(() => { zoomRef.current = zoomLevel; }, [zoomLevel]);
  useEffect(() => { gelSatRef.current = simData.hydrogelEfficiency; }, [simData]);

  const chartData = useMemo(
    () => moistureHistory.map((m, i) => ({ day: `D-${15 - i}`, moisture: m, hydrogel: gelHistory[i] })),
    [moistureHistory, gelHistory]
  );

  // Day Simulation Loop
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isPlaying) {
      interval = setInterval(() => {
        setSimulationDay(prevDay => {
          const nextDay = prevDay >= MAX_DAYS ? 0 : prevDay + 1;
          
          setMoistureHistory(prev => {
            let change = -0.5;
            if (weatherRef.current === 'rain') change = 4;
            if (weatherRef.current === 'sun') change = -2;
            const next = Math.max(10, Math.min(100, prev[14] + change));

            setGelHistory(gPrev => {
              const gelNext = Math.min(100, next + 30);
              const stress = weatherRef.current === 'sun' && next < 40 ? 0.8 : 0.2;
              
              setSimData(s => ({
                ...s,
                soilMoisture: Number(next.toFixed(1)),
                hydrogelEfficiency: gelNext,
                waterStress: stress,
                yield: Number(((nextDay / MAX_DAYS) * 4.8).toFixed(1)),
                irrigationNeed: stress > 0.6 ? 'REQUIRED' : 'NOT REQUIRED',
                diseaseRisk: weatherRef.current === 'rain' && next > 80 ? 'High' : 'Low'
              }));

              return [...gPrev.slice(1), gelNext];
            });
            return [...prev.slice(1), next];
          });
          return nextDay;
        });
      }, 300); // Speed of simulation
    }
    return () => clearInterval(interval);
  }, [isPlaying]);

  useEffect(() => {
    if (!mountRef.current) return;

    // 1. Core Scene Setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x18324a);
    scene.fog = new THREE.FogExp2(0x18324a, 0.008);

    const camera = new THREE.PerspectiveCamera(50, mountRef.current.clientWidth / mountRef.current.clientHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.55;
    mountRef.current.appendChild(renderer.domElement);

    // Lighting
    const hemiLight = new THREE.HemisphereLight(0xb7dcff, 0x694323, 1.35);
    scene.add(hemiLight);
    const dirLight = new THREE.DirectionalLight(0xfff0c2, 3.1);
    dirLight.position.set(30, 40, -10);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    dirLight.shadow.camera.left = -40;
    dirLight.shadow.camera.right = 40;
    dirLight.shadow.camera.top = 40;
    dirLight.shadow.camera.bottom = -40;
    scene.add(dirLight);

    const blueFill = new THREE.PointLight(0x38bdf8, 2.4, 100);
    blueFill.position.set(-20, 10, 20);
    scene.add(blueFill);

    // Rain System
    const rainCount = 4000;
    const rainGeo = new THREE.BufferGeometry();
    const rainPos = new Float32Array(rainCount * 6);
    for(let i=0; i<rainCount; i++) {
        const x = (Math.random() - 0.5) * 100;
        const y = Math.random() * 80 - 10;
        const z = (Math.random() - 0.5) * 100;
        rainPos[i*6] = x; rainPos[i*6+1] = y; rainPos[i*6+2] = z;
        rainPos[i*6+3] = x; rainPos[i*6+4] = y - 1.5; rainPos[i*6+5] = z;
    }
    rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
    const rainMat = new THREE.LineBasicMaterial({ color: 0xaaddff, transparent: true, opacity: 0.0 });
    const rainSystem = new THREE.LineSegments(rainGeo, rainMat);
    scene.add(rainSystem);

    // Groups
    const macroGroup = new THREE.Group();
    const mesoGroup = new THREE.Group();
    const microGroup = new THREE.Group();
    scene.add(macroGroup);
    scene.add(mesoGroup);
    scene.add(microGroup);

    const terrainSize = 80;
    const terrainGeo = new THREE.PlaneGeometry(terrainSize, terrainSize, 128, 128);
    const posAttribute = terrainGeo.attributes.position;
    const furrowFreq = 1.5;
    for (let i = 0; i < posAttribute.count; i++) {
        const x = posAttribute.getX(i);
        const y = posAttribute.getY(i);
        const ridge = Math.sin(x * furrowFreq) * 0.3;
        const noise = Math.sin(x * 0.5 + y * 0.8) * 0.15 + Math.cos(y * 1.2) * 0.1;
        posAttribute.setZ(i, ridge + noise);
    }
    terrainGeo.computeVertexNormals();
    
    // Translucent soil to see underground hydrogels
    const terrainMat = new THREE.MeshPhysicalMaterial({ 
      color: 0x69452a,
      roughness: 0.92,
      transparent: false
    });
    const terrain = new THREE.Mesh(terrainGeo, terrainMat);
    terrain.rotation.x = -Math.PI / 2;
    terrain.receiveShadow = true;
    macroGroup.add(terrain);

    const woodMat = new THREE.MeshStandardMaterial({ color: 0x3E2723, roughness: 0.9 });
    const mulchFilmMat = new THREE.MeshPhysicalMaterial({ color: 0x43514b, roughness: 0.55, clearcoat: 0.25, side: THREE.DoubleSide });
    
    const rowCount = 18;
    const plantsPerRow = 40;
    const cropAnimData: any[] = [];
    const farmPlants: { x: number; y: number; z: number; phase: number }[] = [];

    // Organic Leaf Canopy (Instanced)
    const leafShapeGeo = new THREE.PlaneGeometry(0.8, 0.8);
    leafShapeGeo.translate(0, 0.4, 0); // Rotate from base
    // Curve the leaf
    const lPos = leafShapeGeo.attributes.position;
    for(let i=0; i<lPos.count; i++) {
      lPos.setZ(i, Math.sin(lPos.getY(i) * Math.PI) * 0.2);
    }
    leafShapeGeo.computeVertexNormals();

    const canopyMat = new THREE.MeshPhysicalMaterial({ 
      color: 0x16a34a, emissive: 0x064e3b, emissiveIntensity: 0.1, 
      roughness: 0.4, clearcoat: 0.1, side: THREE.DoubleSide
    });
    // Tens of thousands of leaves for a realistic canopy
    const instancedCanopy = new THREE.InstancedMesh(leafShapeGeo, canopyMat, rowCount * plantsPerRow * 15);
    instancedCanopy.castShadow = true;
    
    let leafIdx = 0;
    const dummy = new THREE.Object3D();

    for(let r=0; r<rowCount; r++){
        const n = r - (rowCount/2);
        const baseX = (Math.PI/2 + 2*Math.PI*n) / furrowFreq;
        
        // 1. Mulch Strip hugging the furrow
        const stripGeo = new THREE.PlaneGeometry(1.2, terrainSize, 4, 64);
        stripGeo.rotateX(-Math.PI/2);
        const stripPos = stripGeo.attributes.position;
        for(let i=0; i<stripPos.count; i++) {
            let x = stripPos.getX(i) + baseX;
            let z = stripPos.getZ(i);
            const ridge = Math.sin(x * furrowFreq) * 0.3;
            const noise = Math.sin(x * 0.5 + z * 0.8) * 0.15 + Math.cos(z * 1.2) * 0.1;
            const arch = Math.cos((stripPos.getX(i) / 1.2) * Math.PI) * 0.1; 
            stripPos.setY(i, ridge + noise + arch + 0.05);
            stripPos.setX(i, stripPos.getX(i));
        }
        stripGeo.computeVertexNormals();
        const strip = new THREE.Mesh(stripGeo, mulchFilmMat);
        strip.position.x = baseX;
        strip.receiveShadow = true;
        macroGroup.add(strip);

        // 2. Trellis Posts
        for(let z=-35; z<=35; z+=7) {
            const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.5), woodMat);
            post.position.set(baseX, 1.2, z);
            post.castShadow = true;
            macroGroup.add(post);
        }

        // 3. Canopy Leaves
        for (let p = 0; p < plantsPerRow; p++) {
            const z = -35 + (p * 1.7) + (Math.random() * 0.3);
            const baseY = 1.8; // Trellis height
            farmPlants.push({ x: baseX, y: 0.35, z, phase: Math.random() * Math.PI * 2 });
            
            cropAnimData.push({ x: baseX, y: baseY, z, phase: Math.random() * Math.PI, id: leafIdx, count: 15 });
            
            for(let l=0; l<15; l++) {
              // Create a cluster of leaves mimicking a vine
              const lx = baseX + (Math.random()-0.5)*1.2;
              const ly = baseY + (Math.random()-0.5)*0.8;
              const lz = z + (Math.random()-0.5)*1.5;
              
              dummy.position.set(lx, ly, lz);
              dummy.rotation.set(Math.random()*Math.PI, Math.random()*Math.PI, Math.random()*0.5);
              const scale = 0.5 + Math.random() * 0.5;
              dummy.scale.setScalar(scale);
              dummy.updateMatrix();
              instancedCanopy.setMatrixAt(leafIdx, dummy.matrix);
              leafIdx++;
            }
        }
    }
    macroGroup.add(instancedCanopy);

    // Clear, stage-specific farm crops. These are visible from the Farm view,
    // not only when the viewer switches to the close Crop view.
    const plantCount = farmPlants.length;
    const seedInstances = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.3, 12, 12),
      new THREE.MeshStandardMaterial({ color: 0xc57a39, emissive: 0x49220c, emissiveIntensity: 0.3, roughness: 0.65 }),
      plantCount
    );
    const stemInstances = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.08, 0.12, 1.4, 8),
      new THREE.MeshStandardMaterial({ color: 0x317a3a, roughness: 0.7 }),
      plantCount
    );
    const flowerInstances = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.26, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0xfff0a6, emissive: 0x8a5a00, emissiveIntensity: 0.8 }),
      plantCount * 3
    );
    const grapeInstances = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.22, 12, 12),
      new THREE.MeshPhysicalMaterial({ color: 0x6d28d9, emissive: 0x25064f, emissiveIntensity: 0.35, roughness: 0.22, clearcoat: 0.75 }),
      plantCount * 7
    );
    [seedInstances, stemInstances, flowerInstances, grapeInstances].forEach((mesh) => {
      mesh.castShadow = true;
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      macroGroup.add(mesh);
    });

    const farmGelCount = 12000;
    const farmGelGeo = new THREE.SphereGeometry(0.12, 8, 8);
    const farmGelMat = new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 1.5,
        transparent: true, opacity: 0.85
    });
    const farmGels = new THREE.InstancedMesh(farmGelGeo, farmGelMat, farmGelCount);
    // Underground gel particles obscure the crop canopy at farm distance.
    farmGels.visible = false;
    let gelCount = 0;
    const farmGelData: any[] = [];

    for(let r=0; r<rowCount; r++) {
        const n = r - (rowCount/2);
        const baseX = (Math.PI/2 + 2*Math.PI*n) / furrowFreq;
        for(let z=-38; z<=38; z+=0.5) { 
            if (gelCount >= farmGelCount) break;
            if (Math.random() > 0.6) continue; 

            const px = baseX + (Math.random() - 0.5) * 1.2; 
            const py = -0.2 - Math.random() * 2.0; 
            const pz = z + (Math.random() - 0.5) * 1.2;

            const baseScale = 0.3 + Math.random() * 0.7;
            farmGelData.push({ px, py, pz, baseScale, phase: Math.random() * Math.PI * 2 });

            dummy.position.set(px, py, pz);
            dummy.scale.setScalar(baseScale);
            dummy.updateMatrix();
            farmGels.setMatrixAt(gelCount, dummy.matrix);
            gelCount++;
        }
    }
    macroGroup.add(farmGels);

    const stemCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.08, 1, -0.05),
        new THREE.Vector3(-0.04, 2.0, 0.08), new THREE.Vector3(0, 3, 0)
    ]);
    const mesoStem = new THREE.Mesh(new THREE.TubeGeometry(stemCurve, 32, 0.08, 12, false), woodMat);
    mesoStem.castShadow = true;
    mesoGroup.add(mesoStem);
    
    // Trellis wires
    const wireMat = new THREE.MeshStandardMaterial({color: 0x888888, roughness: 0.4});
    const wire1 = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 10), wireMat);
    wire1.rotation.x = Math.PI/2; wire1.position.set(0.6, 2.2, 0); mesoGroup.add(wire1);
    const wire2 = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 10), wireMat);
    wire2.rotation.x = Math.PI/2; wire2.position.set(-0.6, 2.2, 0); mesoGroup.add(wire2);

    const mesoLeafMat = new THREE.MeshPhysicalMaterial({ color: 0x15803d, roughness: 0.35, clearcoat: 0.6, side: THREE.DoubleSide });
    const mesoLeaves: { mesh: THREE.Mesh, baseRotX: number, phase: number }[] = [];
    
    // Detailed leaves attached to wires
    for(let i=0; i<30; i++) {
        const leaf = new THREE.Mesh(leafShapeGeo, mesoLeafMat);
        leaf.position.set((Math.random()-0.5)*2.0, 2.2 + (Math.random()-0.5)*0.5, (Math.random()-0.5)*4.0);
        leaf.rotation.set(Math.random()*Math.PI, Math.random()*Math.PI, 0);
        leaf.castShadow = true;
        mesoGroup.add(leaf);
        mesoLeaves.push({ mesh: leaf, baseRotX: leaf.rotation.x, phase: i });
    }

    const mesoSeed = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 16, 16),
        new THREE.MeshPhysicalMaterial({ color: 0x7c4a21, roughness: 0.75 })
    );
    mesoSeed.position.set(0, 0.12, 0);
    mesoGroup.add(mesoSeed);

    const flowerPetalMat = new THREE.MeshStandardMaterial({ color: 0xfff3b0, emissive: 0x5b4b10, emissiveIntensity: 0.25, side: THREE.DoubleSide });
    const flowerCenterMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0x713f12, emissiveIntensity: 0.4 });
    const mesoFlowers = new THREE.Group();
    for(let i=0; i<40; i++) {
        const bloom = new THREE.Group();
        for(let petalIndex=0; petalIndex<5; petalIndex++) {
            const petal = new THREE.Mesh(new THREE.CircleGeometry(0.065, 10), flowerPetalMat);
            const angle = petalIndex * Math.PI * 2 / 5;
            petal.position.set(Math.cos(angle) * 0.07, Math.sin(angle) * 0.07, 0);
            bloom.add(petal);
        }
        bloom.add(new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), flowerCenterMat));
        bloom.position.set((Math.random()-0.5)*2, 2.2 + (Math.random()-0.5)*0.7, (Math.random()-0.5)*4);
        mesoFlowers.add(bloom);
    }
    mesoGroup.add(mesoFlowers);

    // Grapes (Fruiting)
    const grapeMat = new THREE.MeshPhysicalMaterial({ color: 0x16a34a, roughness: 0.1, clearcoat: 0.5 });
    const mesoGrapes = new THREE.Group();
    mesoGrapes.position.set(0, 1.8, 0);
    for(let c=0; c<4; c++) {
        const clusterX = (Math.random()-0.5)*0.8;
        const clusterZ = (Math.random()-0.5)*1.5;
        for(let g=0; g<30; g++) {
            const grape = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 16), grapeMat);
            const yDrop = -(g*0.04);
            const radius = (1 - (g/30)) * 0.18; // Cone shape
            const angle = g * 2.4;
            grape.position.set(clusterX + Math.cos(angle)*radius, yDrop, clusterZ + Math.sin(angle)*radius);
            mesoGrapes.add(grape);
        }
    }
    mesoGroup.add(mesoGrapes);

    const dirtMat = new THREE.MeshStandardMaterial({ color: 0x3d2817, roughness: 1, transparent: true, opacity: 0.35, depthWrite: false });
    
    const blockGeo = new THREE.BoxGeometry(6, 4, 6);
    const blockEdges = new THREE.LineSegments(new THREE.EdgesGeometry(blockGeo), new THREE.LineBasicMaterial({ color: 0x8b5a2b, opacity: 0.5, transparent: true }));
    blockEdges.position.set(0, -2, 0);
    microGroup.add(blockEdges);

    const blockMesh = new THREE.Mesh(blockGeo, dirtMat);
    blockMesh.position.set(0, -2, 0);
    microGroup.add(blockMesh);

    // Top Mulch Grid
    const topMesh = new THREE.Mesh(new THREE.BoxGeometry(6, 0.05, 6), new THREE.MeshPhysicalMaterial({ color: 0x0a0a0a, clearcoat: 1.0 }));
    microGroup.add(topMesh);
    const sensorGrid = new THREE.GridHelper(6, 15, 0x06b6d4, 0x06b6d4);
    sensorGrid.position.y = 0.03;
    microGroup.add(sensorGrid);

    // Roots
    const rootMat = new THREE.MeshStandardMaterial({ color: 0xb99976, roughness: 0.9 });
    for(let r=0; r<10; r++) {
        const points = [];
        let cx = (Math.random() - 0.5) * 2.0; let cy = -0.1; let cz = (Math.random() - 0.5) * 2.0;
        points.push(new THREE.Vector3(cx, cy, cz));
        for(let p=0; p<5; p++) {
            cx += (Math.random() - 0.5) * 1.5; cy -= 0.5 + Math.random() * 0.5; cz += (Math.random() - 0.5) * 1.5;
            cx = Math.max(-2.5, Math.min(2.5, cx)); cz = Math.max(-2.5, Math.min(2.5, cz));
            points.push(new THREE.Vector3(cx, cy, cz));
        }
        microGroup.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 20, 0.03, 8, false), rootMat));
    }

    // Micro Hydrogels
    const gels: any[] = [];
    const gelMat = new THREE.MeshPhysicalMaterial({ color: 0x3b82f6, emissive: 0x1d4ed8, emissiveIntensity: 0.6, transparent: true, opacity: 0.9, clearcoat: 1.0 });
    for(let i=0; i<40; i++) {
        const gel = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 16), gelMat);
        gel.position.set((Math.random() - 0.5) * 4.5, -(Math.random() * 3.5) - 0.4, (Math.random() - 0.5) * 4.5);
        microGroup.add(gel);
        gels.push({ mesh: gel, baseScale: 0.5 + Math.random() * 0.8, phase: Math.random() * Math.PI * 2 });
    }
    const hydrogelLight = new THREE.PointLight(0x38bdf8, 5, 12);
    hydrogelLight.position.set(1.5, 1.5, 3);
    microGroup.add(hydrogelLight);

    const views = {
        0: { pos: new THREE.Vector3(35, 25, 35), look: new THREE.Vector3(0, 0, 0) }, // Farm
        1: { pos: new THREE.Vector3(8, 6, 9), look: new THREE.Vector3(-4, 1, -4) },  // Field
        2: { pos: new THREE.Vector3(0, 3, 6), look: new THREE.Vector3(0, 1.5, 0) },    // Crop
        3: { pos: new THREE.Vector3(0, -1.5, 7), look: new THREE.Vector3(0, -2, 0) }   // Soil
    };

    let animationId: number;
    const clock = new THREE.Clock();
    const currentLook = new THREE.Vector3(0,0,0);

    const animate = () => {
        animationId = requestAnimationFrame(animate);
        const time = clock.getElapsedTime();

        // Smooth Camera Lerp
        const targetView = views[zoomRef.current];
        camera.position.lerp(targetView.pos, 0.05);
        currentLook.lerp(targetView.look, 0.05);
        camera.lookAt(currentLook);

        macroGroup.visible = zoomRef.current <= 1;
        mesoGroup.visible = zoomRef.current === 2;
        microGroup.visible = zoomRef.current === 3;

        // Weather Physics
        const w = weatherRef.current;
        if(w === 'rain') {
            rainMat.opacity = 0.5;
            scene.background = new THREE.Color(0x1a2436);
            scene.fog!.color.setHex(0x1a2436);
            terrainMat.clearcoat = 1.0; 

            const rPos = rainSystem.geometry.attributes.position.array as Float32Array;
            for(let i=0; i<rainCount; i++) {
                rPos[i*6 + 1] -= 2.0; rPos[i*6 + 4] -= 2.0;
                if(rPos[i*6 + 1] < -5) { rPos[i*6 + 1] += 80; rPos[i*6 + 4] += 80; }
            }
            rainSystem.geometry.attributes.position.needsUpdate = true;
        } else if (w === 'sun') {
            rainMat.opacity = 0;
            scene.background = new THREE.Color(0x284b64);
            scene.fog!.color.setHex(0x284b64);
            terrainMat.clearcoat = 0.0;
        } else {
            rainMat.opacity = 0;
            scene.background = new THREE.Color(0x18324a);
            scene.fog!.color.setHex(0x18324a);
            terrainMat.clearcoat = 0.15;
        }

        // 0 seed, 15 vegetative, 45 flowering, 65 fruit set,
        // 95 berry development, 120 ripening, 150 harvest.
        const day = dayRef.current;
        const canopyScale = day < 15 ? 0 : Math.min(1, (day - 15) / 30);
        
        // Update Macro Canopy
        if(macroGroup.visible) {
            const seedVisible = day < 15;
            const vegetation = day < 15 ? 0 : Math.min(1, (day - 15) / 30);
            const flowersVisible = day >= 45 && day < 65;
            const fruitScale = day < 65 ? 0 : Math.max(0.25, Math.min(1, (day - 65) / 30));
            let flowerIndex = 0;
            let grapeIndex = 0;

            farmPlants.forEach((plant, plantIndex) => {
              dummy.position.set(plant.x, plant.y, plant.z);
              dummy.scale.setScalar(seedVisible ? 1 + Math.min(day, 14) * 0.025 : 0.001);
              dummy.updateMatrix();
              seedInstances.setMatrixAt(plantIndex, dummy.matrix);

              dummy.position.set(plant.x, plant.y + 0.5 * vegetation, plant.z);
              dummy.scale.set(vegetation, vegetation, vegetation);
              dummy.updateMatrix();
              stemInstances.setMatrixAt(plantIndex, dummy.matrix);

              for (let bloom = 0; bloom < 3; bloom++) {
                const bloomAngle = bloom * Math.PI * 2 / 3 + plant.phase;
                dummy.position.set(plant.x + Math.cos(bloomAngle) * 0.38, 1.95, plant.z + Math.sin(bloomAngle) * 0.38);
                dummy.scale.setScalar(flowersVisible ? 1 : 0.001);
                dummy.updateMatrix();
                flowerInstances.setMatrixAt(flowerIndex++, dummy.matrix);
              }

              for (let grape = 0; grape < 7; grape++) {
                const angle = grape * 2.4 + plant.phase;
                const radius = 0.28 * (1 - grape / 9);
                dummy.position.set(plant.x + Math.cos(angle) * radius, 1.85 - grape * 0.14, plant.z + Math.sin(angle) * radius);
                dummy.scale.setScalar(fruitScale);
                dummy.updateMatrix();
                grapeInstances.setMatrixAt(grapeIndex++, dummy.matrix);
              }
            });
            seedInstances.instanceMatrix.needsUpdate = true;
            stemInstances.instanceMatrix.needsUpdate = true;
            flowerInstances.instanceMatrix.needsUpdate = true;
            grapeInstances.instanceMatrix.needsUpdate = true;
            grapeInstances.material.color.setHex(day >= 120 ? 0x4c1d95 : 0x65a30d);

            let idx = 0;
            for(let i=0; i<cropAnimData.length; i++) {
                const d = cropAnimData[i];
                for(let l=0; l<d.count; l++) {
                  // Retrieve original transform, apply scale
                  instancedCanopy.getMatrixAt(idx, dummy.matrix);
                  dummy.matrix.decompose(dummy.position, dummy.quaternion, dummy.scale);
                  dummy.scale.setScalar(canopyScale * 0.7); // Base leaf size
                  dummy.updateMatrix();
                  instancedCanopy.setMatrixAt(idx, dummy.matrix);
                  
                  // Color changing at Harvest
                  if (day >= 120) {
                      const prog = Math.min(1, (day - 120) / 30);
                      const c = new THREE.Color(0x16a34a).lerp(new THREE.Color(0xca8a04), prog * 0.7);
                      instancedCanopy.setColorAt(idx, c);
                  } else {
                      instancedCanopy.setColorAt(idx, new THREE.Color(0x16a34a));
                  }
                  idx++;
                }
            }
            instancedCanopy.instanceMatrix.needsUpdate = true;
            if(instancedCanopy.instanceColor) instancedCanopy.instanceColor.needsUpdate = true;
            
            // Pulse Farm Hydrogels
            const gelMult = Math.max(0.3, gelSatRef.current / 80);
            for(let i=0; i<gelCount; i++) {
                const d = farmGelData[i];
                const s = d.baseScale * gelMult;
                dummy.position.set(d.px, d.py, d.pz);
                dummy.scale.setScalar(s);
                dummy.updateMatrix();
                farmGels.setMatrixAt(i, dummy.matrix);
            }
            farmGels.instanceMatrix.needsUpdate = true;
        }

        // Update Meso Vine
        if(mesoGroup.visible) {
            mesoSeed.visible = day < 15;
            mesoSeed.scale.setScalar(0.8 + Math.min(day, 14) * 0.025);
            const mesoScale = day < 15 ? 0 : Math.min(1, (day - 15) / 30);
            mesoStem.scale.set(1, mesoScale, 1);
            mesoLeaves.forEach(l => {
                l.mesh.scale.setScalar(canopyScale);
                l.mesh.rotation.x = l.baseRotX + Math.sin(time * 2.5 + l.phase) * 0.08;
                if (day > 110) {
                    const prog = Math.min(1, (day - 110) / 20);
                    (l.mesh.material as THREE.MeshPhysicalMaterial).color.lerpColors(new THREE.Color(0x15803d), new THREE.Color(0xca8a04), prog * 0.05);
                } else {
                   (l.mesh.material as THREE.MeshPhysicalMaterial).color.setHex(0x15803d);
                }
            });

            mesoFlowers.visible = day >= 45 && day < 65;
            mesoFlowers.scale.setScalar(Math.min(1, Math.max(0.1, (day - 45) / 10)));

            if (day < 65) {
                mesoGrapes.visible = false;
            } else {
                mesoGrapes.visible = true;
                mesoGrapes.scale.setScalar(Math.max(0.2, Math.min(1, (day - 65) / 30)));
                if (day >= 120) {
                    const prog = Math.min(1, (day - 120) / 30);
                    grapeMat.color.lerpColors(new THREE.Color(0x16a34a), new THREE.Color(0x4c1d95), prog);
                } else {
                    grapeMat.color.setHex(0x16a34a);
                }
            }
        }

        if(microGroup.visible) {
             const gelMult = Math.max(0.3, gelSatRef.current / 80);
             gels.forEach((g) => {
                g.mesh.position.y += Math.sin(time * 1.5 + g.phase) * 0.002;
                const s = g.baseScale * gelMult + (Math.sin(time * 4 + g.phase) * 0.08);
                g.mesh.scale.setScalar(s);
            });
        }

        renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
        if (!mountRef.current) return;
        camera.aspect = mountRef.current.clientWidth / mountRef.current.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
        cancelAnimationFrame(animationId);
        window.removeEventListener('resize', handleResize);
        if (mountRef.current) mountRef.current.innerHTML = '';
        renderer.dispose();
    };
  }, []);

  const getLifecycleStage = () => {
    if (simulationDay < 15) return { stage: 'Germination', color: 'text-emerald-300', desc: 'Seed-only emergence.' };
    if (simulationDay < 45) return { stage: 'Vegetative Growth', color: 'text-emerald-400', desc: 'Stem and foliage expansion.' };
    if (simulationDay < 65) return { stage: 'Flowering', color: 'text-yellow-200', desc: 'Flower clusters are visible.' };
    if (simulationDay < 95) return { stage: 'Fruit Set', color: 'text-lime-400', desc: 'Young grape clusters appear.' };
    if (simulationDay < 120) return { stage: 'Berry Development', color: 'text-green-500', desc: 'Grapes increase in size.' };
    if (simulationDay < 150) return { stage: 'Ripening', color: 'text-purple-400', desc: 'Grapes develop their purple color.' };
    return { stage: 'Harvest', color: 'text-amber-300', desc: 'Ripe grapes are ready for harvest.' };
  };
  const currentStage = getLifecycleStage();

  return (
    <div className="flex h-screen w-screen bg-[#040d1a] text-slate-200 font-sans overflow-hidden">
      
      {/* 1. SIDEBAR NAVIGATION */}
      {showSidebar && (
        <aside className="w-64 bg-[#081D3A]/95 border-r border-slate-800 flex flex-col z-40 shrink-0">
          <div className="p-4 border-b border-slate-800 flex items-center gap-3">
            <div className="w-8 h-8 rounded bg-[#CFB53B]/20 border border-[#CFB53B] flex items-center justify-center text-[#CFB53B] font-bold">A</div>
            <div>
              <h1 className="font-bold text-white text-sm">APOLLO AGRIVERSE</h1>
              <p className="text-[9px] text-emerald-400 uppercase tracking-widest flex items-center gap-1">
                 <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Simulation Mode
              </p>
            </div>
          </div>
          <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-1">
            {NAV_ITEMS.map(item => (
              <button 
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  if (item.id === 'twin') setZoomLevel(0);
                }}
                className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all text-left ${
                  activeTab === item.id 
                    ? 'bg-gradient-to-r from-emerald-500/20 to-transparent border-l-2 border-emerald-400 text-white' 
                    : 'text-slate-400 hover:bg-white/5 hover:text-white border-l-2 border-transparent'
                }`}
              >
                <item.icon size={18} className={activeTab === item.id ? 'text-emerald-400' : ''} />
                <span className="text-sm font-medium">{item.label}</span>
              </button>
            ))}
          </nav>
        </aside>
      )}

      {/* 2. MAIN CONTENT AREA */}
      <main className="flex-1 relative flex flex-col min-w-0">
        
        {/* Top Header */}
        <header className="absolute top-0 w-full h-16 bg-gradient-to-b from-[#040d1a] to-transparent z-30 flex items-center justify-between px-6 pointer-events-none">
           <button type="button" onClick={() => setShowSidebar(!showSidebar)} className="pointer-events-auto flex items-center gap-2 p-2 glass-panel rounded-lg text-slate-300 hover:text-white transition" title={showSidebar ? 'Hide panels' : 'Show panels'}>
             <PanelLeft size={18}/>
             <span className="text-[10px] font-bold uppercase tracking-wider">{showSidebar ? 'Hide panels' : 'Show panels'}</span>
           </button>
           <div className="flex gap-6 text-xs font-mono font-bold">
             <div className="flex items-center gap-2"><Thermometer size={14} className="text-orange-400"/> 28°C</div>
             <div className="flex items-center gap-2"><CloudRain size={14} className="text-blue-400"/> 12 mm</div>
             <div className="flex items-center gap-2"><Wind size={14} className="text-cyan-400"/> 18 km/h</div>
             <div className="px-3 py-1 bg-white/10 rounded-full">{new Date('2026-08-11').toLocaleDateString()}</div>
           </div>
           <button
             type="button"
             onClick={() => setShowHudPanels((visible) => !visible)}
             className="pointer-events-auto rounded-lg border border-white/10 bg-[#07101d]/90 px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-300 hover:text-emerald-300"
           >
             {showHudPanels ? 'Hide dashboard' : 'Show dashboard'}
           </button>
        </header>

        {/* 3D CANVAS - Always behind the panels */}
        <div ref={mountRef} className="absolute inset-0 cursor-crosshair z-0 bg-[#040d1a]" />
        
        <style>{`
          .glass-panel {
            background: rgba(8, 29, 58, 0.85);
            backdrop-filter: blur(12px);
            border: 1px solid rgba(255, 255, 255, 0.1);
            box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.5);
          }
          .progress-bar-bg { background: rgba(255,255,255,0.1); border-radius: 9999px; height: 6px; overflow: hidden; }
          .progress-bar-fill { height: 100%; transition: width 0.3s ease; }
          .no-scrollbar::-webkit-scrollbar { display: none; }
        `}</style>

        {/* --- TAB CONTENT OVERLAYS --- */}
        
        {/* A. DIGITAL TWIN (Default) */}
        {activeTab === 'twin' && (
          <div className="absolute inset-0 z-10 flex flex-col p-6 pt-20 pointer-events-auto">
              
              {showHudPanels && <div className="flex justify-between items-start">
                 {/* Left Floating Info */}
                 <div className="glass-panel p-5 rounded-xl w-72 pointer-events-auto animate-fade-in">
                    <h3 className="text-xs text-slate-400 uppercase tracking-widest font-bold mb-4">Farm Summary</h3>
                    <div className="space-y-3 text-sm">
                        <div className="flex justify-between border-b border-slate-800 pb-2"><span className="text-slate-400">Total Area</span><span className="text-white font-mono">25.6 Acres</span></div>
                        <div className="flex justify-between border-b border-slate-800 pb-2"><span className="text-slate-400">Total Plants</span><span className="text-white font-mono">4,320</span></div>
                        <div className="flex justify-between border-b border-slate-800 pb-2"><span className="text-slate-400">Avg Soil Moisture</span><span className="text-emerald-400 font-mono">{simData.soilMoisture}%</span></div>
                        <div className="flex justify-between border-b border-slate-800 pb-2"><span className="text-slate-400">Crop Health</span><span className="text-white font-mono">87%</span></div>
                        <div className="flex justify-between"><span className="text-slate-400">Irrigation Status</span><span className="text-emerald-400">Optimal</span></div>
                    </div>
                 </div>

                 {/* Right Floating Info */}
                 <div className="glass-panel p-5 rounded-xl w-72 pointer-events-auto flex flex-col gap-4 animate-fade-in">
                    <div className="flex justify-between items-center">
                       <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Weather Control</span>
                    </div>
                    <div className="flex gap-2">
                        <button type="button" onClick={() => setWeather('sun')} className={`flex-1 p-2 rounded text-[10px] font-mono transition shadow-lg flex items-center justify-center gap-1 ${weather === 'sun' ? 'bg-orange-500/30 border-orange-500 text-orange-400 shadow-[0_0_10px_rgba(249,115,22,0.5)]' : 'bg-white/5 border-transparent text-slate-400 hover:text-white'}`}><Sun size={12}/> SUN</button>
                        <button type="button" onClick={() => setWeather('normal')} className={`flex-1 p-2 rounded text-[10px] font-mono transition shadow-lg flex items-center justify-center gap-1 ${weather === 'normal' ? 'bg-slate-500/30 border-white text-white' : 'bg-white/5 border-transparent text-slate-400 hover:text-white'}`}><Cloud size={12}/> NORM</button>
                        <button type="button" onClick={() => setWeather('rain')} className={`flex-1 p-2 rounded text-[10px] font-mono transition shadow-lg flex items-center justify-center gap-1 ${weather === 'rain' ? 'bg-blue-500/30 border-blue-500 text-blue-400 shadow-[0_0_10px_rgba(59,130,246,0.5)]' : 'bg-white/5 border-transparent text-slate-400 hover:text-white'}`}><CloudRain size={12}/> RAIN</button>
                    </div>

                    <div className="mt-4 pt-4 border-t border-white/10">
                       <h3 className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider mb-3">ML Predictions</h3>
                       <div className="space-y-4 text-xs font-mono">
                         <div>
                           <div className="flex justify-between text-slate-300 mb-1"><span>Expected Yield</span><span>{simData.yield.toFixed(1)} t/ac</span></div>
                           <div className="progress-bar-bg"><div className="progress-bar-fill bg-emerald-400" style={{ width: `${(simData.yield / 5) * 100}%` }} /></div>
                         </div>
                         <div>
                           <div className="flex justify-between text-slate-300 mb-1"><span>Water Stress Risk</span><span>{simData.waterStress.toFixed(2)}</span></div>
                           <div className="progress-bar-bg"><div className={`progress-bar-fill ${simData.waterStress > 0.6 ? 'bg-rose-500' : 'bg-cyan-400'}`} style={{ width: `${simData.waterStress * 100}%` }} /></div>
                         </div>
                       </div>
                    </div>
                 </div>
              </div>}

              {/* Bottom Bar: Timelines & Zoom */}
              <div className="absolute bottom-5 left-6 right-6 flex items-end justify-between gap-6 pointer-events-auto">
                 
                 {/* Zoom Controls */}
                 <div className="glass-panel p-1.5 rounded-2xl flex gap-1">
                    {[
                      { level: 0, label: 'Farm', icon: Map },
                      { level: 1, label: 'Field', icon: Map },
                      { level: 2, label: 'Crop', icon: Sprout },
                      { level: 3, label: 'Soil', icon: Beaker },
                    ].map(btn => (
                      <button
                        key={btn.level}
                        type="button"
                        onClick={() => {
                          setActiveTab('twin');
                          setZoomLevel(btn.level as 0 | 1 | 2 | 3);
                        }}
                        className={`flex items-center gap-2 px-6 py-3 rounded-xl text-xs font-bold tracking-widest uppercase transition-all ${
                          zoomLevel === btn.level
                            ? 'bg-[#CFB53B]/20 text-[#CFB53B] border border-[#CFB53B]/50'
                            : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'
                        }`}
                      >
                        <btn.icon size={14} /> {btn.label}
                      </button>
                    ))}
                 </div>

                 {/* Simulation Control */}
                 <div className="glass-panel p-4 rounded-xl border border-white/10 flex-1 max-w-lg">
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Simulation Timeline</span>
                      <span className={`text-xs font-mono font-bold ${currentStage.color}`}>DAY {simulationDay} : {currentStage.stage}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => setIsPlaying(!isPlaying)}
                        className={`w-10 h-10 rounded-full flex items-center justify-center transition border ${
                          isPlaying
                            ? 'bg-emerald-400/20 text-emerald-400 border-emerald-400/50 hover:bg-emerald-400/40'
                            : 'bg-rose-500/20 text-rose-500 border-rose-500/50 hover:bg-rose-500/40'
                        }`}
                      >
                        {isPlaying ? <Pause size={20} /> : <Play size={20} className="ml-0.5" />}
                      </button>
                      <div className="flex-1 progress-bar-bg h-2">
                        <div className="progress-bar-fill bg-emerald-400" style={{ width: `${(simulationDay / MAX_DAYS) * 100}%` }} />
                      </div>
                    </div>
                 </div>

              </div>
          </div>
        )}

        {/* B. WEATHER INTELLIGENCE OVERLAY */}
        {activeTab === 'weather' && (
          <div className="absolute inset-0 z-20 bg-[#040d1a]/95 backdrop-blur-xl p-8 overflow-y-auto animate-fade-in pointer-events-auto flex flex-col">
            <h2 className="text-2xl font-bold text-white mb-6 uppercase tracking-wide flex items-center gap-3"><CloudRain className="text-blue-400"/> Weather Intelligence</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="col-span-1 bg-slate-900/60 border border-slate-800 rounded-xl p-6">
                    <div className="flex justify-between items-center mb-6">
                        <div>
                            <div className="text-5xl font-light text-white mb-1">28°C</div>
                            <div className="text-sm text-slate-400">Partly Cloudy</div>
                        </div>
                        <Sun size={64} className="text-orange-400"/>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                        <div className="bg-slate-800/50 p-3 rounded-lg"><span className="text-slate-400 block text-[10px] uppercase mb-1">Rainfall</span><span className="text-blue-400 font-mono">2.4 mm</span></div>
                        <div className="bg-slate-800/50 p-3 rounded-lg"><span className="text-slate-400 block text-[10px] uppercase mb-1">Humidity</span><span className="text-cyan-400 font-mono">65%</span></div>
                        <div className="bg-slate-800/50 p-3 rounded-lg"><span className="text-slate-400 block text-[10px] uppercase mb-1">Evapotransp.</span><span className="text-white font-mono">4.6 mm</span></div>
                        <div className="bg-slate-800/50 p-3 rounded-lg"><span className="text-slate-400 block text-[10px] uppercase mb-1">UV Index</span><span className="text-amber-400 font-mono">6 (High)</span></div>
                    </div>
                </div>
                <div className="col-span-2 bg-slate-900/60 border border-slate-800 rounded-xl p-6 flex flex-col">
                    <h3 className="text-sm font-bold text-slate-300 uppercase tracking-widest mb-4">7 Day Forecast</h3>
                    <div className="flex-1 w-full min-h-[250px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={MOCK_WEATHER_DATA}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                                <XAxis dataKey="day" stroke="#475569" />
                                <YAxis stroke="#475569" />
                                <Tooltip contentStyle={{backgroundColor: '#0f172a', borderColor: '#1e293b'}} />
                                <Area type="monotone" dataKey="temp" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.1} />
                                <Area type="monotone" dataKey="rainfall" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
          </div>
        )}

        {/* C. GRAPE LIFECYCLE OVERLAY */}
        {activeTab === 'lifecycle' && (
          <div className="absolute inset-0 z-20 bg-[#040d1a]/95 backdrop-blur-xl p-8 overflow-y-auto animate-fade-in pointer-events-auto flex flex-col">
            <h2 className="text-2xl font-bold text-white mb-6 uppercase tracking-wide flex items-center gap-3"><Sprout className="text-emerald-400"/> Grape Plant Lifecycle</h2>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                <div className="col-span-3 bg-slate-900/60 border border-slate-800 rounded-xl p-4 space-y-2">
                    {['Germination', 'Vegetative Growth', 'Flowering', 'Fruit Set', 'Berry Dev.', 'Ripening', 'Harvesting'].map((stage, i) => (
                        <div key={i} className={`p-3 rounded-lg border flex items-center gap-3 ${i === 2 ? 'bg-emerald-900/20 border-emerald-500/50' : 'bg-slate-800/30 border-transparent'}`}>
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${i===2 ? 'bg-emerald-500 text-white' : 'bg-slate-700 text-slate-400'}`}>{i+1}</div>
                            <span className={`text-sm ${i===2 ? 'text-emerald-400 font-medium' : 'text-slate-400'}`}>{stage}</span>
                        </div>
                    ))}
                </div>
                <div className="col-span-9 flex flex-col gap-6">
                    <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-8">
                        <div className="text-xs text-slate-400 uppercase tracking-widest mb-2">Current Simulated Stage</div>
                        <h2 className={`text-4xl font-light mb-2 ${currentStage.color}`}>{currentStage.stage}</h2>
                        <p className="text-sm text-slate-300 mb-6">{currentStage.desc}</p>
                        
                        <div className="grid grid-cols-2 gap-6">
                            <div className="bg-slate-800/50 p-5 rounded-lg border border-slate-700">
                                <h4 className="text-xs text-slate-400 mb-3 uppercase tracking-widest">Stage Requirements</h4>
                                <ul className="text-sm font-mono text-white space-y-3">
                                    <li className="flex justify-between border-b border-white/5 pb-2"><span>Temperature</span><span className="text-emerald-400">20-28°C</span></li>
                                    <li className="flex justify-between border-b border-white/5 pb-2"><span>Soil Moisture</span><span className="text-emerald-400">60-70%</span></li>
                                    <li className="flex justify-between"><span>Sunlight</span><span className="text-yellow-400">6-8 hrs/day</span></li>
                                </ul>
                            </div>
                            <div className="bg-slate-800/50 p-5 rounded-lg border border-slate-700 flex flex-col justify-center items-center text-center">
                                <h4 className="text-xs text-slate-400 mb-3 uppercase tracking-widest">Time Remaining</h4>
                                <div className="text-5xl font-light text-white mb-2">{MAX_DAYS - simulationDay} <span className="text-lg text-slate-500">Days</span></div>
                                <p className="text-xs text-slate-400">Until Harvest Stage</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
          </div>
        )}

        {/* D. INTELLIGENT SOIL / HYDROGEL LAB OVERLAY */}
        {activeTab === 'hydrogel' && (
          <div className="absolute inset-0 z-20 bg-[#040d1a]/95 backdrop-blur-xl p-8 overflow-y-auto animate-fade-in pointer-events-auto flex flex-col">
            <h2 className="text-2xl font-bold text-white mb-6 uppercase tracking-wide flex items-center gap-3"><Beaker className="text-cyan-400"/> Intelligent Hydrogels Lab</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6">
                    <h3 className="text-sm font-bold text-slate-300 uppercase tracking-widest mb-4">Hydrogel Status</h3>
                    <div className="flex justify-between items-end mb-4">
                        <span className="text-5xl font-light text-cyan-400">{simData.hydrogelEfficiency}%</span>
                        <span className="text-sm text-slate-400 font-mono mb-2">Saturation</span>
                    </div>
                    <div className="space-y-3 font-mono text-sm border-t border-white/10 pt-4">
                        <div className="flex justify-between"><span className="text-slate-400">Hydrogel Capacity</span><span className="text-white">850 mL</span></div>
                        <div className="flex justify-between"><span className="text-slate-400">Current Stored Water</span><span className="text-cyan-400">620 mL</span></div>
                        <div className="flex justify-between"><span className="text-slate-400">Release Rate</span><span className="text-white">18 mL/hr</span></div>
                        <div className="flex justify-between"><span className="text-slate-400">Est. Remaining Time</span><span className="text-emerald-400">34 hrs</span></div>
                    </div>
                </div>

                <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6">
                    <h3 className="text-sm font-bold text-slate-300 uppercase tracking-widest mb-4">Water Dynamics</h3>
                    <div className="w-full h-[200px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={chartData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                                <YAxis domain={[0, 100]} stroke="#475569" />
                                <Tooltip contentStyle={{backgroundColor: '#0f172a', borderColor: '#1e293b'}} />
                                <Line type="monotone" dataKey="moisture" name="Soil Moisture" stroke="#10b981" strokeWidth={2} dot={false} />
                                <Line type="monotone" dataKey="hydrogel" name="Hydrogel Saturation" stroke="#06b6d4" strokeWidth={2} strokeDasharray="5 5" dot={false} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            <div className="bg-purple-900/20 border border-purple-500/40 rounded-xl p-6">
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <h3 className="text-lg font-bold text-purple-400 tracking-wider flex items-center gap-2 uppercase">AI Material Optimization</h3>
                        <p className="text-sm text-slate-300 mt-1">Bayesian Optimization for Stimuli-Responsive Hydrogels</p>
                    </div>
                    <button className="bg-purple-600 hover:bg-purple-500 text-white px-6 py-2 rounded-lg font-mono font-bold tracking-widest transition shadow-[0_0_15px_rgba(168,85,247,0.4)]">
                        OPTIMIZE FORMULA
                    </button>
                </div>
                
                <div className="grid grid-cols-3 gap-6">
                    <div className="bg-black/40 p-4 rounded-lg border border-purple-500/30">
                        <div className="text-[10px] text-slate-400 uppercase tracking-widest mb-2">Current Formulation</div>
                        <ul className="space-y-2 text-sm font-mono">
                            <li className="flex justify-between border-b border-white/5 pb-1"><span className="text-slate-300">Polyacrylamide</span><span className="text-white">2.5%</span></li>
                            <li className="flex justify-between border-b border-white/5 pb-1"><span className="text-slate-300">Nano Cellulose</span><span className="text-white">0.5%</span></li>
                            <li className="flex justify-between"><span className="text-slate-300">Crosslinker (MBA)</span><span className="text-cyan-400">0.02%</span></li>
                        </ul>
                    </div>
                    <div className="col-span-2 bg-emerald-900/20 p-4 rounded-lg border border-emerald-500/30">
                        <div className="text-[10px] text-emerald-400 uppercase tracking-widest mb-2 font-bold">AI Recommendation</div>
                        <p className="text-sm leading-relaxed text-slate-200">
                            Synthesize next batch by increasing MBA cross-linking density by <span className="text-cyan-400 font-bold">3.2%</span>. This restricts rapid swelling but extends moisture release duration by <span className="text-emerald-400 font-bold">14.5 hours</span> during peak thermal stress.
                        </p>
                    </div>
                </div>
            </div>
          </div>
        )}

        {/* E. PLACEHOLDERS FOR OTHER TABS */}
        {['soil', 'mulch', 'predictions', 'recommendations', 'simulation', 'analytics', 'alerts', 'reports'].includes(activeTab) && (
            <div className="absolute inset-0 z-20 bg-[#040d1a]/95 backdrop-blur-xl p-8 flex items-center justify-center pointer-events-auto">
                <div className="text-center text-slate-500">
                    <Activity size={48} className="mx-auto mb-4 opacity-50"/>
                    <h2 className="text-xl uppercase tracking-widest font-bold text-slate-300">{NAV_ITEMS.find(i => i.id === activeTab)?.label} Panel</h2>
                    <p className="text-sm mt-2">Integrating simulated telemetry streams for detailed analytics...</p>
                </div>
            </div>
        )}

      </main>
      
      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fade-in { animation: fadeIn 0.4s ease-out forwards; }
      `}</style>
    </div>
  );
}
