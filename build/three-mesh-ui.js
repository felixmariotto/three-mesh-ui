import { M as MSDFTextRenderer, T as TextRendererRegistry, n as getDefaultKeymapRegistry, m as KeymapRegistry, o as getDefaultUIContext, p as createUIContext, U as UIContext, q as DirtyFlag, C as ContentDirection, A as AlignItems, J as JustifyContent, W as Whitespace, r as TextAlign, k as Keyboard, I as InlineBlock, s as Text, B as Block } from "./keyboard-BPidYqhX.js";
import { t, u, v, w, x, y, z, P, G, H, L, O, Q, V, X, Y, Z, _ } from "./keyboard-BPidYqhX.js";
const update = () => {
  getDefaultUIContext().update();
};
const FontLibrary = {
  addFont(name, json, texture) {
    return getDefaultUIContext().fonts.addFont({ name, json, texture });
  },
  setFontFamily(subscriber, fontFamily) {
    getDefaultUIContext().fonts.setFontFamily(subscriber, fontFamily);
  },
  setFontTexture(subscriber, textureOrUrl) {
    getDefaultUIContext().fonts.setFontTexture(subscriber, textureOrUrl);
  },
  getFontOf(subscriber) {
    return getDefaultUIContext().fonts.getFontOf(subscriber);
  }
};
const ThreeMeshUI = {
  Block,
  Text,
  InlineBlock,
  Keyboard,
  FontLibrary,
  update,
  TextAlign,
  Whitespace,
  JustifyContent,
  AlignItems,
  ContentDirection,
  DirtyFlag,
  UIContext,
  createUIContext,
  getDefaultUIContext,
  KeymapRegistry,
  getDefaultKeymapRegistry,
  TextRendererRegistry,
  MSDFTextRenderer
};
export {
  AlignItems,
  t as BackgroundSize,
  u as BestFit,
  Block,
  v as ClippingController,
  ContentDirection,
  DirtyFlag,
  w as FontKerning,
  FontLibrary,
  x as FontRegistry,
  y as Frame,
  InlineBlock,
  JustifyContent,
  Keyboard,
  KeymapRegistry,
  MSDFTextRenderer,
  z as MaterialController,
  P as PROPERTY_REGISTRY,
  G as StateController,
  H as StyleStore,
  Text,
  TextAlign,
  TextRendererRegistry,
  L as TextType,
  UIContext,
  O as UINode,
  Q as UpdateScheduler,
  Whitespace,
  V as createFontAsset,
  createUIContext,
  ThreeMeshUI as default,
  X as disposeSharedFrameGeometry,
  getDefaultKeymapRegistry,
  getDefaultUIContext,
  Y as getSharedFrameGeometry,
  Z as isSharedGeometry,
  _ as resolveSpacing,
  update
};
//# sourceMappingURL=three-mesh-ui.js.map
