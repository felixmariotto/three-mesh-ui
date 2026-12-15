export const MSDF_TEXT_VERTEX_SHADER = `
varying vec2 vUv;

#include <clipping_planes_pars_vertex>

void main() {
  vUv = uv;
  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mvPosition;

  #include <clipping_planes_vertex>
}
`

export const MSDF_TEXT_FRAGMENT_SHADER = `
uniform sampler2D u_texture;
uniform vec3 u_color;
uniform float u_opacity;
uniform float u_pxRange;
uniform bool u_useRGSS;

varying vec2 vUv;

#include <clipping_planes_pars_fragment>

float median(float r, float g, float b) {
  return max(min(r, g), min(max(r, g), b));
}

float screenPxRange() {
  vec2 unitRange = vec2(u_pxRange)/vec2(textureSize(u_texture, 0));
  vec2 screenTexSize = vec2(1.0)/fwidth(vUv);
  return max(0.5*dot(unitRange, screenTexSize), 1.0);
}

float tap(vec2 offsetUV) {
  vec3 msd = texture(u_texture, offsetUV).rgb;
  float sd = median(msd.r, msd.g, msd.b);
  float screenPxDistance = screenPxRange() * (sd - 0.5);
  float alpha = clamp(screenPxDistance + 0.5, 0.0, 1.0);
  return alpha;
}

void main() {
  float alpha;

  if ( u_useRGSS ) {
    vec2 dx = dFdx(vUv);
    vec2 dy = dFdy(vUv);
    vec2 uvOffsets = vec2(0.125, 0.375);
    vec2 offsetUV = vec2(0.0, 0.0);

    alpha = 0.0;
    offsetUV.xy = vUv + uvOffsets.x * dx + uvOffsets.y * dy;
    alpha += tap(offsetUV);
    offsetUV.xy = vUv - uvOffsets.x * dx - uvOffsets.y * dy;
    alpha += tap(offsetUV);
    offsetUV.xy = vUv + uvOffsets.y * dx - uvOffsets.x * dy;
    alpha += tap(offsetUV);
    offsetUV.xy = vUv - uvOffsets.y * dx + uvOffsets.x * dy;
    alpha += tap(offsetUV);
    alpha *= 0.25;
 } else {
    alpha = tap( vUv );
 }

 alpha *= u_opacity;

 if ( alpha < 0.02) discard;

 gl_FragColor = vec4( u_color, alpha );

 #include <clipping_planes_fragment>
 #include <colorspace_fragment>
}
`
