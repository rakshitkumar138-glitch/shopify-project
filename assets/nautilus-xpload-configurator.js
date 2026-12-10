import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js';

class NautilusConfigurator {
  constructor(root) {
    this.root = root;
    this.canvas = root.querySelector('[data-canvas]');
    this.viewer = root.querySelector('[data-viewer]');
    this.loading = root.querySelector('[data-loading]');
    this.error = root.querySelector('[data-error]');
    this.fallback = root.querySelector('[data-fallback]');
    this.frameColor = root.dataset.initialFrame || 'Black';
    this.upholsteryColor = root.dataset.initialUpholstery || 'Black';
    this.frameHex = '#171717';
    this.upholsteryHex = '#171717';
    this.frameTokens = this.tokens(root.dataset.frameMeshes);
    this.upholsteryTokens = this.tokens(root.dataset.upholsteryMeshes);
    this.frameTargets = [];
    this.upholsteryTargets = [];
    this.renderer = null;
    this.controls = null;
    this.model = null;
    this.frameId = null;
    this.initSwatches();
    this.initVariantForm();
    this.initViewerControls();
    if (root.dataset.modelUrl) this.loadModel(root.dataset.modelUrl);
    else this.fail('Add the optimized GLB URL in this section settings to activate the 3D viewer.');
  }

