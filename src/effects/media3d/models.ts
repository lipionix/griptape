/** Low-poly cassette / record / book models with our own printed labels (canvas text, no real covers). */
import {
  BoxGeometry,
  CanvasTexture,
  CylinderGeometry,
  Group,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  NearestFilter,
  type Object3D,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

export type Kind = 'vhs' | 'vinyl' | 'book'
export interface Label {
  title: string
  sub: string
  signal: boolean
}
/** Handles the effect animates: whole object, plus moving parts per kind. */
export interface Model {
  root: Group
  body: Group
  spin: Object3D[]
  slide?: Object3D
  hinge?: Object3D
}

// lacquer-ish plastics (arcmarumo: clearcoat 0.25-0.5, roughness ~0.45)
const shell = (color: number) =>
  new MeshPhysicalMaterial({ color, roughness: 0.45, clearcoat: 0.4, clearcoatRoughness: 0.3 })
const matte = (color: number) => new MeshStandardMaterial({ color, roughness: 0.8 })

function labelTexture(l: Label, w: number, h: number, fonts: { mono: string; display: string }) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const g = c.getContext('2d')
  if (g) {
    g.fillStyle = l.signal ? '#ff3b1f' : '#e9e5da'
    g.fillRect(0, 0, w, h)
    g.fillStyle = '#0b0b0a'
    g.fillRect(0, h * 0.78, w, h * 0.04)
    g.font = `700 ${Math.round(h * 0.34)}px ${fonts.display}`
    g.textBaseline = 'top'
    g.fillText(l.title.slice(0, 22), w * 0.06, h * 0.12, w * 0.88)
    g.font = `400 ${Math.round(h * 0.16)}px ${fonts.mono}`
    g.fillText(l.sub.slice(0, 32), w * 0.06, h * 0.52, w * 0.88)
  }
  const t = new CanvasTexture(c)
  t.magFilter = NearestFilter
  return t
}

const at = (o: Object3D, x: number, y: number, z: number) => {
  o.position.set(x, y, z)
  return o
}

export function buildModel(kind: Kind, l: Label, fonts: { mono: string; display: string }): Model {
  const root = new Group()
  const body = new Group()
  root.add(body)
  const label = (w: number, h: number) =>
    new Mesh(
      new BoxGeometry(w, h, 0.01),
      new MeshStandardMaterial({ map: labelTexture(l, 512, Math.round((512 * h) / w), fonts), roughness: 0.7 }),
    )
  if (kind === 'vhs') {
    body.add(new Mesh(new RoundedBoxGeometry(2.4, 0.9, 0.28, 2, 0.04), shell(0x161616)))
    body.add(at(label(1.7, 0.26), 0, 0.24, 0.15))
    body.add(at(new Mesh(new BoxGeometry(1.75, 0.42, 0.02), shell(0x050505)), 0, -0.14, 0.15))
    const spin: Object3D[] = []
    for (const x of [-0.48, 0.48]) {
      const reel = new Group()
      reel.add(new Mesh(new CylinderGeometry(0.16, 0.16, 0.02, 12).rotateX(Math.PI / 2), matte(0xe6e3dc)))
      for (let i = 0; i < 6; i++) {
        const spoke = new Mesh(new BoxGeometry(0.02, 0.13, 0.025), matte(0x222222))
        spoke.rotation.z = (i / 6) * Math.PI * 2
        reel.add(spoke)
      }
      spin.push(at(reel, x, -0.14, 0.175))
      body.add(reel)
    }
    return { root, body, spin }
  }
  if (kind === 'vinyl') {
    const disc = new Group()
    disc.add(new Mesh(new CylinderGeometry(0.92, 0.92, 0.02, 40).rotateX(Math.PI / 2), shell(0x0d0d0d)))
    disc.add(
      at(new Mesh(new CylinderGeometry(0.58, 0.58, 0.022, 32).rotateX(Math.PI / 2), shell(0x161616)), 0, 0, 0.004),
    )
    disc.add(
      at(
        new Mesh(new CylinderGeometry(0.2, 0.2, 0.03, 24).rotateX(Math.PI / 2), matte(l.signal ? 0xff3b1f : 0xd8d2c4)),
        0,
        0,
        0.01,
      ),
    )
    body.add(at(disc, 0.12, 0, -0.02))
    body.add(at(new Mesh(new RoundedBoxGeometry(1.28, 1.36, 0.05, 2, 0.015), matte(0x3a3a38)), -0.22, 0, 0.02))
    body.add(at(label(0.72, 0.32), -0.36, 0.38, 0.05))
    return { root, body, spin: [disc], slide: disc }
  }
  body.add(at(new Mesh(new RoundedBoxGeometry(0.72, 1.9, 0.03, 2, 0.01), shell(0x1c1c1b)), 0, 0, -0.24))
  body.add(at(new Mesh(new BoxGeometry(0.64, 1.74, 0.42), matte(0xd9d3c3)), 0.02, 0, 0))
  body.add(at(new Mesh(new RoundedBoxGeometry(0.07, 1.9, 0.48, 2, 0.02), shell(0x1c1c1b)), -0.36, 0, 0))
  const hinge = at(new Group(), -0.36, 0, 0.22)
  const cover = at(new Mesh(new RoundedBoxGeometry(0.72, 1.9, 0.03, 2, 0.01), shell(0x1c1c1b)), 0.36, 0, 0)
  hinge.add(cover)
  hinge.add(at(label(0.5, 0.28), 0.36, 0.4, 0.02))
  body.add(hinge)
  return { root, body, spin: [], hinge }
}
