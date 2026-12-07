import { BoxGeometry, Group, Mesh, MeshStandardMaterial, Object3D, Vector3 } from "three"

/** A named box, the building block of every placeholder. */
export function box(name: string, size: [number, number, number], position: [number, number, number], color = "#8a8a90") {
  const mesh = new Mesh(new BoxGeometry(...size), new MeshStandardMaterial({ color, roughness: 0.6 }))
  mesh.name = name
  mesh.position.set(...position)
  return mesh
}

export function group(...children: Object3D[]) {
  const g = new Group()
  g.add(...children)
  return g
}

export type Part = { object: Object3D; rest: Vector3 }

/** Looks up named nodes and remembers their rest position, so rigs animate as offsets. */
export function parts(root: Object3D, names: readonly string[]): Part[] {
  return names.flatMap((name) => {
    const object = root.getObjectByName(name)
    return object ? [{ object, rest: object.position.clone() }] : []
  })
}

export function partsByPrefix(root: Object3D, prefix: string): Part[] {
  const found: Part[] = []
  root.traverse((o) => {
    if (o.name.startsWith(prefix)) found.push({ object: o, rest: o.position.clone() })
  })
  return found
}
