import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';

export function init3DScene() {
  const container = document.getElementById('three-container');
  if (!container) return;

  // Scene setup
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 8;

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(window.devicePixelRatio);
  container.appendChild(renderer.domElement);

  // Lighting
  const ambientLight = new THREE.AmbientLight(0xffffff, 1);
  scene.add(ambientLight);

  const directionalLight = new THREE.DirectionalLight(0xff0000, 2);
  directionalLight.position.set(5, 5, 5);
  scene.add(directionalLight);

  // Load Madara Model
  let uchihaModel = null;
  let bones = [];
  const loader = new GLTFLoader();

  loader.load(
    '/madara_uchiha.glb',
    (gltf) => {
      uchihaModel = gltf.scene;
      
      // Auto-scale and center
      const box = new THREE.Box3().setFromObject(uchihaModel);
      const size = box.getSize(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z);
      const scale = 3 / maxDim;
      uchihaModel.scale.set(scale, scale, scale);
      
      const center = box.getCenter(new THREE.Vector3());
      uchihaModel.position.x = -center.x * scale;
      uchihaModel.position.y = -center.y * scale;
      uchihaModel.position.z = -center.z * scale;

      const modelContainer = new THREE.Group();
      modelContainer.add(uchihaModel);
      scene.add(modelContainer);
      uchihaModel = modelContainer;

      // Identify bones for procedural animation
      uchihaModel.traverse((node) => {
        if (node.isBone || node.name.toLowerCase().includes('hand') || node.name.toLowerCase().includes('arm') || node.name.toLowerCase().includes('leg')) {
          bones.push(node);
        }
      });
      
      console.log('Uchiha model loaded and rigged!');
    }
  );

  // Interaction variables
  let targetX = 0;
  let targetY = 0;
  let mouseX = 0;
  let mouseY = 0;

  // Unified Pointer Listener (Mouse + Touch)
  const onPointerMove = (event) => {
    let clientX, clientY;
    if (event.touches) {
      clientX = event.touches[0].clientX;
      clientY = event.touches[0].clientY;
    } else {
      clientX = event.clientX;
      clientY = event.clientY;
    }

    mouseX = (clientX / window.innerWidth) * 2 - 1;
    mouseY = -(clientY / window.innerHeight) * 2 + 1;

    targetX = mouseX * 5;
    targetY = mouseY * 3;
  };

  window.addEventListener('mousemove', onPointerMove);
  window.addEventListener('touchmove', onPointerMove);

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // Animation loop
  function animate() {
    requestAnimationFrame(animate);
    const time = Date.now() * 0.001;

    if (uchihaModel) {
      // 1. Idle Floating (Breathing) logic
      const floatY = Math.sin(time * 1.5) * 0.2;
      const floatX = Math.cos(time * 1.0) * 0.1;

      // 2. Smooth following (lerp) + Float
      uchihaModel.position.x += (targetX + floatX - uchihaModel.position.x) * 0.05;
      uchihaModel.position.y += (targetY + floatY - uchihaModel.position.y) * 0.05;

      // 3. Rotation logic
      uchihaModel.rotation.y = (targetX - uchihaModel.position.x) * 0.1;
      uchihaModel.rotation.x = -(targetY - uchihaModel.position.y) * 0.1;

      // 4. Procedural Limb Animation
      bones.forEach((bone, index) => {
        const offset = index * 0.5;
        // Subtle sway for arms/legs
        bone.rotation.z = Math.sin(time + offset) * 0.05;
        bone.rotation.x += Math.cos(time + offset) * 0.01;
      });
    }

    renderer.render(scene, camera);
  }

  animate();
}
