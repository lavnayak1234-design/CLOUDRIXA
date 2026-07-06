import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function WeatherScene3D({ weatherCode, isDay }) {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    // 1. Scene setup
    const scene = new THREE.Scene();

    // 2. Camera setup
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.z = 70;

    // 3. Renderer setup
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // 4. Base Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight.position.set(10, 20, 15);
    scene.add(dirLight);

    // 5. Container groups for different elements
    const weatherGroup = new THREE.Group();
    scene.add(weatherGroup);

    // Particle storage for update loops
    const particlesToAnimate = [];

    // Helper: Determine weather category from WMO Code
    const getWeatherCategory = (code) => {
      if (code === 0) return 'sunny';
      if ([1, 2, 3].includes(code)) return 'cloudy';
      if ([45, 48].includes(code)) return 'mist';
      if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return 'rain';
      if ([71, 73, 75, 77, 85, 86].includes(code)) return 'snow';
      if ([95, 96, 99].includes(code)) return 'storm';
      return 'sunny'; // Default fallback
    };

    const category = getWeatherCategory(weatherCode);

    // Dynamic background styling based on weather & time of day
    const applyTheme = () => {
      if (category === 'sunny') {
        if (isDay) {
          ambientLight.color.setHex(0xfffaed);
          dirLight.color.setHex(0xfef08a);
          dirLight.intensity = 1.2;
        } else {
          ambientLight.color.setHex(0x1e1b4b);
          dirLight.color.setHex(0xe0e7ff);
          dirLight.intensity = 0.5;
        }
      } else if (category === 'cloudy') {
        ambientLight.color.setHex(0xd1d5db);
        dirLight.color.setHex(0x9ca3af);
        dirLight.intensity = 0.7;
      } else if (category === 'rain' || category === 'storm') {
        ambientLight.color.setHex(0x4b5563);
        dirLight.color.setHex(0x374151);
        dirLight.intensity = 0.4;
      } else if (category === 'snow') {
        ambientLight.color.setHex(0xf3f4f6);
        dirLight.color.setHex(0xffffff);
        dirLight.intensity = 0.8;
      } else if (category === 'mist') {
        ambientLight.color.setHex(0x94a3b8);
        dirLight.color.setHex(0x64748b);
        dirLight.intensity = 0.5;
      }
    };
    applyTheme();

    // --- A. CLOUD CREATION HELPER ---
    const createVolumetricCloud = (x, y, z, scale = 1, isDark = false) => {
      const cloudGroup = new THREE.Group();
      cloudGroup.position.set(x, y, z);
      
      const numPuffs = 6 + Math.floor(Math.random() * 5);
      const cloudColor = isDark ? 0x2e3542 : 0xf1f5f9;
      const puffMat = new THREE.MeshLambertMaterial({
        color: cloudColor,
        transparent: true,
        opacity: isDark ? 0.85 : 0.9,
        flatShading: true,
      });

      for (let i = 0; i < numPuffs; i++) {
        const r = (5 + Math.random() * 4) * scale;
        const puffGeo = new THREE.SphereGeometry(r, 8, 8);
        const puff = new THREE.Mesh(puffGeo, puffMat);
        
        puff.position.set(
          (Math.random() - 0.5) * 10 * scale,
          (Math.random() - 0.5) * 4 * scale,
          (Math.random() - 0.5) * 6 * scale
        );
        cloudGroup.add(puff);
      }
      return cloudGroup;
    };

    // --- 1. SUNNY/CLEAR DAY OR NIGHT SCENE ---
    if (category === 'sunny') {
      if (isDay) {
        // SUN
        const sunGeo = new THREE.SphereGeometry(8, 32, 32);
        const sunMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
        const sunMesh = new THREE.Mesh(sunGeo, sunMat);
        weatherGroup.add(sunMesh);

        // Sun Glow ring
        const glowGeo = new THREE.RingGeometry(8.5, 12, 32);
        const glowMat = new THREE.MeshBasicMaterial({
          color: 0xfef08a,
          transparent: true,
          opacity: 0.3,
          side: THREE.DoubleSide,
        });
        const glowMesh = new THREE.Mesh(glowGeo, glowMat);
        weatherGroup.add(glowMesh);

        // Solar Rays
        const rayGeo = new THREE.BoxGeometry(0.3, 3, 0.3);
        const rayMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.8 });
        const raysCount = 12;
        const raysGroup = new THREE.Group();

        for (let i = 0; i < raysCount; i++) {
          const ray = new THREE.Mesh(rayGeo, rayMat);
          const angle = (i / raysCount) * Math.PI * 2;
          ray.position.set(Math.cos(angle) * 13, Math.sin(angle) * 13, 0);
          ray.rotation.z = angle + Math.PI / 2;
          raysGroup.add(ray);
        }
        weatherGroup.add(raysGroup);

        particlesToAnimate.push({
          mesh: sunMesh,
          update: (time) => {
            sunMesh.rotation.y = time * 0.2;
            glowMesh.scale.setScalar(1 + Math.sin(time * 3) * 0.05);
            raysGroup.rotation.z = -time * 0.1;
          },
        });

        const cloud1 = createVolumetricCloud(-25, 15, -15, 0.8);
        const cloud2 = createVolumetricCloud(25, 8, -20, 0.9);
        weatherGroup.add(cloud1, cloud2);

        particlesToAnimate.push({
          mesh: cloud1,
          update: () => {
            cloud1.position.x += 0.03;
            if (cloud1.position.x > 45) cloud1.position.x = -45;
          },
        });
        particlesToAnimate.push({
          mesh: cloud2,
          update: () => {
            cloud2.position.x += 0.02;
            if (cloud2.position.x > 45) cloud2.position.x = -45;
          },
        });
      } else {
        // NIGHT - MOON
        const moonGroup = new THREE.Group();
        const moonGeo = new THREE.SphereGeometry(7, 32, 32);
        const moonMat = new THREE.MeshLambertMaterial({ color: 0xe0e7ff, flatShading: true });
        const moonMesh = new THREE.Mesh(moonGeo, moonMat);
        moonGroup.add(moonMesh);

        // Add starlight particles
        const starsGeo = new THREE.BufferGeometry();
        const starsCount = 100;
        const starsPositions = new Float32Array(starsCount * 3);
        for (let i = 0; i < starsCount * 3; i += 3) {
          starsPositions[i] = (Math.random() - 0.5) * 100;
          starsPositions[i + 1] = (Math.random() - 0.5) * 80;
          starsPositions[i + 2] = (Math.random() - 0.5) * 40 - 20;
        }
        starsGeo.setAttribute('position', new THREE.BufferAttribute(starsPositions, 3));
        const starsMat = new THREE.PointsMaterial({
          color: 0xffffff,
          size: 0.8,
          transparent: true,
          opacity: 0.8,
        });
        const stars = new THREE.Points(starsGeo, starsMat);
        scene.add(stars);

        weatherGroup.add(moonGroup);

        particlesToAnimate.push({
          mesh: moonMesh,
          update: (time) => {
            moonMesh.rotation.y = time * 0.1;
            moonMesh.position.y = Math.sin(time * 0.5) * 1.5;
            starsMat.opacity = 0.5 + Math.sin(time * 2) * 0.3;
          },
        });
      }
    }

    // --- 2. CLOUDY SCENE ---
    if (category === 'cloudy') {
      const c1 = createVolumetricCloud(-18, 10, -5, 1.2);
      const c2 = createVolumetricCloud(15, 5, -10, 1.0);
      const c3 = createVolumetricCloud(-2, -8, 5, 0.8);
      
      weatherGroup.add(c1, c2, c3);

      particlesToAnimate.push({
        mesh: c1,
        update: () => {
          c1.position.x += 0.04;
          c1.position.y += Math.sin(Date.now() * 0.001) * 0.01;
          if (c1.position.x > 45) c1.position.x = -45;
        },
      });

      particlesToAnimate.push({
        mesh: c2,
        update: () => {
          c2.position.x += 0.02;
          if (c2.position.x > 45) c2.position.x = -45;
        },
      });

      particlesToAnimate.push({
        mesh: c3,
        update: () => {
          c3.position.x -= 0.03;
          if (c3.position.x < -45) c3.position.x = 45;
        },
      });
    }

    // --- 3. RAIN SCENE ---
    if (category === 'rain') {
      const stormCloud1 = createVolumetricCloud(-20, 20, 0, 1.3, true);
      const stormCloud2 = createVolumetricCloud(15, 22, -5, 1.4, true);
      const stormCloud3 = createVolumetricCloud(0, 18, 5, 1.2, true);
      weatherGroup.add(stormCloud1, stormCloud2, stormCloud3);

      const rainCount = 350;
      const rainGeo = new THREE.BufferGeometry();
      const rainPos = new Float32Array(rainCount * 3);
      const rainVel = new Float32Array(rainCount);

      for (let i = 0; i < rainCount; i++) {
        rainPos[i * 3] = (Math.random() - 0.5) * 60;
        rainPos[i * 3 + 1] = Math.random() * 40 + 10;
        rainPos[i * 3 + 2] = (Math.random() - 0.5) * 30;
        rainVel[i] = 1.0 + Math.random() * 1.5;
      }

      rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
      const rainMat = new THREE.PointsMaterial({
        color: 0x93c5fd,
        size: 0.4,
        transparent: true,
        opacity: 0.6,
      });

      const rainParticles = new THREE.Points(rainGeo, rainMat);
      weatherGroup.add(rainParticles);

      particlesToAnimate.push({
        mesh: rainParticles,
        update: () => {
          const positions = rainGeo.attributes.position.array;
          for (let i = 0; i < rainCount; i++) {
            positions[i * 3 + 1] -= rainVel[i];
            positions[i * 3] -= 0.1;

            if (positions[i * 3 + 1] < -25) {
              positions[i * 3 + 1] = 25;
              positions[i * 3] = (Math.random() - 0.5) * 60;
            }
          }
          rainGeo.attributes.position.needsUpdate = true;
          
          stormCloud1.position.x += 0.01;
          if (stormCloud1.position.x > 40) stormCloud1.position.x = -40;
          stormCloud2.position.x += 0.005;
          if (stormCloud2.position.x > 40) stormCloud2.position.x = -40;
        },
      });
    }

    // --- 4. SNOW SCENE ---
    if (category === 'snow') {
      const snowCloud1 = createVolumetricCloud(-15, 20, 0, 1.1, false);
      const snowCloud2 = createVolumetricCloud(15, 20, -5, 1.2, false);
      weatherGroup.add(snowCloud1, snowCloud2);

      const snowCount = 250;
      const snowGeo = new THREE.BufferGeometry();
      const snowPos = new Float32Array(snowCount * 3);
      const snowVel = new Float32Array(snowCount);
      const snowOffsets = new Float32Array(snowCount);

      for (let i = 0; i < snowCount; i++) {
        snowPos[i * 3] = (Math.random() - 0.5) * 60;
        snowPos[i * 3 + 1] = Math.random() * 40;
        snowPos[i * 3 + 2] = (Math.random() - 0.5) * 30;
        snowVel[i] = 0.2 + Math.random() * 0.3;
        snowOffsets[i] = Math.random() * 100;
      }

      snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
      const snowMat = new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.6,
        transparent: true,
        opacity: 0.8,
      });

      const snowParticles = new THREE.Points(snowGeo, snowMat);
      weatherGroup.add(snowParticles);

      particlesToAnimate.push({
        mesh: snowParticles,
        update: (time) => {
          const positions = snowGeo.attributes.position.array;
          for (let i = 0; i < snowCount; i++) {
            positions[i * 3 + 1] -= snowVel[i];
            positions[i * 3] += Math.sin(time + snowOffsets[i]) * 0.05;

            if (positions[i * 3 + 1] < -25) {
              positions[i * 3 + 1] = 25;
              positions[i * 3] = (Math.random() - 0.5) * 60;
            }
          }
          snowGeo.attributes.position.needsUpdate = true;
        },
      });
    }

    // --- 5. THUNDERSTORM SCENE ---
    if (category === 'storm') {
      const stormCloud1 = createVolumetricCloud(-15, 20, 0, 1.4, true);
      const stormCloud2 = createVolumetricCloud(15, 18, -3, 1.5, true);
      const stormCloud3 = createVolumetricCloud(0, 22, 3, 1.2, true);
      weatherGroup.add(stormCloud1, stormCloud2, stormCloud3);

      const rainCount = 450;
      const rainGeo = new THREE.BufferGeometry();
      const rainPos = new Float32Array(rainCount * 3);
      const rainVel = new Float32Array(rainCount);

      for (let i = 0; i < rainCount; i++) {
        rainPos[i * 3] = (Math.random() - 0.5) * 60;
        rainPos[i * 3 + 1] = Math.random() * 45 + 10;
        rainPos[i * 3 + 2] = (Math.random() - 0.5) * 30;
        rainVel[i] = 1.8 + Math.random() * 2.0;
      }

      rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
      const rainMat = new THREE.PointsMaterial({
        color: 0x60a5fa,
        size: 0.35,
        transparent: true,
        opacity: 0.7,
      });

      const rainParticles = new THREE.Points(rainGeo, rainMat);
      weatherGroup.add(rainParticles);

      const lightningMaterial = new THREE.LineBasicMaterial({
        color: 0xeff6ff,
        linewidth: 3,
      });
      let lightningLine = null;
      let lightningDuration = 0;

      const triggerLightning = () => {
        if (lightningLine) {
          weatherGroup.remove(lightningLine);
          lightningLine.geometry.dispose();
          lightningLine = null;
        }

        const points = [];
        const startX = (Math.random() - 0.5) * 20;
        const startY = 18;
        const startZ = (Math.random() - 0.5) * 10;

        points.push(new THREE.Vector3(startX, startY, startZ));

        let currentY = startY;
        let currentX = startX;
        let currentZ = startZ;

        while (currentY > -25) {
          currentY -= 3 + Math.random() * 5;
          currentX += (Math.random() - 0.5) * 6;
          currentZ += (Math.random() - 0.5) * 3;
          points.push(new THREE.Vector3(currentX, currentY, currentZ));
        }

        const lightningGeom = new THREE.BufferGeometry().setFromPoints(points);
        lightningLine = new THREE.Line(lightningGeom, lightningMaterial);
        weatherGroup.add(lightningLine);

        ambientLight.intensity = 3.5;
        dirLight.intensity = 2.5;
        lightningDuration = 4 + Math.floor(Math.random() * 8);
      };

      particlesToAnimate.push({
        mesh: rainParticles,
        update: () => {
          const positions = rainGeo.attributes.position.array;
          for (let i = 0; i < rainCount; i++) {
            positions[i * 3 + 1] -= rainVel[i];
            positions[i * 3] -= 0.15;

            if (positions[i * 3 + 1] < -25) {
              positions[i * 3 + 1] = 25;
              positions[i * 3] = (Math.random() - 0.5) * 60;
            }
          }
          rainGeo.attributes.position.needsUpdate = true;

          if (lightningDuration > 0) {
            lightningDuration--;
            if (lightningDuration === 0) {
              if (lightningLine) {
                weatherGroup.remove(lightningLine);
                lightningLine = null;
              }
              ambientLight.intensity = 0.4;
              dirLight.intensity = 0.4;
            } else {
              ambientLight.intensity = Math.random() > 0.3 ? 3.0 : 0.4;
            }
          } else {
            if (Math.random() < 0.005) {
              triggerLightning();
            }
          }
        },
      });
    }

    // --- 6. MIST / FOG SCENE ---
    if (category === 'mist') {
      const fogBlobs = [];
      const fogMat = new THREE.MeshLambertMaterial({
        color: 0xe2e8f0,
        transparent: true,
        opacity: 0.12,
        flatShading: false,
      });

      for (let i = 0; i < 15; i++) {
        const radius = 10 + Math.random() * 12;
        const fogGeo = new THREE.SphereGeometry(radius, 12, 12);
        const fogMesh = new THREE.Mesh(fogGeo, fogMat);

        fogMesh.position.set(
          (Math.random() - 0.5) * 60,
          (Math.random() - 0.5) * 30,
          (Math.random() - 0.5) * 20
        );
        weatherGroup.add(fogMesh);
        fogBlobs.push(fogMesh);
      }

      particlesToAnimate.push({
        mesh: weatherGroup,
        update: (time) => {
          fogBlobs.forEach((blob, index) => {
            blob.position.x += 0.02 + (index % 3) * 0.01;
            blob.position.y += Math.sin(time * 0.2 + index) * 0.01;

            if (blob.position.x > 35) {
              blob.position.x = -35;
            }
          });
        },
      });
    }

    // 7. Animation Loop
    let animationFrameId;
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      const time = Date.now() * 0.001;

      particlesToAnimate.forEach((p) => p.update(time));

      weatherGroup.rotation.y = Math.sin(time * 0.08) * 0.15;
      weatherGroup.rotation.x = Math.cos(time * 0.05) * 0.05;

      renderer.render(scene, camera);
    };

    animate();

    // 8. Resize handling
    const handleResize = () => {
      if (!containerRef.current) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      
      weatherGroup.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Points) {
          object.geometry.dispose();
          if (Array.isArray(object.material)) {
            object.material.forEach((mat) => mat.dispose());
          } else {
            object.material.dispose();
          }
        }
      });
      scene.clear();
      renderer.dispose();
    };
  }, [weatherCode, isDay]);

  return (
    <div className="w-full h-full">
      <div className="w-full h-full" ref={containerRef}></div>
    </div>
  );
}
