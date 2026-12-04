/** Post pass: low-res shelf render -> ACES curve -> silhouette rim + crease boost -> clean Bayer phosphor dither. */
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
      uCleanPaper: { value: 0 },
      uWipe: { value: 0 },
    },
    vertexShader: 'out vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `
      in vec2 vUv;
      out vec4 outColor;
      uniform sampler2D tSrc; uniform vec2 uRes; uniform vec3 uPal[5]; uniform vec3 uSignal; uniform float uCleanPaper; uniform float uWipe;
      ${bayer8}
      float luma(vec3 rgb) {
        float y = dot(rgb, vec3(0.299, 0.587, 0.114));
        return pow(clamp(y / (y + 0.85), 0.0, 1.0), 1.0 / 2.0);
      }
      void main() {
        vec4 c = texture(tSrc, vUv);
        vec2 px = floor(vUv * uRes);
        float d = bayer8(px);
        if (c.a < 0.02 || (c.a < 0.99 && c.a < d)) discard;
        vec2 texel = 1.0 / uRes;
        vec4 nL = texture(tSrc, vUv - vec2(texel.x, 0.0));
        vec4 nR = texture(tSrc, vUv + vec2(texel.x, 0.0));
        vec4 nU = texture(tSrc, vUv + vec2(0.0, texel.y));
        vec4 nD = texture(tSrc, vUv - vec2(0.0, texel.y));
        bool rim = c.a > 0.98 && (nL.a < 0.02 || nR.a < 0.02 || nU.a < 0.02 || nD.a < 0.02);

        float lum = luma(c.rgb);
        float grad = abs(luma(nR.rgb) - luma(nL.rgb)) + abs(luma(nU.rgb) - luma(nD.rgb));
        // Keep dark ink strokes solid instead of washing them out with crease boost
        float crease = grad * 0.2 * smoothstep(0.18, 0.48, lum) * (1.0 - uCleanPaper * 0.85);
        lum = clamp(lum + crease + (rim ? 0.11 : 0.0), 0.0, 1.0);

        float q;
        if (uCleanPaper > 0.5) {
          // Smooth anti-aliased phosphor ramp with strong ink density when reading an opened book
          q = smoothstep(0.26, 0.8, lum);
          if (uWipe > 0.001 && uWipe < 0.999) {
            // Crisp 5-step CRT horizontal scan-wipe when turning book spreads
            float stepW = floor(uWipe * 5.0 + 0.5) / 5.0;
            float scan = 1.0 - vUv.y;
            if (scan > stepW && d > 0.25) q = 1.0;
          }
        } else {
          q = clamp(floor(lum * 8.0 + (d - 0.5) * 0.72 + 0.5) / 8.0, 0.0, 1.0);
        }
        if (rim) q = max(q, 0.32);

        float s = q * 4.0;
        int i0 = int(floor(s));
        float f = fract(s);
        vec3 c0 = i0 == 0 ? uPal[0] : i0 == 1 ? uPal[1] : i0 == 2 ? uPal[2] : i0 == 3 ? uPal[3] : uPal[4];
        vec3 c1 = i0 == 0 ? uPal[1] : i0 == 1 ? uPal[2] : i0 == 2 ? uPal[3] : uPal[4];
        vec3 col = mix(c0, c1, f);

        bool isRed = c.r > 0.14 && c.r / (c.g + c.b + 0.04) > 3.2;
        if (isRed) {
          float rl = floor(clamp(lum, 0.0, 1.0) * 2.0 + d * 0.85);
          col = uSignal * (0.38 + 0.16 * rl);
        }
        outColor = vec4(col, 1.0);
      }`,
  })
  const scene = new Scene()
  scene.add(new Mesh(new PlaneGeometry(2, 2), material))
  return { scene, camera: new OrthographicCamera(-1, 1, 1, -1, 0, 1), material }
}
