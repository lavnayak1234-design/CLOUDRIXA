import { useEffect, useRef } from 'react';
import * as THREE from 'three';

// Major cities to display on the globe initially
const PRESET_CITIES = [
  { id: 10001, name: 'London', latitude: 51.5074, longitude: -0.1278, country: 'United Kingdom' },
  { id: 10002, name: 'New York', latitude: 40.7128, longitude: -74.0060, country: 'United States' },
  { id: 10003, name: 'Tokyo', latitude: 35.6762, longitude: 139.6503, country: 'Japan' },
  { id: 10004, name: 'Sydney', latitude: -33.8688, longitude: 151.2093, country: 'Australia' },
  { id: 10005, name: 'Cairo', latitude: 30.0444, longitude: 31.2357, country: 'Egypt' },
  { id: 10006, name: 'Rio de Janeiro', latitude: -22.9068, longitude: -43.1729, country: 'Brazil' },
  { id: 10007, name: 'Mumbai', latitude: 19.0760, longitude: 72.8777, country: 'India' },
];

export default function Globe3D({ selectedCity, onSelectCity }) {
  const containerRef = useRef(null);
  const selectedCityRef = useRef(selectedCity);

  // Sync ref
  useEffect(() => {
    selectedCityRef.current = selectedCity;
  }, [selectedCity]);

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    // 1. Scene setup
    const scene = new THREE.Scene();

    // 2. Camera setup
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.z = 220;

    // 3. Renderer setup
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // 4. Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight1.position.set(100, 100, 100);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x38bdf8, 0.5); // cyan backlight
    dirLight2.position.set(-100, -50, -100);
    scene.add(dirLight2);

    // 5. Globe creation (procedural texture)
    const globeRadius = 60;
    const globeGroup = new THREE.Group();
    scene.add(globeGroup);

    // Generate procedural map texture on canvas
    const createMapTexture = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 2048;
      canvas.height = 1024;
      const ctx = canvas.getContext('2d');
      if (!ctx) return null;

      // Dark futuristic ocean
      ctx.fillStyle = '#0b0f19';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw stylized lat/lon grid
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)'; // cyan grid lines
      ctx.lineWidth = 1;
      
      // Draw grid lines
      const step = 32;
      for (let i = 0; i < canvas.width; i += step) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, canvas.height);
        ctx.stroke();
      }
      for (let j = 0; j < canvas.height; j += step) {
        ctx.beginPath();
        ctx.moveTo(0, j);
        ctx.lineTo(canvas.width, j);
        ctx.stroke();
      }

      // Simplified continent polygons
      const continents = [
        // North America
        [[-168, 65], [-120, 70], [-80, 75], [-60, 60], [-50, 50], [-80, 25], [-100, 20], [-105, 30], [-120, 35], [-125, 48]],
        [[-100, 20], [-90, 15], [-80, 9], [-83, 8], [-90, 14], [-100, 20]], // Central America
        // South America
        [[-80, 9], [-40, -5], [-35, -7], [-70, -55], [-75, -45], [-80, -15], [-80, 9]],
        // Eurasia
        [[-10, 65], [30, 70], [60, 75], [100, 75], [170, 70], [170, 40], [140, 35], [120, 30], [110, 15], [100, 15], [105, 20], [80, 10], [70, 25], [45, 15], [35, 30], [15, 30], [-5, 36], [-8, 50], [-10, 65]],
        // Africa
        [[-17, 15], [15, 32], [32, 30], [50, 12], [40, -15], [20, -35], [10, -15], [8, 5], [-17, 15]],
        // Australia
        [[113, -25], [143, -15], [153, -28], [140, -38], [115, -35], [113, -25]],
        // Greenland
        [[-60, 75], [-50, 80], [-20, 75], [-40, 60], [-60, 75]],
        // Antarctica
        [[-180, -72], [180, -72], [180, -90], [-180, -90]],
      ];

      // Draw continents with a nice gradient/glow
      ctx.fillStyle = '#1e293b'; // Slate land
      ctx.strokeStyle = '#0284c7'; // Blue border
      ctx.lineWidth = 4;

      continents.forEach(poly => {
        ctx.beginPath();
        poly.forEach(([lon, lat], index) => {
          const x = ((lon + 180) / 360) * canvas.width;
          const y = ((90 - lat) / 180) * canvas.height;
          if (index === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });

      // Draw digital dots over the canvas where land was filled
      ctx.fillStyle = 'rgba(56, 189, 248, 0.45)';
      const dotSpacing = 8;
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imgData.data;

      for (let y = dotSpacing / 2; y < canvas.height; y += dotSpacing) {
        for (let x = dotSpacing / 2; x < canvas.width; x += dotSpacing) {
          const pixelIdx = (Math.floor(y) * canvas.width + Math.floor(x)) * 4;
          const r = data[pixelIdx];
          const g = data[pixelIdx + 1];
          const b = data[pixelIdx + 2];
          if (r === 0x1e && g === 0x29 && b === 0x3b) {
            ctx.beginPath();
            ctx.arc(x, y, 1.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      return new THREE.CanvasTexture(canvas);
    };

    const mapTexture = createMapTexture();

    const globeGeo = new THREE.SphereGeometry(globeRadius, 64, 64);
    const globeMat = new THREE.MeshPhongMaterial({
      map: mapTexture || undefined,
      color: 0xdddddd,
      shininess: 15,
      bumpScale: 1,
    });
    const globeMesh = new THREE.Mesh(globeGeo, globeMat);
    globeGroup.add(globeMesh);

    // 6. Glowing atmosphere
    const atmosGeo = new THREE.SphereGeometry(globeRadius * 1.05, 32, 32);
    const atmosMat = new THREE.MeshBasicMaterial({
      color: 0x0ea5e9, // sky-500
      transparent: true,
      opacity: 0.15,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
    });
    const atmosMesh = new THREE.Mesh(atmosGeo, atmosMat);
    globeGroup.add(atmosMesh);

    // 7. Dynamic city pins
    const pinsGroup = new THREE.Group();
    globeGroup.add(pinsGroup);

    // Helper to convert Lat/Lon to Vector3
    const latLonToVector3 = (lat, lon, radius) => {
      const phi = ((90 - lat) * Math.PI) / 180;
      const theta = ((lon + 180) * Math.PI) / 180;

      const x = -(radius * Math.sin(phi) * Math.sin(theta));
      const y = radius * Math.cos(phi);
      const z = radius * Math.sin(phi) * Math.cos(theta);

      return new THREE.Vector3(x, y, z);
    };

    // List of all active cities to draw pins for
    const getActiveCities = () => {
      const list = [...PRESET_CITIES];
      if (selectedCityRef.current && !list.find(c => c.name === selectedCityRef.current?.name)) {
        list.push(selectedCityRef.current);
      }
      return list;
    };

    // Render pins function
    const pinGeom = new THREE.SphereGeometry(1.2, 8, 8);
    const waveGeom = new THREE.RingGeometry(1.5, 3, 16);
    
    // We will keep references to the wave meshes to animate them
    const wavesToAnimate = [];

    const drawPins = () => {
      // Clear old pins
      while (pinsGroup.children.length > 0) {
        pinsGroup.remove(pinsGroup.children[0]);
      }
      wavesToAnimate.length = 0;

      const cities = getActiveCities();

      cities.forEach(city => {
        const isSelected = selectedCityRef.current?.name === city.name;
        const color = isSelected ? 0xef4444 : 0x06b6d4;

        // Create pin mesh
        const pinMat = new THREE.MeshBasicMaterial({ color });
        const pinMesh = new THREE.Mesh(pinGeom, pinMat);
        
        const pos = latLonToVector3(city.latitude, city.longitude, globeRadius);
        pinMesh.position.copy(pos);
        
        // Point pin outwards
        pinMesh.lookAt(new THREE.Vector3(0, 0, 0));
        
        pinMesh.userData = { city };
        pinsGroup.add(pinMesh);

        // Add glowing expanding ring (pulsing wave effect)
        const waveMat = new THREE.MeshBasicMaterial({
          color,
          transparent: true,
          opacity: 0.8,
          side: THREE.DoubleSide,
        });
        const waveMesh = new THREE.Mesh(waveGeom, waveMat);
        waveMesh.position.copy(pos.clone().multiplyScalar(1.005));
        waveMesh.lookAt(new THREE.Vector3(0, 0, 0));
        
        pinsGroup.add(waveMesh);
        wavesToAnimate.push({
          mesh: waveMesh,
          scaleMax: isSelected ? 4.0 : 2.5,
          speed: isSelected ? 0.04 : 0.02,
          age: Math.random(),
        });
      });
    };

    drawPins();

    // 8. Interaction handling
    let isDragging = false;
    let previousMousePosition = { x: 0, y: 0 };
    const targetRotation = { x: 0, y: 0 };
    const currentRotation = { x: 0, y: 0 };
    let idleTimer = 0;

    const handleMouseDown = (e) => {
      isDragging = true;
      idleTimer = 0;
      previousMousePosition = {
        x: e.clientX,
        y: e.clientY,
      };
    };

    const handleMouseMove = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(new THREE.Vector2(x, y), camera);
      const intersects = raycaster.intersectObjects(pinsGroup.children);
      
      if (intersects.length > 0 && intersects[0].object.userData.city) {
        container.style.cursor = 'pointer';
      } else {
        container.style.cursor = 'default';
      }

      if (!isDragging) return;

      const deltaMove = {
        x: e.clientX - previousMousePosition.x,
        y: e.clientY - previousMousePosition.y,
      };

      targetRotation.y += deltaMove.x * 0.005;
      targetRotation.x += deltaMove.y * 0.005;
      targetRotation.x = Math.max(-Math.PI / 3, Math.min(Math.PI / 3, targetRotation.x));

      previousMousePosition = {
        x: e.clientX,
        y: e.clientY,
      };
    };

    const handleMouseUp = () => {
      isDragging = false;
    };

    const handleMouseClick = (e) => {
      if (isDragging) return;

      const rect = renderer.domElement.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(new THREE.Vector2(x, y), camera);
      const intersects = raycaster.intersectObjects(pinsGroup.children);

      if (intersects.length > 0) {
        const city = intersects[0].object.userData.city;
        if (city) {
          onSelectCity(city);
        }
      }
    };

    const handleTouchStart = (e) => {
      if (e.touches.length === 1) {
        isDragging = true;
        idleTimer = 0;
        previousMousePosition = {
          x: e.touches[0].clientX,
          y: e.touches[0].clientY,
        };
      }
    };

    const handleTouchMove = (e) => {
      if (!isDragging || e.touches.length !== 1) return;
      const deltaMove = {
        x: e.touches[0].clientX - previousMousePosition.x,
        y: e.touches[0].clientY - previousMousePosition.y,
      };

      targetRotation.y += deltaMove.x * 0.006;
      targetRotation.x += deltaMove.y * 0.006;
      targetRotation.x = Math.max(-Math.PI / 3, Math.min(Math.PI / 3, targetRotation.x));

      previousMousePosition = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
      };
    };

    renderer.domElement.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    renderer.domElement.addEventListener('click', handleMouseClick);
    
    renderer.domElement.addEventListener('touchstart', handleTouchStart);
    window.addEventListener('touchmove', handleTouchMove);
    window.addEventListener('touchend', handleMouseUp);

    // 9. Camera framing animation when selectedCity changes
    let isTransitioningToCity = false;
    let transitionProgress = 0;
    let startRot = { x: 0, y: 0 };
    let endRot = { x: 0, y: 0 };

    const rotateGlobeToCity = (city) => {
      const lat = city.latitude;
      const lon = city.longitude;

      const targetY = -(lon * Math.PI) / 180;
      const targetX = (lat * Math.PI) / 180;

      startRot = { x: currentRotation.x, y: currentRotation.y };
      
      let diffY = targetY - (startRot.y % (Math.PI * 2));
      while (diffY < -Math.PI) diffY += Math.PI * 2;
      while (diffY > Math.PI) diffY -= Math.PI * 2;
      
      endRot = {
        x: targetX,
        y: startRot.y + diffY,
      };

      isTransitioningToCity = true;
      transitionProgress = 0;
      idleTimer = 0;
    };

    const checkSelectedCityChange = () => {
      const city = selectedCityRef.current;
      if (city) {
        rotateGlobeToCity(city);
        drawPins();
      }
    };

    if (selectedCity) {
      rotateGlobeToCity(selectedCity);
    }

    // 10. Animation Loop
    let animationFrameId;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      // Animate pin waves
      wavesToAnimate.forEach(w => {
        w.age += w.speed;
        if (w.age > 1) w.age = 0;
        
        const scale = w.age * w.scaleMax + 0.1;
        w.mesh.scale.set(scale, scale, 1);
        if (!Array.isArray(w.mesh.material)) {
          w.mesh.material.opacity = 1 - w.age;
        }
      });

      if (isTransitioningToCity) {
        transitionProgress += 0.03;
        if (transitionProgress >= 1) {
          transitionProgress = 1;
          isTransitioningToCity = false;
        }
        
        const t = transitionProgress;
        const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

        currentRotation.x = startRot.x + (endRot.x - startRot.x) * ease;
        currentRotation.y = startRot.y + (endRot.y - startRot.y) * ease;
        
        targetRotation.x = currentRotation.x;
        targetRotation.y = currentRotation.y;
      } else {
        currentRotation.x += (targetRotation.x - currentRotation.x) * 0.1;
        currentRotation.y += (targetRotation.y - currentRotation.y) * 0.1;

        if (!isDragging) {
          idleTimer += 1;
          if (idleTimer > 180) {
            targetRotation.y -= 0.002;
            currentRotation.y = targetRotation.y;
          }
        }
      }

      globeGroup.rotation.y = currentRotation.y;
      globeGroup.rotation.x = currentRotation.x;

      renderer.render(scene, camera);
    };

    animate();

    const intervalId = setInterval(checkSelectedCityChange, 500);

    const handleResize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      clearInterval(intervalId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      renderer.domElement.removeEventListener('click', handleMouseClick);
      renderer.domElement.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleMouseUp);
      
      cancelAnimationFrame(animationFrameId);
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      
      globeGeo.dispose();
      globeMat.dispose();
      if (mapTexture) mapTexture.dispose();
      atmosGeo.dispose();
      atmosMat.dispose();
      pinGeom.dispose();
      waveGeom.dispose();
      scene.clear();
      renderer.dispose();
    };
  }, [onSelectCity]);

  return (
    <div className="flex-grow relative w-full mt-2.5 rounded-2xl overflow-hidden bg-black/15 border border-white/5">
      <div className="w-full h-full outline-none" ref={containerRef}></div>
      <div className="absolute bottom-4 left-0 right-0 text-center pointer-events-none">
        <p className="inline-block bg-slate-900/75 border border-white/8 px-3.5 py-1.5 rounded-full text-[0.75rem] text-slate-300 backdrop-blur-md">
          Drag to rotate the Earth. Click glowing cities to view weather.
        </p>
      </div>
    </div>
  );
}
