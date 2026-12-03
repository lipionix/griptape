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
    },
    vertexShader: 'out vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `
      in vec2 vUv;
      out vec4 outColor;
      uniform sampler2D tSrc; uniform vec2 uRes; uniform vec3 uPal[5]; uniform vec3 uSignal;
      ${bayer8}
      float luma(vec3 rgb) {
        float y = dot(rgb, vec3(0.299, 0.587, 0.114));
        return pow(clamp(y / (y + 0.42), 0.0, 1.0), 1.0 / 2.2);
      }
      void main() {
        vec4 c = texture(tSrc, vUv);
        if (c.a < 0.5) discard;
        vec2 px = floor(vUv * uRes);
        vec2 texel = 1.0 / uRes;
        vec4 nL = texture(tSrc, vUv - vec2(texel.x, 0.0));
        vec4 nR = texture(tSrc, vUv + vec2(texel.x, 0.0));
        vec4 nU = texture(tSrc, vUv + vec2(0.0, texel.y));
        vec4 nD = texture(tSrc, vUv - vec2(0.0, texel.y));
        bool rim = nL.a < 0.5 || nR.a < 0.5 || nU.a < 0.5 || nD.a < 0.5;

        float lum = luma(c.rgb);
        float grad = abs(luma(nR.rgb) - luma(nL.rgb)) + abs(luma(nU.rgb) - luma(nD.rgb));
        lum = clamp(lum + grad * 0.14 + (rim ? 0.06 : 0.0), 0.0, 1.0);

        float d = bayer8(px);
        // Allow interior recesses to drop to uPal[0], but keep the 1-texel outer silhouette >= uPal[1]
        float l = floor(lum * 4.0 + d * 0.999);
        if (rim) l = max(l, 1.0);

        vec3 col = l < 0.5 ? uPal[0] : l < 1.5 ? uPal[1] : l < 2.5 ? uPal[2] : l < 3.5 ? uPal[3] : uPal[4];
        bool isRed = c.r > 0.08 && c.r / (c.g + c.b + 0.02) > 2.4;
        if (isRed) {
          float rl = floor(clamp(lum * 1.15, 0.0, 1.0) * 2.0 + d * 0.999);
          col = uSignal * (0.58 + 0.21 * rl);
        }
        outColor = vec4(col, 1.0);
      }`,
  })
  const scene = new Scene()
  scene.add(new Mesh(new PlaneGeometry(2, 2), material))
  return { scene, camera: new OrthographicCamera(-1, 1, 1, -1, 0, 1), material }
}
