var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
import { M as MSDFTextRenderer, T as TextRendererRegistry, n as getDefaultKeymapRegistry, m as KeymapRegistry, o as getDefaultUIContext, p as createUIContext, U as UIContext, q as TransitionController, r as Easings, s as DirtyFlag, G as GridAutoFlow, t as FlexWrap, u as Display, C as ContentDirection, A as AlignSelf, v as AlignItems, w as AlignContent, J as JustifySelf, x as JustifyItems, y as JustifyContent, W as Whitespace, V as VerticalAlign, z as TextAlign, k as Keyboard, I as InlineBlock, B as Text, H as Block } from "./keyboard-Bsc3xP6b.js";
import { L, O, P, Q, X, Y, Z, _, $, a0, a1, a2, a3, a4, a5, a6, a7, a8 } from "./keyboard-Bsc3xP6b.js";
import { Group, Color, Vector3, CircleGeometry, MeshBasicMaterial, Mesh, RingGeometry, ShaderMaterial, DoubleSide, Ray, Raycaster, Vector2 } from "three";
const DEFAULT_COLOR = 16777215;
const DEFAULT_HOVER_COLOR = 3718648;
const DEFAULT_RADIUS = 0.015;
const DEFAULT_HOVER_SCALE = 1.25;
const DEFAULT_DISTANCE = 2;
const DEFAULT_SURFACE_OFFSET = 0.01;
const DEFAULT_RENDER_ORDER = 999;
const DWELL_VERTEX_SHADER = (
  /* glsl */
  `
varying vec2 vLocalPos;

void main() {
  vLocalPos = position.xy;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`
);
const DWELL_FRAGMENT_SHADER = (
  /* glsl */
  `
uniform float uProgress;
uniform vec3 uColor;
varying vec2 vLocalPos;

const float TWO_PI = 6.28318530718;

void main() {
  float angle = atan(vLocalPos.x, vLocalPos.y);
  float normalized = mod(angle, TWO_PI) / TWO_PI;

  if (uProgress <= 0.0 || normalized > uProgress) {
    discard;
  }

  gl_FragColor = vec4(uColor, 1.0);
}
`
);
class GazeReticle extends Group {
  constructor(options = {}) {
    super();
    __publicField(this, "usesCustomMesh");
    __publicField(this, "idleColor", new Color(DEFAULT_COLOR));
    __publicField(this, "hoverColor", new Color(DEFAULT_HOVER_COLOR));
    __publicField(this, "progressColor", new Color(DEFAULT_HOVER_COLOR));
    __publicField(this, "targetPosition", new Vector3());
    __publicField(this, "baseScale", new Vector3(1, 1, 1));
    __publicField(this, "hasExplicitProgressColor");
    __publicField(this, "hoverScale");
    __publicField(this, "distance");
    __publicField(this, "surfaceOffset");
    __publicField(this, "disposed", false);
    __publicField(this, "customMesh", null);
    __publicField(this, "contentGroup", null);
    __publicField(this, "dotGeometry", null);
    __publicField(this, "dotMaterial", null);
    __publicField(this, "ringGeometry", null);
    __publicField(this, "ringMaterial", null);
    __publicField(this, "ringMesh", null);
    this.idleColor.set(options.color ?? DEFAULT_COLOR);
    this.hoverColor.set(options.hoverColor ?? DEFAULT_HOVER_COLOR);
    this.hasExplicitProgressColor = options.progressColor !== void 0;
    this.progressColor.set(
      options.progressColor ?? options.hoverColor ?? DEFAULT_HOVER_COLOR
    );
    this.hoverScale = options.hoverScale ?? DEFAULT_HOVER_SCALE;
    this.distance = options.distance ?? DEFAULT_DISTANCE;
    this.surfaceOffset = options.surfaceOffset ?? DEFAULT_SURFACE_OFFSET;
    this.visible = options.visible ?? true;
    const renderOrder = options.renderOrder ?? DEFAULT_RENDER_ORDER;
    if (options.reticleMesh) {
      this.usesCustomMesh = true;
      this.customMesh = options.reticleMesh;
      this.baseScale.copy(options.reticleMesh.scale);
      this.add(options.reticleMesh);
    } else {
      this.usesCustomMesh = false;
      const radius = options.radius ?? DEFAULT_RADIUS;
      const contentGroup = new Group();
      const dotGeometry = new CircleGeometry(radius, 24);
      const dotMaterial = new MeshBasicMaterial({
        color: this.idleColor.clone(),
        depthTest: false,
        transparent: true
      });
      const dotMesh = new Mesh(dotGeometry, dotMaterial);
      dotMesh.renderOrder = renderOrder;
      const ringGeometry = new RingGeometry(radius * 1.45, radius * 1.9, 32);
      const ringMaterial = new ShaderMaterial({
        vertexShader: DWELL_VERTEX_SHADER,
        fragmentShader: DWELL_FRAGMENT_SHADER,
        uniforms: {
          uProgress: { value: 0 },
          uColor: { value: this.progressColor.clone() }
        },
        transparent: true,
        depthTest: false,
        side: DoubleSide
      });
      const ringMesh = new Mesh(ringGeometry, ringMaterial);
      ringMesh.renderOrder = renderOrder;
      ringMesh.visible = false;
      contentGroup.add(dotMesh);
      contentGroup.add(ringMesh);
      this.add(contentGroup);
      this.contentGroup = contentGroup;
      this.dotGeometry = dotGeometry;
      this.dotMaterial = dotMaterial;
      this.ringGeometry = ringGeometry;
      this.ringMaterial = ringMaterial;
      this.ringMesh = ringMesh;
    }
  }
  setColor(color) {
    this.idleColor.set(color);
    return this;
  }
  setHoverColor(color) {
    this.hoverColor.set(color);
    if (!this.hasExplicitProgressColor) {
      this.progressColor.set(color);
      if (this.ringMaterial) {
        this.ringMaterial.uniforms.uColor.value.copy(this.progressColor);
      }
    }
    return this;
  }
  setProgressColor(color) {
    this.hasExplicitProgressColor = true;
    this.progressColor.set(color);
    if (this.ringMaterial) {
      this.ringMaterial.uniforms.uColor.value.copy(this.progressColor);
    }
    return this;
  }
  setHoverScale(scale) {
    this.hoverScale = scale;
    return this;
  }
  setDistance(distance) {
    this.distance = distance;
    return this;
  }
  updateVisual(ray, camera, hit, isHovered, dwellProgress) {
    if (this.disposed) {
      return;
    }
    if (hit) {
      const targetDistance = hit.distance > this.surfaceOffset ? hit.distance - this.surfaceOffset : Math.max(0.05, hit.distance * 0.5);
      this.targetPosition.copy(ray.origin).addScaledVector(ray.direction, targetDistance);
    } else {
      this.targetPosition.copy(ray.origin).addScaledVector(ray.direction, this.distance);
    }
    this.position.copy(this.targetPosition);
    camera.getWorldQuaternion(this.quaternion);
    const scaleMultiplier = isHovered ? this.hoverScale : 1;
    if (this.customMesh) {
      this.customMesh.scale.copy(this.baseScale).multiplyScalar(scaleMultiplier);
      return;
    }
    if (this.contentGroup) {
      this.contentGroup.scale.setScalar(scaleMultiplier);
    }
    if (this.dotMaterial) {
      this.dotMaterial.color.copy(isHovered ? this.hoverColor : this.idleColor);
    }
    if (this.ringMesh && this.ringMaterial) {
      const showRing = isHovered && dwellProgress > 0;
      this.ringMesh.visible = showRing;
      this.ringMaterial.uniforms.uProgress.value = showRing ? Math.min(1, Math.max(0, dwellProgress)) : 0;
    }
  }
  dispose() {
    if (this.disposed) {
      return;
    }
    this.disposed = true;
    if (this.customMesh) {
      this.remove(this.customMesh);
      this.customMesh = null;
    }
    if (this.dotGeometry) {
      this.dotGeometry.dispose();
      this.dotGeometry = null;
    }
    if (this.dotMaterial) {
      this.dotMaterial.dispose();
      this.dotMaterial = null;
    }
    if (this.ringGeometry) {
      this.ringGeometry.dispose();
      this.ringGeometry = null;
    }
    if (this.ringMaterial) {
      this.ringMaterial.dispose();
      this.ringMaterial = null;
    }
    if (this.contentGroup) {
      this.remove(this.contentGroup);
      this.contentGroup = null;
    }
    this.ringMesh = null;
  }
}
class GazePointer {
  constructor(options) {
    __publicField(this, "reticle");
    __publicField(this, "ray", new Ray());
    __publicField(this, "origin", new Vector3());
    __publicField(this, "direction", new Vector3());
    __publicField(this, "camera");
    __publicField(this, "interaction");
    __publicField(this, "domElement");
    __publicField(this, "xrSession", null);
    __publicField(this, "dwellTime");
    __publicField(this, "_enabled");
    __publicField(this, "reticleVisibleBeforeDisable");
    __publicField(this, "domListenersAttached", false);
    __publicField(this, "manualSelecting", false);
    __publicField(this, "pointerSelecting", false);
    __publicField(this, "xrSelecting", false);
    __publicField(this, "dwellNode", null);
    __publicField(this, "dwellElapsed", 0);
    __publicField(this, "_dwellProgress", 0);
    __publicField(this, "dwellFired", false);
    __publicField(this, "lastTimestamp", null);
    __publicField(this, "lastHit", null);
    __publicField(this, "disposed", false);
    __publicField(this, "onPointerDown", () => {
      this.pointerSelecting = true;
    });
    __publicField(this, "onPointerUp", () => {
      this.pointerSelecting = false;
    });
    __publicField(this, "onXRSelectStart", () => {
      this.xrSelecting = true;
    });
    __publicField(this, "onXRSelectEnd", () => {
      this.xrSelecting = false;
    });
    var _a;
    this.camera = options.camera;
    this.interaction = options.interaction;
    this.domElement = options.domElement ?? null;
    this.dwellTime = options.dwellTime && options.dwellTime > 0 ? options.dwellTime : 0;
    this._enabled = options.enabled ?? true;
    this.reticle = options.reticle === false ? null : new GazeReticle(options.reticle);
    this.reticleVisibleBeforeDisable = ((_a = this.reticle) == null ? void 0 : _a.visible) ?? true;
    if (!this._enabled && this.reticle) {
      this.reticle.visible = false;
    }
    if (this.domElement) {
      this.attachDomListeners();
    }
    if (options.xrSession) {
      this.setXRSession(options.xrSession);
    }
  }
  get dwellProgress() {
    return this._dwellProgress;
  }
  get enabled() {
    return this._enabled;
  }
  get isSelecting() {
    return this.manualSelecting || this.pointerSelecting || this.xrSelecting;
  }
  setCamera(camera) {
    this.camera = camera;
    return this;
  }
  setEnabled(enabled) {
    if (this._enabled === enabled) {
      return this;
    }
    this._enabled = enabled;
    if (!enabled) {
      if (this.reticle) {
        this.reticleVisibleBeforeDisable = this.reticle.visible;
        this.reticle.visible = false;
      }
      this.resetDwell();
      this.manualSelecting = false;
      this.pointerSelecting = false;
      this.xrSelecting = false;
      this.lastHit = null;
      this.lastTimestamp = null;
    } else if (this.reticle) {
      this.reticle.visible = this.reticleVisibleBeforeDisable;
    }
    return this;
  }
  setDwellTime(seconds) {
    this.dwellTime = seconds && seconds > 0 ? seconds : 0;
    if (this.dwellTime === 0) {
      this.resetDwell();
    }
    return this;
  }
  setSelecting(isSelecting) {
    this.manualSelecting = isSelecting;
    return this;
  }
  trigger() {
    if (this.disposed || !this._enabled || !this.interaction || !this.lastHit) {
      return;
    }
    this.dwellElapsed = 0;
    this._dwellProgress = 0;
    this.dwellFired = true;
    this.interaction.updateFromRay(this.ray, true);
    this.interaction.updateFromRay(this.ray, false);
  }
  setXRSession(session) {
    if (this.xrSession === session) {
      return this;
    }
    if (this.xrSession) {
      this.xrSession.removeEventListener("selectstart", this.onXRSelectStart);
      this.xrSession.removeEventListener("selectend", this.onXRSelectEnd);
      this.xrSession = null;
    }
    this.xrSelecting = false;
    if (session && !this.disposed) {
      this.xrSession = session;
      session.addEventListener("selectstart", this.onXRSelectStart);
      session.addEventListener("selectend", this.onXRSelectEnd);
    }
    return this;
  }
  attachDomListeners() {
    if (!this.domElement || this.domListenersAttached || this.disposed) {
      return;
    }
    this.domElement.addEventListener("pointerdown", this.onPointerDown);
    this.domElement.addEventListener("pointerup", this.onPointerUp);
    this.domElement.addEventListener("pointercancel", this.onPointerUp);
    this.domElement.addEventListener("pointerleave", this.onPointerUp);
    this.domListenersAttached = true;
  }
  detachDomListeners() {
    if (!this.domElement || !this.domListenersAttached) {
      return;
    }
    this.domElement.removeEventListener("pointerdown", this.onPointerDown);
    this.domElement.removeEventListener("pointerup", this.onPointerUp);
    this.domElement.removeEventListener("pointercancel", this.onPointerUp);
    this.domElement.removeEventListener("pointerleave", this.onPointerUp);
    this.domListenersAttached = false;
  }
  update(deltaSeconds) {
    if (this.disposed || !this._enabled || !this.camera || !this.interaction) {
      return null;
    }
    const dt = this.resolveDeltaSeconds(deltaSeconds);
    this.camera.getWorldPosition(this.origin);
    this.camera.getWorldDirection(this.direction);
    this.ray.set(this.origin, this.direction);
    const selecting = this.isSelecting;
    const hit = this.interaction.updateFromRay(this.ray, selecting);
    this.lastHit = hit;
    this.updateDwell(hit, selecting, dt);
    if (this.reticle) {
      this.reticle.updateVisual(
        this.ray,
        this.camera,
        hit,
        hit !== null,
        this._dwellProgress
      );
    }
    return hit;
  }
  dispose() {
    var _a;
    if (this.disposed) {
      return;
    }
    this.disposed = true;
    this.detachDomListeners();
    this.setXRSession(null);
    (_a = this.reticle) == null ? void 0 : _a.dispose();
    this.resetDwell();
    this.manualSelecting = false;
    this.pointerSelecting = false;
    this.xrSelecting = false;
    this.lastHit = null;
    this.lastTimestamp = null;
    this.camera = null;
    this.interaction = null;
    this.domElement = null;
  }
  resolveDeltaSeconds(deltaSeconds) {
    if (deltaSeconds !== void 0 && Number.isFinite(deltaSeconds)) {
      this.lastTimestamp = null;
      return Math.max(0, deltaSeconds);
    }
    const now = typeof performance !== "undefined" ? performance.now() : 0;
    const dt = this.lastTimestamp === null ? 0 : Math.min(0.1, Math.max(0, (now - this.lastTimestamp) / 1e3));
    this.lastTimestamp = now;
    return dt;
  }
  updateDwell(hit, isSelecting, dt) {
    if (this.dwellTime <= 0 || !hit) {
      this.resetDwell();
      return;
    }
    if (hit.node !== this.dwellNode) {
      this.dwellNode = hit.node;
      this.dwellElapsed = 0;
      this._dwellProgress = 0;
      this.dwellFired = false;
    }
    if (isSelecting) {
      this.dwellElapsed = 0;
      this._dwellProgress = 0;
      this.dwellFired = true;
      return;
    }
    if (this.dwellFired) {
      this._dwellProgress = 0;
      return;
    }
    this.dwellElapsed = Math.min(this.dwellElapsed + dt, this.dwellTime);
    this._dwellProgress = this.dwellElapsed / this.dwellTime;
    if (this.dwellElapsed >= this.dwellTime && this.interaction) {
      this.dwellFired = true;
      this._dwellProgress = 0;
      this.interaction.updateFromRay(this.ray, true);
      this.interaction.updateFromRay(this.ray, false);
    }
  }
  resetDwell() {
    this.dwellNode = null;
    this.dwellElapsed = 0;
    this._dwellProgress = 0;
    this.dwellFired = false;
  }
}
function isVisibleInHierarchy(node) {
  let current = node;
  while (current) {
    if (!current.visible) {
      return false;
    }
    current = current.parent;
  }
  return true;
}
function applyStateIfPresent(node, stateName) {
  if (node.hasState(stateName)) {
    node.setState(stateName);
  }
}
class InteractionManager {
  constructor(options = {}) {
    __publicField(this, "raycaster", new Raycaster());
    __publicField(this, "pointer", new Vector2());
    __publicField(this, "targets", /* @__PURE__ */ new Map());
    __publicField(this, "occluders", /* @__PURE__ */ new Set());
    __publicField(this, "stateNames");
    __publicField(this, "camera");
    __publicField(this, "domElement");
    __publicField(this, "pointerActive", false);
    __publicField(this, "pointerSelecting", false);
    __publicField(this, "listenersAttached", false);
    __publicField(this, "hoveredNode", null);
    __publicField(this, "selectedNode", null);
    __publicField(this, "wasSelecting", false);
    __publicField(this, "onPointerMove", (event) => {
      this.updatePointerFromEvent(event);
    });
    __publicField(this, "onPointerDown", (event) => {
      this.updatePointerFromEvent(event);
      this.pointerSelecting = true;
    });
    __publicField(this, "onPointerUp", (event) => {
      this.updatePointerFromEvent(event);
      this.pointerSelecting = false;
    });
    __publicField(this, "onPointerLeave", () => {
      this.pointerActive = false;
      this.pointerSelecting = false;
    });
    var _a, _b, _c;
    this.camera = options.camera ?? null;
    this.domElement = options.domElement ?? null;
    this.stateNames = {
      idle: ((_a = options.stateNames) == null ? void 0 : _a.idle) ?? "idle",
      hovered: ((_b = options.stateNames) == null ? void 0 : _b.hovered) ?? "hovered",
      selected: ((_c = options.stateNames) == null ? void 0 : _c.selected) ?? "selected"
    };
    if (options.occluders) {
      for (const occluder of options.occluders) {
        this.occluders.add(occluder);
      }
    }
    if (this.domElement) {
      this.attachDomListeners();
    }
  }
  setCamera(camera) {
    this.camera = camera;
    return this;
  }
  add(node, callbacks = {}) {
    this.targets.set(node, callbacks);
    return this;
  }
  remove(node) {
    if (this.hoveredNode === node) {
      this.hoveredNode = null;
    }
    if (this.selectedNode === node) {
      this.selectedNode = null;
    }
    this.targets.delete(node);
    return this;
  }
  clear() {
    this.targets.clear();
    this.hoveredNode = null;
    this.selectedNode = null;
  }
  addOccluder(object) {
    this.occluders.add(object);
    return this;
  }
  removeOccluder(object) {
    this.occluders.delete(object);
    return this;
  }
  attachDomListeners() {
    if (!this.domElement || this.listenersAttached) {
      return;
    }
    this.domElement.addEventListener("pointermove", this.onPointerMove);
    this.domElement.addEventListener("pointerdown", this.onPointerDown);
    this.domElement.addEventListener("pointerup", this.onPointerUp);
    this.domElement.addEventListener("pointerleave", this.onPointerLeave);
    this.listenersAttached = true;
  }
  detachDomListeners() {
    if (!this.domElement || !this.listenersAttached) {
      return;
    }
    this.domElement.removeEventListener("pointermove", this.onPointerMove);
    this.domElement.removeEventListener("pointerdown", this.onPointerDown);
    this.domElement.removeEventListener("pointerup", this.onPointerUp);
    this.domElement.removeEventListener("pointerleave", this.onPointerLeave);
    this.listenersAttached = false;
  }
  update() {
    if (!this.camera || !this.pointerActive) {
      this.processHit(null, this.pointerSelecting);
      return null;
    }
    this.raycaster.setFromCamera(this.pointer, this.camera);
    return this.evaluateCurrentRay(this.pointerSelecting);
  }
  updateFromRay(ray, isSelecting) {
    this.raycaster.ray.copy(ray);
    return this.evaluateCurrentRay(isSelecting);
  }
  dispose() {
    this.detachDomListeners();
    this.clear();
    this.occluders.clear();
    this.camera = null;
    this.domElement = null;
  }
  updatePointerFromEvent(event) {
    if (!this.domElement) {
      return;
    }
    const rect = this.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) {
      return;
    }
    this.pointer.x = (event.clientX - rect.left) / rect.width * 2 - 1;
    this.pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    this.pointerActive = true;
  }
  evaluateCurrentRay(isSelecting) {
    const closestHit = this.findClosestHit();
    this.processHit(closestHit, isSelecting);
    return closestHit;
  }
  findClosestHit() {
    let closestDistance = Infinity;
    let closestHit = null;
    for (const occluder of this.occluders) {
      if (!isVisibleInHierarchy(occluder)) {
        continue;
      }
      const hits = this.raycaster.intersectObject(occluder, true);
      if (hits.length > 0 && hits[0].distance < closestDistance) {
        closestDistance = hits[0].distance;
      }
    }
    for (const node of this.targets.keys()) {
      if (!isVisibleInHierarchy(node)) {
        continue;
      }
      const hits = this.raycaster.intersectObject(node, true);
      if (hits.length > 0 && hits[0].distance < closestDistance) {
        closestDistance = hits[0].distance;
        closestHit = {
          node,
          point: hits[0].point,
          distance: hits[0].distance
        };
      }
    }
    return closestHit;
  }
  processHit(hit, isSelecting) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j;
    const nextHovered = hit ? hit.node : null;
    const prevHovered = this.hoveredNode;
    if (prevHovered !== nextHovered) {
      if (prevHovered) {
        (_b = (_a = this.targets.get(prevHovered)) == null ? void 0 : _a.onLeave) == null ? void 0 : _b.call(_a, {
          node: prevHovered,
          hit: null
        });
      }
      this.hoveredNode = nextHovered;
      if (nextHovered) {
        (_d = (_c = this.targets.get(nextHovered)) == null ? void 0 : _c.onHover) == null ? void 0 : _d.call(_c, {
          node: nextHovered,
          hit
        });
      }
    }
    const selectStarted = isSelecting && !this.wasSelecting;
    const selectEnded = !isSelecting && this.wasSelecting;
    this.wasSelecting = isSelecting;
    if (selectStarted && nextHovered) {
      this.selectedNode = nextHovered;
      (_f = (_e = this.targets.get(nextHovered)) == null ? void 0 : _e.onSelectStart) == null ? void 0 : _f.call(_e, {
        node: nextHovered,
        hit
      });
    }
    if (selectEnded && this.selectedNode) {
      const releasedNode = this.selectedNode;
      this.selectedNode = null;
      (_h = (_g = this.targets.get(releasedNode)) == null ? void 0 : _g.onSelectEnd) == null ? void 0 : _h.call(_g, {
        node: releasedNode,
        hit
      });
      if (releasedNode === nextHovered) {
        (_j = (_i = this.targets.get(releasedNode)) == null ? void 0 : _i.onClick) == null ? void 0 : _j.call(_i, {
          node: releasedNode,
          hit
        });
      }
    }
    for (const node of this.targets.keys()) {
      if (node === nextHovered) {
        const targetState = isSelecting ? this.stateNames.selected : this.stateNames.hovered;
        applyStateIfPresent(node, targetState);
      } else {
        applyStateIfPresent(node, this.stateNames.idle);
      }
    }
  }
}
const update = (deltaSeconds) => {
  getDefaultUIContext().update(deltaSeconds);
};
const FontLibrary = {
  addFont(name, json, texture) {
    return getDefaultUIContext().fonts.addFont({ name, json, texture });
  },
  loadFont(params) {
    return getDefaultUIContext().fonts.loadFont(params);
  },
  hasFont(name) {
    return getDefaultUIContext().fonts.hasFont(name);
  },
  getFont(name) {
    return getDefaultUIContext().fonts.getFont(name);
  },
  setFontFamily(subscriber, fontFamily) {
    getDefaultUIContext().fonts.setFontFamily(subscriber, fontFamily);
  },
  setFontTexture(subscriber, textureOrUrl) {
    getDefaultUIContext().fonts.setFontTexture(subscriber, textureOrUrl);
  },
  getFontOf(subscriber) {
    return getDefaultUIContext().fonts.getFontOf(subscriber);
  },
  dispose() {
    getDefaultUIContext().fonts.dispose();
  }
};
const ThreeVRUI = {
  Block,
  Text,
  InlineBlock,
  Keyboard,
  FontLibrary,
  update,
  TextAlign,
  VerticalAlign,
  Whitespace,
  JustifyContent,
  JustifyItems,
  JustifySelf,
  AlignContent,
  AlignItems,
  AlignSelf,
  ContentDirection,
  Display,
  FlexWrap,
  GridAutoFlow,
  DirtyFlag,
  Easings,
  GazePointer,
  GazeReticle,
  InteractionManager,
  TransitionController,
  UIContext,
  createUIContext,
  getDefaultUIContext,
  KeymapRegistry,
  getDefaultKeymapRegistry,
  TextRendererRegistry,
  MSDFTextRenderer
};
const ThreeMeshUI = ThreeVRUI;
export {
  AlignContent,
  AlignItems,
  AlignSelf,
  L as BackgroundSize,
  O as BestFit,
  Block,
  P as ClippingController,
  ContentDirection,
  DirtyFlag,
  Display,
  Easings,
  FlexWrap,
  Q as FontKerning,
  FontLibrary,
  X as FontRegistry,
  Y as Frame,
  GazePointer,
  GazeReticle,
  GridAutoFlow,
  InlineBlock,
  InteractionManager,
  JustifyContent,
  JustifyItems,
  JustifySelf,
  Keyboard,
  KeymapRegistry,
  MSDFTextRenderer,
  Z as MaterialController,
  _ as PROPERTY_REGISTRY,
  $ as StateController,
  a0 as StyleStore,
  Text,
  TextAlign,
  TextRendererRegistry,
  a1 as TextType,
  ThreeMeshUI,
  ThreeVRUI,
  TransitionController,
  UIContext,
  a2 as UINode,
  a3 as UpdateScheduler,
  VerticalAlign,
  Whitespace,
  a4 as createFontAsset,
  createUIContext,
  ThreeVRUI as default,
  a5 as disposeSharedFrameGeometry,
  getDefaultKeymapRegistry,
  getDefaultUIContext,
  a6 as getSharedFrameGeometry,
  a7 as isSharedGeometry,
  a8 as resolveSpacing,
  update
};
//# sourceMappingURL=three-vr-ui.js.map
