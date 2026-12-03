/** Post pass: the shelf render, pixelated, Bayer-dithered to our phosphor ramp with grain, red kept for signal stickers. */
import {
  GLSL3,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  type Texture,
  Vector2,
  Vector3,
} from 'three'
import { bayer8 } from '../../lib/glsl'
import type { Tokens } from '../../lib/tokens'

export function createPost(tokens: Tokens) {
  const v3 = (c: number[]) => new Vector3(c[0], c[1], c[2])
  const material = new ShaderMaterial({
    glslVersion: GLSL3,
    transparent: true,
    uniforms: {
      tSrc: { value: null as Texture | null },
      uRes: { value: new Vector2(1, 1) },
      uPal: { value: [v3(tokens.bg), ...tokens.phos.map(v3)] },
      uSignal: { value: v3(tokens.signal) },
      uTime: { value: 0 },
    },
    vertexShader: 'out vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `
      in vec2 vUv;
      out vec4 outColor;
      uniform sampler2D tSrc; uniform vec2 uRes; uniform vec3 uPal[5]; uniform vec3 uSignal; uniform float uTime;
      ${bayer8}
      float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main() {
        vec4 c = texture(tSrc, vUv);
        if (c.a < 0.5) discard;
        vec2 px = floor(vUv * uRes);
        float lum = dot(c.rgb, vec3(0.299, 0.587, 0.114));
        float l = max(1.0, floor(clamp(pow(lum, 0.7) * 1.5, 0.0, 1.0) * 4.0 + bayer8(px) * 0.999)); // opaque never sinks to bg
        vec3 col = l < 0.5 ? uPal[0] : l < 1.5 ? uPal[1] : l < 2.5 ? uPal[2] : l < 3.5 ? uPal[3] : uPal[4];
        if (c.r > c.g + 0.25 && c.r > 0.3) col = uSignal * (0.55 + 0.45 * step(0.5, bayer8(px) + lum - 0.3));
        col *= 0.9 + 0.1 * hash(px + floor(uTime * 12.0));
        outColor = vec4(col, 1.0);
      }`,
  })
  const scene = new Scene()
  scene.add(new Mesh(new PlaneGeometry(2, 2), material))
  return { scene, camera: new OrthographicCamera(-1, 1, 1, -1, 0, 1), material }
}
