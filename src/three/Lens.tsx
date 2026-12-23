import { useFrame, useThree } from "@react-three/fiber"
import { useEffect, useMemo, useRef } from "react"
import {
  DepthTexture, HalfFloatType, Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderChunk, ShaderMaterial, Vector2,
  WebGLRenderTarget, type Object3D, type PerspectiveCamera,
} from "three"
import { rig } from "./rig"

// Shoulder only: colours below 0.76 pass untouched, so the night matches the page and the sites on
// the display keep their own colours; only highlights roll off instead of clipping.
ShaderChunk.tonemapping_pars_fragment = ShaderChunk.tonemapping_pars_fragment.replace(
  "vec3 CustomToneMapping( vec3 color ) { return color; }",
  /* glsl */ `vec3 CustomToneMapping( vec3 color ) {
    color *= toneMappingExposure;
    float peak = max(color.r, max(color.g, color.b));
    if (peak < 0.76) return color;
    float d = 1.0 - 0.76, soft = 1.0 - d * d / (peak + d - 0.76);
    color *= soft / peak;
    return mix(color, vec3(soft), 1.0 - 1.0 / (0.15 * (peak - soft) + 1.0));
  }`,
)

const fragmentShader = /* glsl */ `
  uniform sampler2D tColor, tDepth;
  uniform vec2 texel;
  uniform float near, far, focus, radius;
  varying vec2 vUv;
  float dist(vec2 uv) {
    float z = texture2D(tDepth, uv).x * 2.0 - 1.0;
    return 2.0 * near * far / (far + near - z * (far - near));
  }
  // Pixels of blur at a distance: a small sharp zone around the subject, then a real lens falloff.
  float coc(float d) { return radius * clamp((abs(d - focus) - 0.16) / d * 3.2, 0.0, 1.0); }
  float hash(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
  void main() {
    float d0 = dist(vUv), c0 = coc(d0);
    vec4 sum = vec4(texture2D(tColor, vUv).rgb, 1.0);
    float turn = hash(gl_FragCoord.xy) * 6.2831853;
    for (int i = 1; i <= TAPS; i++) {
      float r = sqrt(float(i) / float(TAPS)) * radius, a = float(i) * 2.39996323 + turn;
      vec2 uv = vUv + vec2(cos(a), sin(a)) * r * texel;
      float d = dist(uv), c = coc(d);
      // Whatever lies behind the subject must not smear over it.
      if (d > d0) c = min(c, c0 * 1.5);
      float w = smoothstep(r - 1.0, r + 1.0, c);
      sum += vec4(min(texture2D(tColor, uv).rgb, vec3(6.0)) * w, w);
    }
    gl_FragColor = vec4(sum.rgb / sum.a, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    gl_FragColor.rgb += (hash(gl_FragCoord.xy + 17.0) - 0.5) / 255.0;
  }`

/** What this device keeps doing. Only ever goes down, one step at a time. */
const steps = ["dof", "shadows", "dpr", "dpr"] as const

/**
 * Draws the scene, through a depth-of-field pass while `rig.blur` asks for it (desktop only).
 * Also warms every shader before the canvas is shown, and sheds work if frames run long.
 */
export function Lens({ dof, root }: { dof: boolean; root: Object3D | null }) {
  const gl = useThree((s) => s.gl)
  const setDpr = useThree((s) => s.setDpr)
  useEffect(() => {
    rig.dof = dof
  }, [dof])
  const state = useRef({ frame: 0, dof, slow: 0, count: 0, step: dof ? 0 : 2 })

  const post = useMemo(() => {
    if (!dof) return null
    const target = new WebGLRenderTarget(1, 1, { type: HalfFloatType, samples: 2 })
    target.depthTexture = new DepthTexture(1, 1)
    const material = new ShaderMaterial({
      defines: { TAPS: 22 },
      uniforms: {
        tColor: { value: target.texture }, tDepth: { value: target.depthTexture }, texel: { value: new Vector2() },
        near: { value: 0.1 }, far: { value: 60 }, focus: { value: 8 }, radius: { value: 0 },
      },
      vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
      fragmentShader, depthTest: false, depthWrite: false,
    })
    const quad = new Mesh(new PlaneGeometry(2, 2), material)
    quad.frustumCulled = false
    const scene = new Scene()
    scene.add(quad)
    return { target, material, scene, camera: new OrthographicCamera(), quad }
  }, [dof])
  useEffect(() => () => {
    post?.target.dispose()
    post?.material.dispose()
    post?.quad.geometry.dispose()
  }, [post])

  useFrame(({ scene, camera, size, viewport }, delta) => {
    const s = state.current
    const lens = (radius: number) => {
      if (!post) return
      // Slightly under native: most of this frame is blurred anyway, and integrated GPUs need the room.
      const w = Math.round(size.width * viewport.dpr * 0.84)
      const h = Math.round(size.height * viewport.dpr * 0.84)
      if (post.target.width !== w || post.target.height !== h) post.target.setSize(w, h)
      const u = post.material.uniforms
      const cam = camera as PerspectiveCamera
      u.texel.value.set(1 / w, 1 / h)
      u.near.value = cam.near
      u.far.value = cam.far
      u.focus.value = rig.distance
      u.radius.value = radius * h * 0.014
      const over = rig.over
      if (over) over.visible = false
      gl.setRenderTarget(post.target)
      gl.render(scene, camera)
      gl.setRenderTarget(null)
      gl.render(post.scene, post.camera)
      if (!over) return
      over.visible = true
      gl.autoClear = false
      gl.render(over, camera)
      gl.autoClear = true
    }

    s.frame++
    if (root && s.frame <= 3) {
      // Everything visible once in each pipeline while the still covers the canvas: drivers link
      // programs on first use, and the first explode would stall otherwise.
      const hidden: Object3D[] = []
      root.traverse((o) => {
        if (!o.visible) hidden.push(o)
        o.visible = true
      })
      if (s.frame === 2) {
        rig.over = root.getObjectByName("glass") ?? null
        lens(1)
      }
      else gl.render(scene, camera)
      for (const o of hidden) o.visible = false
      if (s.frame === 3) {
        performance.mark("3d-phone")
        requestAnimationFrame(() => document.querySelector(".seq")?.classList.add("is-live"))
      }
      return
    }

    // Only an open phone casts shadows on itself.
    gl.shadowMap.autoUpdate = rig.frame.explode > 0
    if (s.dof && rig.blur > 0.02) lens(rig.blur)
    else gl.render(scene, camera)

    // Average over 50 frames; long gaps are tab switches or loading, not load.
    if (rig.pinned || s.frame < 60 || s.step >= steps.length || delta > 0.2) return
    s.slow += delta
    if (++s.count < 50) return
    if (s.slow / s.count > 0.022) {
      const step = steps[s.step++]
      performance.mark(`3d-less-${step}`)
      if (step === "dof") s.dof = rig.dof = false
      else if (step === "shadows") {
        gl.shadowMap.enabled = false
        scene.traverse((o) => o instanceof Mesh && (o.material.needsUpdate = true))
      } else setDpr(Math.max(0.85, viewport.dpr * 0.78))
    }
    s.slow = s.count = 0
  }, 1)
  return null
}
