/** Procedural low-poly VHS, vinyl and book models with calibrated materials for Bayer dither. */
import {
  BoxGeometry,
  CylinderGeometry,
  DoubleSide,
  Group,
  type Material,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  type Object3D,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  type Texture,
  type WebGLRenderer,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { type BookPages, createBookPages } from './bookpages'
import {
  bookCoverTexture,
  bookSpineTexture,
  type Fonts,
  hashId,
  type Label,
  pageEdgeTexture,
  vhsLabelTexture,
  vinylCenterTexture,
  vinylGroovesTexture,
  vinylSleeveTexture,
} from './textures'

export type Kind = 'vhs' | 'vinyl' | 'book'
export type { Label }

/** Handles the effect animates: whole object, moving parts, and cleanup. */
export interface Model {
  root: Group
  body: Group
  spin: Object3D[]
  spinRates: number[]
  slide?: Object3D
  hinge?: Object3D
  pageFlip?: Object3D
  bookDim?: { bw: number; bh: number; bd: number }
  bookPages?: BookPages
  dispose(): void
}

const at = (o: Object3D, x: number, y: number, z: number) => {
  o.position.set(x, y, z)
  return o
}

const BOOK_TONES: [number, string][] = [
  [0x34322e, '#34322e'],
  [0x474540, '#474540'],
  [0x59564f, '#59564f'],
]

export function buildModel(kind: Kind, l: Label, fonts: Fonts, onLoad?: () => void): Model {
  const root = new Group()
  const body = new Group()
  root.add(body)
  const ownedTex: Texture[] = []
  const ownedMat: Material[] = []
  const ownedGeo: { dispose(): void }[] = []

  const track = <T extends Material>(m: T) => {
    ownedMat.push(m)
    return m
  }
  const geo = <T extends { dispose(): void }>(g: T) => {
    ownedGeo.push(g)
    return g
  }
  const tex = (t: Texture) => {
    ownedTex.push(t)
    return t
  }
  const shell = (color: number, cc = 0.65) =>
    track(new MeshPhysicalMaterial({ color, roughness: 0.36, clearcoat: cc, clearcoatRoughness: 0.18 }))
  const matte = (color: number) => track(new MeshStandardMaterial({ color, roughness: 0.82 }))
  const recess = matte(0x060606)
  const signal = track(new MeshStandardMaterial({ color: 0xff2a10, roughness: 0.45 }))
  const dispose = () => {
    for (const t of ownedTex) t.dispose()
    for (const m of ownedMat) m.dispose()
    for (const g of ownedGeo) g.dispose()
  }

  const h = hashId(l.id)

  if (kind === 'vhs') {
    const casing = shell(0x31302c)
    const flap = shell(0x4a4843, 0.55)
    body.add(new Mesh(geo(new RoundedBoxGeometry(1.88, 1.04, 0.25, 2, 0.035)), casing))
    // Top dust-flap ridge & horizontal parting seam
    body.add(at(new Mesh(geo(new RoundedBoxGeometry(1.86, 0.1, 0.265, 2, 0.015)), flap), 0, 0.48, 0))
    body.add(at(new Mesh(geo(new BoxGeometry(1.89, 0.016, 0.258)), recess), 0, 0.04, 0))
    // Side grip ribs
    for (const sx of [-0.945, 0.945])
      for (let i = 0; i < 4; i++)
        body.add(at(new Mesh(geo(new BoxGeometry(0.016, 0.035, 0.2)), flap), sx, -0.32 + i * 0.12, 0))
    // Iconic red write-protect tab on top-left notch
    body.add(at(new Mesh(geo(new BoxGeometry(0.11, 0.055, 0.08)), signal), -0.78, 0.49, 0.06))
    // Crisp top sticker with poster thumbnail
    const lblTex = tex(vhsLabelTexture(l, fonts, onLoad))
    const lblMat = track(new MeshStandardMaterial({ map: lblTex, roughness: 0.82 }))
    body.add(at(new Mesh(geo(new BoxGeometry(1.38, 0.42, 0.014)), lblMat), 0.02, 0.2, 0.128))
    // Recessed dual-window bay + beveled frame + magnetic tape bridge
    body.add(at(new Mesh(geo(new BoxGeometry(1.3, 0.42, 0.016)), flap), 0, -0.22, 0.122))
    body.add(at(new Mesh(geo(new BoxGeometry(1.22, 0.35, 0.022)), recess), 0, -0.22, 0.124))
    body.add(at(new Mesh(geo(new BoxGeometry(0.76, 0.055, 0.01)), matte(0x1f1e1c)), 0, -0.22, 0.132))
    // 4 recessed corner screw bosses
    for (const [sx, sy] of [
      [-0.84, 0.38],
      [0.84, 0.38],
      [-0.84, -0.42],
      [0.84, -0.42],
    ] as const)
      body.add(
        at(new Mesh(geo(new CylinderGeometry(0.028, 0.028, 0.01, 10).rotateX(Math.PI / 2)), recess), sx, sy, 0.126),
      )
    // Asymmetric tape packs + 6-spoke reels
    const fullL = 0.22 + ((h % 100) / 100) * 0.09
    const fullR = 0.31 - (fullL - 0.22)
    const spin: Object3D[] = []
    const spinRates: number[] = []
    for (const [x, packR] of [
      [-0.36, fullL],
      [0.36, fullR],
    ] as const) {
      body.add(
        at(
          new Mesh(geo(new CylinderGeometry(packR, packR, 0.014, 24).rotateX(Math.PI / 2)), matte(0x181715)),
          x,
          -0.22,
          0.131,
        ),
      )
      const reel = new Group()
      reel.add(new Mesh(geo(new CylinderGeometry(0.145, 0.145, 0.018, 18).rotateX(Math.PI / 2)), matte(0xe6e2d6)))
      reel.add(
        at(new Mesh(geo(new CylinderGeometry(0.048, 0.048, 0.022, 12).rotateX(Math.PI / 2)), recess), 0, 0, 0.002),
      )
      for (let i = 0; i < 6; i++) {
        const spoke = new Mesh(geo(new BoxGeometry(0.026, 0.13, 0.022)), matte(0x282725))
        spoke.rotation.z = (i / 6) * Math.PI * 2
        reel.add(spoke)
      }
      spin.push(at(reel, x, -0.22, 0.138))
      spinRates.push(0.28 / packR)
      body.add(reel)
    }
    return { root, body, spin, spinRates, dispose }
  }

  if (kind === 'vinyl') {
    const disc = new Group()
    const grooves = vinylGroovesTexture()
    const discMat = track(
      new MeshPhysicalMaterial({
        color: 0x2a2926,
        roughness: 0.38,
        clearcoat: 0.85,
        clearcoatRoughness: 0.14,
        bumpMap: grooves,
        bumpScale: 0.028,
        roughnessMap: grooves,
      }),
    )
    // Disc Ø 1.28 strictly smaller than square sleeve 1.38 x 1.38
    disc.add(new Mesh(geo(new CylinderGeometry(0.64, 0.64, 0.018, 48).rotateX(Math.PI / 2)), discMat))
    const centerTex = tex(vinylCenterTexture(l, fonts))
    const centerMat = track(new MeshStandardMaterial({ map: centerTex, roughness: 0.72 }))
    disc.add(
      at(new Mesh(geo(new CylinderGeometry(0.22, 0.22, 0.022, 28).rotateX(Math.PI / 2)), centerMat), 0, 0, 0.002),
    )
    disc.add(at(new Mesh(geo(new CylinderGeometry(0.036, 0.036, 0.026, 14).rotateX(Math.PI / 2)), recess), 0, 0, 0.004))
    body.add(at(disc, 0.22, 0, -0.022))

    // Square jacket with album cover
    const sleeveTex = tex(vinylSleeveTexture(l, fonts, onLoad))
    const sleeveSide = matte(0x4a4843)
    const sleeveFront = track(new MeshStandardMaterial({ map: sleeveTex, roughness: 0.82 }))
    const sleeveGeo = geo(new BoxGeometry(1.38, 1.38, 0.056))
    const sleeve = new Mesh(sleeveGeo, [sleeveSide, sleeveSide, sleeveSide, sleeveSide, sleeveFront, sleeveSide])
    body.add(at(sleeve, -0.2, 0, 0.02))
    // Open right mouth slit
    body.add(at(new Mesh(geo(new BoxGeometry(0.012, 1.32, 0.034)), recess), 0.49, 0, 0.02))
    return { root, body, spin: [disc], spinRates: [1], slide: disc, dispose }
  }

  // Book: thickness & proportion driven by real page count
  const [toneNum, toneHex] = BOOK_TONES[h % BOOK_TONES.length] ?? [0x34322e, '#34322e']
  const p = l.pages ? Math.max(0, Math.min(1, (l.pages - 280) / 560)) : ((h >> 8) % 9) / 8
  const bh = 1.56 + p * 0.24
  const bw = 1.08 + p * 0.1
  const bd = 0.2 + p * 0.28
  const coverMat = shell(toneNum, 0.35)
  const spineTex = tex(bookSpineTexture(l, fonts, toneHex))
  const spineMat = track(new MeshStandardMaterial({ map: spineTex, roughness: 0.72 }))
  const coverTex = tex(bookCoverTexture(l, fonts, toneHex, onLoad))
  const frontMat = track(new MeshStandardMaterial({ map: coverTex, roughness: 0.82 }))
  const bookPages = createBookPages(l, fonts)
  tex(bookPages.leftTex)
  tex(bookPages.rightTex)
  const leftPageMat = track(
    new MeshStandardMaterial({
      map: bookPages.leftTex,
      emissive: 0xffffff,
      emissiveMap: bookPages.leftTex,
      emissiveIntensity: 0.55,
      roughness: 0.96,
      metalness: 0,
    }),
  )
  const rightPageMat = track(
    new MeshStandardMaterial({
      map: bookPages.rightTex,
      emissive: 0xffffff,
      emissiveMap: bookPages.rightTex,
      emissiveIntensity: 0.55,
      roughness: 0.96,
      metalness: 0,
    }),
  )
  const pageSides = track(new MeshStandardMaterial({ map: pageEdgeTexture(), roughness: 0.88 }))

  // Back board
  body.add(at(new Mesh(geo(new RoundedBoxGeometry(bw, bh, 0.032, 2, 0.01)), coverMat), 0, 0, -bd / 2))
  // Page block with striated edges + crisp printed quote page on front (+Z)
  const pages = new Mesh(geo(new BoxGeometry(bw - 0.07, bh - 0.09, bd - 0.05)), [
    pageSides,
    pageSides,
    pageSides,
    pageSides,
    rightPageMat,
    pageSides,
  ])
  body.add(at(pages, 0.025, 0, 0))
  // Spine with vertical title + raised headcap bands
  const spine = new Mesh(geo(new BoxGeometry(0.055, bh, bd + 0.04)), [
    coverMat,
    spineMat,
    coverMat,
    coverMat,
    coverMat,
    coverMat,
  ])
  body.add(at(spine, -bw / 2, 0, 0))
  for (const ry of [-bh * 0.34, bh * 0.34])
    body.add(at(new Mesh(geo(new BoxGeometry(0.068, 0.028, bd + 0.05)), matte(0x6b6860)), -bw / 2, ry, 0))
  // Hinged front cover (inside face carries the printed left frontispiece page)
  const hinge = at(new Group(), -bw / 2, 0, bd / 2)
  const frontCover = new Mesh(geo(new BoxGeometry(bw, bh, 0.032)), [
    coverMat,
    coverMat,
    coverMat,
    coverMat,
    frontMat,
    leftPageMat,
  ])
  hinge.add(at(frontCover, bw / 2, 0, 0))
  body.add(hinge)
  // Turning page leaf used during in-book quote flips
  const pageFlip = at(new Group(), -bw / 2 + 0.03, 0, bd / 2 - 0.025)
  const flipMat = track(new MeshStandardMaterial({ color: 0xf4f0e4, roughness: 0.92, side: DoubleSide }))
  pageFlip.add(at(new Mesh(geo(new PlaneGeometry(bw - 0.14, bh - 0.16)), flipMat), (bw - 0.14) / 2, 0, 0))
  pageFlip.visible = false
  body.add(pageFlip)
  return { root, body, spin: [], spinRates: [], hinge, pageFlip, bookDim: { bw, bh, bd }, bookPages, dispose }
}

export function makeStudioEnv(renderer: WebGLRenderer) {
  const pmrem = new PMREMGenerator(renderer)
  const env = new Scene()
  const strip = (w: number, h: number, color: number, x: number, y: number, z: number, rx = 0, ry = 0) => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color }))
    m.position.set(x, y, z)
    m.rotation.set(rx, ry, 0)
    env.add(m)
  }
  strip(9, 2.4, 0xffffff, 0, 5, 2, Math.PI / 2, 0)
  strip(2.4, 7, 0xfff3de, -5, 1, 3, 0, Math.PI / 3)
  strip(1.8, 7, 0xd8e4ff, 5, 0, -2, 0, -Math.PI * 0.65)
  const rt = pmrem.fromScene(env, 0.04)
  env.traverse((o) => {
    if (o instanceof Mesh) {
      o.geometry.dispose()
      ;(o.material as MeshBasicMaterial).dispose()
    }
  })
  pmrem.dispose()
  return rt
}
