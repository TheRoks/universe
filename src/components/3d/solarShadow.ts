import type { Vector4, WebGLProgramParametersWithUniforms } from 'three';
import { AU_SCALE } from '../../utils/astronomy';

const sunRadius = 695_700 / 149_597_870.7 * AU_SCALE;

// The casters use scene-space offsets from the receiving body's center.
export const applySolarShadow = (shader: WebGLProgramParametersWithUniforms, casters: Vector4[]) => {
  if (casters.length === 0) return;

  shader.uniforms.solarCasters = { value: casters };
  shader.uniforms.solarRadius = { value: sunRadius };
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vSolarReceiver;')
    .replace('#include <project_vertex>', '#include <project_vertex>\nvSolarReceiver = modelViewMatrix[3].xyz;');

  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', /* glsl */ `
      #include <common>
      uniform vec4 solarCasters[${casters.length}];
      uniform float solarRadius;
      varying vec3 vSolarReceiver;

      float solarVisibility(vec3 fragment, vec3 receiver) {
        vec3 toSun = viewMatrix[3].xyz - fragment;
        float sunDistance = length(toSun);
        vec3 direction = toSun / sunDistance;
        float visibility = 1.0;

        for (int i = 0; i < ${casters.length}; i++) {
          vec4 caster = solarCasters[i];
          vec3 toCaster = receiver - fragment + mat3(viewMatrix) * caster.xyz;
          float along = dot(toCaster, direction);
          if (along <= 0.0 || along >= sunDistance || caster.w <= 0.0) continue;

          float distance = length(toCaster - direction * along);
          float diskRadius = max(0.00000001, solarRadius * along / sunDistance);
          float inner = abs(caster.w - diskRadius);
          float outer = caster.w + diskRadius;
          float maximumCoverage = min(1.0, pow(caster.w / diskRadius, 2.0));
          visibility *= 1.0 - maximumCoverage * (1.0 - smoothstep(inner, outer, distance));
        }

        return visibility;
      }
    `)
    .replace('#include <aomap_fragment>', /* glsl */ `
      #include <aomap_fragment>
      float visibility = solarVisibility(-vViewPosition, vSolarReceiver);
      reflectedLight.directDiffuse *= visibility;
      reflectedLight.directSpecular *= visibility;
      #ifdef USE_CLEARCOAT
        clearcoatSpecularDirect *= visibility;
      #endif
    `);
};
