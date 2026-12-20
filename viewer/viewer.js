// Shared Three.js setup for the standalone page and the model-3d element.
async function createModelScene(viewer, modelURL, zoom = false) {
  const file = await new THREE.GLTFLoader().loadAsync(modelURL);
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.localClippingEnabled = true;
  viewer.append(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-2, 2, 2, -2, 0.1, 30);
  camera.position.set(0, 1.2, 7);
  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableZoom = zoom;
  controls.enablePan = false;
  controls.minZoom = 0.6;
  controls.maxZoom = 3;


  function resize() {
    const w = viewer.clientWidth, h = viewer.clientHeight;
    if (!w || !h) return;
    const scale = 1.38 / Math.min(w, h);
    camera.left = -w * scale;
    camera.right = w * scale;
    camera.top = h * scale;
    camera.bottom = -h * scale;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  const observer = new ResizeObserver(resize);
  observer.observe(viewer);
  resize();

  scene.add(new THREE.HemisphereLight(0xffffff, 0x879bd8, 1.5));
  function light(color, strength, x, y, z) {
    const lamp = new THREE.DirectionalLight(color, strength);
    lamp.position.set(x, y, z);
    scene.add(lamp);
  }
  light(0xfff5df, 2.1, -4, 5, 4);
  light(0xacefff, 3, 3, 2, -3);

  const model = new THREE.Group();
  model.add(file.scene);
  // Center the model and fit its longest side into two scene units.
  const box = new THREE.Box3().setFromObject(model);
  const size = box.getSize(new THREE.Vector3());
  const factor = 2 / Math.max(size.x, size.y, size.z);
  const pivot = new THREE.Group();
  pivot.add(model);
  model.position.sub(box.getCenter(new THREE.Vector3()));
  pivot.scale.setScalar(factor);
  scene.add(pivot);

  // A moving horizontal plane hides everything above the reveal line.
  const cut = new THREE.Plane(new THREE.Vector3(0, -1, 0), 2);
  const surfaces = [];
  let triangles = 0;
  model.traverse(part => {
    if (!part.isMesh) return;
    const geometry = part.geometry;
    triangles += (geometry.index || geometry.attributes.position).count / 3;
    if (!geometry.attributes.normal) geometry.computeVertexNormals();
    const original = part.material;
    const plain = [original].flat().map(m => new THREE.MeshBasicMaterial({
      color: m.color, map: m.map, vertexColors: m.vertexColors,
      transparent: m.transparent, opacity: m.opacity,
      clippingPlanes: [cut], side: THREE.DoubleSide
    }));
    surfaces.push({ part, original, flat: Array.isArray(original) ? plain : plain[0] });
    for (const material of [part.material].flat()) {
      material.clippingPlanes = [cut];
      material.side = THREE.DoubleSide;
    }
  });
  function render() {
    renderer.render(scene, camera);
  }
  function dispose() {
    observer.disconnect();
    controls.dispose();
    model.traverse(part => part.geometry?.dispose());
    for (const {original, flat} of surfaces) {
      for (const material of [original, flat].flat()) {
        material.map?.dispose();
        material.dispose();
      }
    }
    renderer.dispose();
    renderer.domElement.remove();
  }
  return { renderer, controls, surfaces, triangles, pivot, cut, size, factor, render, dispose };
}

// A model on an existing site stays still until the visitor drags it.
customElements.define('model-3d', class extends HTMLElement {
  async connectedCallback() {
    const container = document.createElement('div');
    container.style.cssText = 'width:100%;height:100%;cursor:grab';
    this.replaceChildren(container);
    this.setAttribute('role', 'img');
    try {
      const src = this.getAttribute('src');
      if (!src) throw new Error('Missing model src');
      const scene = await createModelScene(container, src);
      if (!this.isConnected || container !== this.firstChild) return scene.dispose();
      this.scene = scene;
      scene.controls.addEventListener('change', scene.render);
      this.observer = new ResizeObserver(scene.render);
      this.observer.observe(container);
      scene.render();
    } catch (error) {
      console.error(error);
      container.textContent = 'Could not load this model. Check the GLB path, web server and WebGL 2 support.';
    }
  }
  disconnectedCallback() {
    this.observer?.disconnect();
    this.scene?.dispose();
    this.scene = null;
  }
});