  tokens(value) { return (value || '').split(',').map(v => v.trim().toLowerCase()).filter(Boolean); }
  matches(name, tokens) {
    const normalized = (name || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    return tokens.some(token => normalized.includes(token.replace(/[^a-z0-9]/g, '')));
  }

  initSwatches() {
    this.root.querySelectorAll('[data-frame-option]').forEach(button => button.addEventListener('click', () => {
      this.frameColor = button.dataset.colorName;
      this.frameHex = button.dataset.color;
      this.selectSwatch('[data-frame-option]', button);
      this.root.querySelector('[data-frame-label]').textContent = this.frameColor;
      this.root.querySelector('[data-frame-summary]').textContent = this.frameColor;
      this.root.querySelector('[data-frame-property]').value = this.frameColor;
      this.applyColor(this.frameTargets, this.frameHex);
      this.updateConfiguration();
    }));
    this.root.querySelectorAll('[data-upholstery-option]').forEach(button => button.addEventListener('click', () => {
      this.upholsteryColor = button.dataset.colorName;
      this.upholsteryHex = button.dataset.color;
      this.selectSwatch('[data-upholstery-option]', button);
      this.root.querySelector('[data-upholstery-label]').textContent = this.upholsteryColor;
      this.root.querySelector('[data-upholstery-summary]').textContent = this.upholsteryColor;
      this.root.querySelector('[data-upholstery-property]').value = this.upholsteryColor;
      this.applyColor(this.upholsteryTargets, this.upholsteryHex);
      this.updateConfiguration();
    }));
    const frame = this.root.querySelector('[data-frame-option].is-selected');
    const upholstery = this.root.querySelector('[data-upholstery-option].is-selected');
    if (frame) { this.frameHex = frame.dataset.color; this.frameColor = frame.dataset.colorName; }
    if (upholstery) { this.upholsteryHex = upholstery.dataset.color; this.upholsteryColor = upholstery.dataset.colorName; }
  }

  selectSwatch(selector, selected) {
    this.root.querySelectorAll(selector).forEach(button => {
      const active = button === selected;
      button.classList.toggle('is-selected', active);
      button.setAttribute('aria-pressed', String(active));
    });
  }

  updateConfiguration() {
    this.root.querySelector('[data-configuration-name]').textContent = this.frameColor + ' / ' + this.upholsteryColor;
  }

  initViewerControls() {
    this.root.querySelector('[data-zoom-in]').addEventListener('click', () => this.zoom(0.82));
    this.root.querySelector('[data-zoom-out]').addEventListener('click', () => this.zoom(1.22));
    this.root.querySelector('[data-reset]').addEventListener('click', () => {
      if (this.controls) { this.controls.reset(); this.controls.update(); }
    });
    this.root.querySelector('[data-fullscreen]').addEventListener('click', () => {
      if (document.fullscreenElement) document.exitFullscreen?.();
      else this.viewer.requestFullscreen?.();
    });
  }

  zoom(factor) {
    if (!this.camera || !this.controls) return;
    const offset = this.camera.position.clone().sub(this.controls.target).multiplyScalar(factor);
    this.camera.position.copy(this.controls.target).add(offset);
    this.controls.update();
  }

  async loadModel(url) {
    try {
      this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, alpha: true });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.outputColorSpace = THREE.SRGBColorSpace;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.15;
      this.scene = new THREE.Scene();
      this.camera = new THREE.PerspectiveCamera(35, 1, 0.01, 1000);
      this.camera.position.set(4.2, 2.7, 5.4);
      this.scene.add(new THREE.HemisphereLight(0xffffff, 0x777777, 2.0));
      const key = new THREE.DirectionalLight(0xffffff, 3.2); key.position.set(4, 7, 5); this.scene.add(key);
      const fill = new THREE.DirectionalLight(0xffffff, 1.5); fill.position.set(-5, 3, -4); this.scene.add(fill);
      this.controls = new OrbitControls(this.camera, this.canvas);
      this.controls.enableDamping = true;
      this.controls.dampingFactor = 0.06;
      this.controls.enablePan = false;
      this.controls.minDistance = 1.2;
      this.controls.maxDistance = 14;
      this.controls.maxPolarAngle = Math.PI * 0.49;
      this.controls.target.set(0, 1, 0);
      const loader = new GLTFLoader();
      const gltf = await new Promise((resolve, reject) => loader.load(url, resolve, undefined, reject));
      this.model = gltf.scene;
      this.model.traverse(object => {
        if (!object.isMesh) return;
        if (this.matches(object.name, this.frameTokens)) this.frameTargets.push(object);
        if (this.matches(object.name, this.upholsteryTokens)) this.upholsteryTargets.push(object);
        object.castShadow = true; object.receiveShadow = true;
      });
      const bounds = new THREE.Box3().setFromObject(this.model);
      const center = bounds.getCenter(new THREE.Vector3());
      const size = bounds.getSize(new THREE.Vector3());
      this.model.position.sub(center);
      this.model.position.y += size.y / 2;
      this.scene.add(this.model);
      if (!this.frameTargets.length || !this.upholsteryTargets.length) {
        console.warn('[Nautilus 3D] Material targets not found. Frame:', this.frameTargets.length, 'Upholstery:', this.upholsteryTargets.length);
      }
      const maxDimension = Math.max(size.x, size.y, size.z);
      this.camera.position.set(maxDimension * 1.7, maxDimension * 0.95, maxDimension * 1.9);
      this.controls.target.set(0, 0, 0);
      this.controls.minDistance = maxDimension * 0.75;
      this.controls.maxDistance = maxDimension * 5;
      this.controls.update();
      this.applyColor(this.frameTargets, this.frameHex);
      this.applyColor(this.upholsteryTargets, this.upholsteryHex);
      this.resize();
      this.resizeObserver = new ResizeObserver(() => this.resize());
      this.resizeObserver.observe(this.viewer);
      this.loading.hidden = true;
      if (this.fallback) this.fallback.hidden = true;
      this.canvas.style.zIndex = '3';
      this.animate();
    } catch (error) {
      console.error('[Nautilus 3D]', error);
      this.fail('Could not load the 3D model. Check the GLB URL and mesh names.');
    }
  }

  applyColor(objects, hex) {
    objects.forEach(object => {
      if (!object.userData.nautilusOriginalMaterials) {
        const wasArray = Array.isArray(object.material);
        const original = wasArray ? object.material : [object.material];
        object.userData.nautilusOriginalMaterials = original;
        const clones = original.map(material => {
          const clone = material.clone();
          clone.color = material.color.clone().multiply(new THREE.Color(hex));
          clone.needsUpdate = true;
          return clone;
        });
        object.material = wasArray ? clones : clones[0];
      } else {
        const mats = Array.isArray(object.material) ? object.material : [object.material];
        mats.forEach((material, index) => {
          const original = object.userData.nautilusOriginalMaterials[index];
          material.color.copy(original.color).multiply(new THREE.Color(hex));
          material.needsUpdate = true;
        });
      }
    });
  }

  resize() {
    if (!this.renderer || !this.camera) return;
    const width = this.viewer.clientWidth, height = this.viewer.clientHeight;
    if (!width || !height) return;
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  }

  animate() {
    const render = () => {
      if (!this.renderer) return;
      this.controls?.update();
      this.renderer.render(this.scene, this.camera);
      this.frameId = requestAnimationFrame(render);
    };
    render();
  }

  fail(message) {
    this.loading.hidden = true;
    this.error.hidden = false;
    this.error.textContent = message;
    if (this.fallback) this.fallback.hidden = false;
  }

  initVariantForm() {
    const variantsNode = this.root.querySelector('[data-variants]');
    const form = this.root.querySelector('form');
    if (!variantsNode || !form) return;
    const variants = JSON.parse(variantsNode.textContent);
    const optionSelects = [...this.root.querySelectorAll('[data-variant-option]')];
    const idInput = form.querySelector('[data-variant-id]');
    const price = this.root.querySelector('[data-product-price]');
    const addButton = form.querySelector('[type="submit"]');
    const addLabel = form.querySelector('[data-add-label]');
    const formatMoney = cents => {
      const currency = window.Shopify?.currency?.active || this.root.dataset.currency || 'USD';
      try { return new Intl.NumberFormat(document.documentElement.lang || 'en', { style: 'currency', currency }).format(cents / 100); }
      catch { return (cents / 100).toFixed(2); }
    };
    const update = () => {
      const values = optionSelects.map(select => select.value);
      const variant = variants.find(item => item.options.every((value, index) => value === values[index]));
      if (!variant) { idInput.value = ''; addButton.disabled = true; addLabel.textContent = 'Unavailable'; return; }
      idInput.value = variant.id;
      addButton.disabled = !variant.available;
      addLabel.textContent = variant.available ? 'Add to cart' : 'Sold out';
      price.textContent = formatMoney(variant.price);
      const url = new URL(window.location.href);
      url.searchParams.set('variant', variant.id);
      window.history.replaceState({}, '', url);
    };
    optionSelects.forEach(select => select.addEventListener('change', update));
  }
}

document.querySelectorAll('[data-nautilus-configurator]').forEach(root => {
  if (!root.dataset.initialized) {
    root.dataset.initialized = 'true';
    new NautilusConfigurator(root);
  }
});
