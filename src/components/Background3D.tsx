import { useEffect, useRef } from 'react'
import * as THREE from 'three'

/* ────────────────────────────────────────────────────────────────────────────
   Background3D — the atmosphere behind the sketchbook.
   A WebGL field of drifting pencil dust + slow ink particles + a few floating
   paper fragments, with soft mouse parallax. Deliberately quiet: it breathes
   under the pages without competing for attention. Pauses when the tab hides
   and bows out entirely under prefers-reduced-motion.
   ──────────────────────────────────────────────────────────────────────────── */

const DUST_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  attribute float aScale;
  attribute float aSpeed;
  attribute float aTint;
  varying float vTint;
  varying float vAlpha;
  void main() {
    vTint = aTint;
    vec3 p = position;
    // slow vertical drift + lateral sway, each grain on its own phase
    p.y += sin(uTime * aSpeed + position.x * 2.0) * 6.0;
    p.x += cos(uTime * aSpeed * 0.7 + position.y) * 4.0;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aScale * uPixelRatio * (300.0 / -mv.z);
    vAlpha = smoothstep(0.0, 1.0, aScale * 0.5);
  }
`

const DUST_FRAG = /* glsl */ `
  uniform vec3 uInk;
  uniform vec3 uBlood;
  varying float vTint;
  varying float vAlpha;
  void main() {
    // soft round grain
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.1, d) * vAlpha;
    if (a < 0.01) discard;
    vec3 col = mix(uInk, uBlood, step(0.93, vTint)); // a rare grain bleeds red
    gl_FragColor = vec4(col, a * 0.55);
  }
`

export default function Background3D() {
  const mount = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const host = mount.current
    if (!host) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    // WebGL pode faltar/estourar em alguns aparelhos (modo economia, GPU fraca,
    // limite de contextos). Se falhar, o app segue SEM o fundo 3D — nunca em branco.
    try {
    // fixed full-screen canvas — size from the viewport, not the (size-contained) host
    const vw = () => window.innerWidth
    const vh = () => window.innerHeight

    const scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2(0x060606, 0.0016)

    const camera = new THREE.PerspectiveCamera(60, vw() / vh(), 1, 1200)
    camera.position.z = 320

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' })
    const pixelRatio = Math.min(window.devicePixelRatio, 1.75)
    renderer.setPixelRatio(pixelRatio)
    renderer.setSize(vw(), vh())
    renderer.setClearColor(0x000000, 0)
    host.appendChild(renderer.domElement)

    // ── pencil dust field ───────────────────────────────────────────────────
    const COUNT = 1600
    const positions = new Float32Array(COUNT * 3)
    const scales = new Float32Array(COUNT)
    const speeds = new Float32Array(COUNT)
    const tints = new Float32Array(COUNT)
    for (let i = 0; i < COUNT; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 900
      positions[i * 3 + 1] = (Math.random() - 0.5) * 700
      positions[i * 3 + 2] = (Math.random() - 0.5) * 600
      scales[i] = Math.random() * 2.4 + 0.4
      speeds[i] = Math.random() * 0.25 + 0.05
      tints[i] = Math.random()
    }
    const dustGeo = new THREE.BufferGeometry()
    dustGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    dustGeo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1))
    dustGeo.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1))
    dustGeo.setAttribute('aTint', new THREE.BufferAttribute(tints, 1))

    const dustMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: pixelRatio },
        uInk: { value: new THREE.Color(0xb8b4ab) },
        uBlood: { value: new THREE.Color(0xe0322d) },
      },
      vertexShader: DUST_VERT,
      fragmentShader: DUST_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
    })
    const dust = new THREE.Points(dustGeo, dustMat)
    scene.add(dust)

    // ── floating paper fragments ──────────────────────────────────────────────
    const fragments = new THREE.Group()
    const fragMat = new THREE.MeshBasicMaterial({
      color: 0x14141a,
      transparent: true,
      opacity: 0.5,
      side: THREE.DoubleSide,
    })
    const edgeMat = new THREE.LineBasicMaterial({ color: 0x3a3934, transparent: true, opacity: 0.6 })
    for (let i = 0; i < 7; i++) {
      const w = 40 + Math.random() * 80
      const h = 30 + Math.random() * 70
      const geo = new THREE.PlaneGeometry(w, h)
      const mesh = new THREE.Mesh(geo, fragMat)
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), edgeMat)
      mesh.add(edges)
      mesh.position.set((Math.random() - 0.5) * 700, (Math.random() - 0.5) * 500, -100 - Math.random() * 300)
      mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI)
      mesh.userData.spin = (Math.random() - 0.5) * 0.0009
      mesh.userData.spin2 = (Math.random() - 0.5) * 0.0006
      fragments.add(mesh)
    }
    scene.add(fragments)

    // ── interaction + loop ────────────────────────────────────────────────────
    const pointer = { x: 0, y: 0 }
    const target = { x: 0, y: 0 }
    const onMove = (e: PointerEvent) => {
      target.x = (e.clientX / window.innerWidth - 0.5) * 2
      target.y = (e.clientY / window.innerHeight - 0.5) * 2
    }
    window.addEventListener('pointermove', onMove, { passive: true })

    const clock = new THREE.Clock()
    let raf = 0
    let running = true

    const render = () => {
      if (!running) return
      raf = requestAnimationFrame(render)
      const t = clock.getElapsedTime()
      dustMat.uniforms.uTime.value = t

      pointer.x += (target.x - pointer.x) * 0.04
      pointer.y += (target.y - pointer.y) * 0.04

      dust.rotation.y = t * 0.012 + pointer.x * 0.15
      dust.rotation.x = pointer.y * 0.1

      fragments.children.forEach((m) => {
        m.rotation.x += (m.userData.spin as number)
        m.rotation.y += (m.userData.spin2 as number)
      })
      fragments.rotation.y = pointer.x * 0.2
      fragments.rotation.x = pointer.y * 0.12

      camera.position.x += (pointer.x * 30 - camera.position.x) * 0.03
      camera.position.y += (-pointer.y * 22 - camera.position.y) * 0.03
      camera.lookAt(scene.position)

      renderer.render(scene, camera)
    }
    render()

    const onVisibility = () => {
      running = document.visibilityState === 'visible'
      if (running) {
        clock.start()
        render()
      }
    }
    document.addEventListener('visibilitychange', onVisibility)

    const onResize = () => {
      camera.aspect = vw() / vh()
      camera.updateProjectionMatrix()
      renderer.setSize(vw(), vh())
    }
    window.addEventListener('resize', onResize)

    return () => {
      running = false
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', onVisibility)
      dustGeo.dispose()
      dustMat.dispose()
      fragments.children.forEach((m) => {
        const mesh = m as THREE.Mesh
        mesh.geometry.dispose()
      })
      fragMat.dispose()
      edgeMat.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement)
    }
    } catch (err) {
      // sem WebGL neste dispositivo → segue sem fundo 3D (conteúdo intacto)
      console.warn('Background3D desativado (WebGL indisponível):', err)
      try {
        host.replaceChildren()
      } catch {
        /* ignore */
      }
      return
    }
  }, [])

  return (
    <div
      ref={mount}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
      style={{ contain: 'layout paint' }}
    />
  )
}
