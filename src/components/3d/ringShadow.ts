import type { MeshPhysicalMaterial, Texture } from 'three';

// The texture starts at the outer edge. Both materials sample the same radial density.
export const ringOpacity = /* glsl */ `
  float sampleRingOpacity(sampler2D mask, float distance, float inner, float outer) {
    float radial = (outer - distance) / (outer - inner);
    float inside = step(0.0, radial) * step(radial, 1.0);
    return texture2D(mask, vec2(radial, 0.5)).g * inside;
  }
`;

export const createRingShadow = (
  mask: Texture,
  innerRadius: number,
  outerRadius: number,
): MeshPhysicalMaterial['onBeforeCompile'] => (shader) => {
  shader.uniforms.ringShadowMask = { value: mask };
  shader.uniforms.ringShadowInner = { value: innerRadius };
  shader.uniforms.ringShadowOuter = { value: outerRadius };

  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', /* glsl */ `
      #include <common>
      varying vec3 vRingShadowPosition;
      varying vec3 vRingShadowSun;
    `)
    .replace('#include <project_vertex>', /* glsl */ `
      #include <project_vertex>
      vRingShadowPosition = position;
      vec3 centerToSun = viewMatrix[3].xyz - modelViewMatrix[3].xyz;
      vRingShadowSun = normalize(transpose(mat3(modelViewMatrix)) * centerToSun);
    `);

  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', /* glsl */ `
      #include <common>
      uniform sampler2D ringShadowMask;
      uniform float ringShadowInner;
      uniform float ringShadowOuter;
      varying vec3 vRingShadowPosition;
      varying vec3 vRingShadowSun;
      ${ringOpacity}
    `)
    .replace('#include <lights_fragment_end>', /* glsl */ `
      #include <lights_fragment_end>
      // Trace a ray to the Sun and sample the ring where the ray crosses the equator.
      if (abs(vRingShadowSun.y) > 0.0001) {
        float crossing = -vRingShadowPosition.y / vRingShadowSun.y;
        if (crossing > 0.0) {
          vec2 hit = vRingShadowPosition.xz + crossing * vRingShadowSun.xz;
          float opacity = sampleRingOpacity(ringShadowMask, length(hit), ringShadowInner, ringShadowOuter);
          reflectedLight.directDiffuse *= 1.0 - 0.82 * opacity;
          reflectedLight.directSpecular *= 1.0 - 0.82 * opacity;
        }
      }
    `);
};
