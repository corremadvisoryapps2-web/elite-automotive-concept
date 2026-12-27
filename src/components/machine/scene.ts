/** The 3D car. Loaded only when a visitor uses it; everything also works without it. */
import {
  ACESFilmicToneMapping, BoxGeometry, CanvasTexture, Color, Mesh, MeshBasicMaterial, MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene, SRGBColorSpace, Vector3, WebGLRenderer, type Material,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { VIEWS, type Part, type Vec, type View } from "./parts";

export type Machine = Awaited<ReturnType<typeof createMachine>>;
type Options = { url: string; view: View; still?: boolean; onMove?: (place: (at: Vec) => { x: number; y: number; hidden: boolean }) => void };
const rad = Math.PI / 180;

/** Long softboxes in a dark studio, which is what draws clean light lines along a car. */
function studio() {
  const room = new Scene();
  const box = (w: number, h: number, d: number, at: Vec, light: number, colour = 0xffffff) => {
    const m = new Mesh(new BoxGeometry(w, h, d), new MeshBasicMaterial({ color: new Color(colour).multiplyScalar(light) }));
    m.position.set(...at); m.lookAt(0, 0, 0); room.add(m);
  };
  room.background = new Color(0x1a1f25);
  box(7, 7, 0.1, [0, 8, 0], 2.2); box(1.4, 10, 0.1, [0, 7, 0.5], 10);
  box(1, 9, 0.1, [-7, 3.5, 3], 5); box(1, 9, 0.1, [7, 3.5, -3], 5);
  box(8, 0.7, 0.1, [2, 2.6, 9], 5); box(8, 0.7, 0.1, [-2, 2.6, -9], 5);
  box(0.6, 7, 0.1, [9, 2, 3.5], 3, 0x9fdcff); box(0.6, 7, 0.1, [-9, 2, -3.5], 3, 0x9fdcff);
  return room;
}

export async function createMachine(canvas: HTMLCanvasElement, { url, view, still, onMove }: Options) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance", preserveDrawingBuffer: still });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;
  renderer.setPixelRatio(still ? 1 : Math.min(devicePixelRatio, 2));
  const scene = new Scene(), camera = new PerspectiveCamera(26, 1, 0.1, 60);
  const pmrem = new PMREMGenerator(renderer);
  const env = pmrem.fromScene(studio(), 0.02);
  scene.environment = env.texture;

  // Soft shadow under the car.
  const c = document.createElement("canvas"); c.width = c.height = 256;
  const g = c.getContext("2d")!; const grad = g.createRadialGradient(128, 128, 20, 128, 128, 126);
  grad.addColorStop(0, "rgba(0,0,0,.95)"); grad.addColorStop(0.55, "rgba(0,0,0,.7)"); grad.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grad; g.fillRect(0, 0, 256, 256);
  const shade = new CanvasTexture(c); shade.colorSpace = SRGBColorSpace;
  const floor = new Mesh(new PlaneGeometry(4.2, 6.4), new MeshBasicMaterial({ map: shade, transparent: true, depthWrite: false }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0.002, 0.2); scene.add(floor);

  const { scene: car } = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(url);
  scene.add(car);

  // One light "pool" that any part of the car can sit in: this is how the chosen area is highlighted.
  const pool = { uAt: { value: new Vector3() }, uSize: { value: new Vector3(1, 1, 1) }, uPower: { value: 0 } };
  let paint: MeshStandardMaterial | null = null;
  const seen = new Set<Material>();
  car.traverse((o) => {
    if (!(o instanceof Mesh)) return;
    const m = o.material as MeshStandardMaterial;
    if (seen.has(m)) return;
    seen.add(m);
    if (m.name === "Paint") { paint = m; }
    if (m.name === "Glass") { Object.assign(m, { transmission: 0, transparent: true, opacity: 0.32, color: new Color(0x0b1116), roughness: 0.04, metalness: 0.2, depthWrite: false }); return; }
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, pool);
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vSpot;").replace("#include <project_vertex>", "#include <project_vertex>\nvSpot = (modelMatrix * vec4(transformed, 1.0)).xyz;");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vSpot; uniform vec3 uAt; uniform vec3 uSize; uniform float uPower;")
        .replace("#include <opaque_fragment>", "float spot = 1.0 - smoothstep(0.55, 1.0, length((vec3(abs(vSpot.x), vSpot.yz) - uAt) / uSize)); outgoingLight = outgoingLight * (1.0 - 0.45 * uPower * (1.0 - spot)) + vec3(0.0, 0.42, 0.62) * spot * uPower * (0.35 + 0.65 * outgoingLight.b);\n#include <opaque_fragment>");
    };
  });

  const start = VIEWS[view];
  const now = { turn: start.turn, tilt: start.tilt, look: new Vector3(...start.look), power: 0 };
  const goal = { turn: start.turn, tilt: start.tilt, look: new Vector3(...start.look), power: 0 };
  let frame = 0, last = 0, dead = false;
  const v = new Vector3();

  const place = (at: Vec) => {
    v.set(...at);
    // A marker is hidden when it is on the far side of the car.
    const out = v.clone().sub(new Vector3(0, 0.45, 0.2)).setY(0).normalize(), to = camera.position.clone().setY(0).normalize();
    v.project(camera);
    return { x: (v.x + 1) * 50, y: (1 - v.y) * 50, hidden: out.dot(to) < -0.12 };
  };
  const draw = () => {
    // Far enough back for the car's length to fit the frame at any shape.
    const side = Math.abs(Math.sin(now.turn * rad)), width = 3.5 + side * 1.05;
    const half = Math.tan((camera.fov * rad) / 2);
    const far = Math.max(width / 2 / (half * camera.aspect), 0.8 / half) + 0.9;
    camera.position.set(Math.sin(now.turn * rad) * Math.cos(now.tilt * rad), Math.sin(now.tilt * rad), Math.cos(now.turn * rad) * Math.cos(now.tilt * rad)).multiplyScalar(far).add(now.look);
    camera.lookAt(now.look);
    camera.updateMatrixWorld();
    pool.uPower.value = now.power;
    renderer.render(scene, camera);
    onMove?.(place);
  };
  const tick = (t: number) => {
    frame = 0;
    if (dead) return;
    const k = 1 - Math.exp(-Math.min(0.05, (t - last) / 1000 || 0.016) * 6); last = t;
    now.turn += (goal.turn - now.turn) * k; now.tilt += (goal.tilt - now.tilt) * k; now.power += (goal.power - now.power) * k; now.look.lerp(goal.look, k);
    draw();
    // Rests completely when nothing moves, so it does not drain the battery.
    if (Math.abs(goal.turn - now.turn) + Math.abs(goal.tilt - now.tilt) + Math.abs(goal.power - now.power) * 20 > 0.03) wake(); else last = 0;
  };
  const wake = () => { if (!frame && !dead) frame = requestAnimationFrame(tick); };

  const resize = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); draw(); };
  const watch = new ResizeObserver(resize); watch.observe(canvas); resize();

  return {
    view(to: View) {
      const n = VIEWS[to];
      // The short way round.
      goal.turn = now.turn + ((((n.turn - now.turn) % 360) + 540) % 360) - 180; goal.tilt = n.tilt; goal.look.set(...n.look); wake();
    },
    turn(dx: number, dy: number) { goal.turn -= dx; goal.tilt = Math.min(38, Math.max(2, goal.tilt + dy)); wake(); },
    focus(part: Part | null) {
      goal.power = part ? 1 : 0;
      if (part) { pool.uAt.value.set(Math.min(Math.abs(part.at[0]), part.glow[0] * 0.4), part.at[1], part.at[2]); if (part.glow[0] < 0.6) pool.uAt.value.x = Math.abs(part.at[0]); pool.uSize.value.set(...part.glow).multiplyScalar(1.15); }
      wake();
    },
    paint(colour: string) { paint?.color.set(colour); wake(); draw(); },
    jump(to: View) { const n = VIEWS[to]; now.turn = goal.turn = n.turn; now.tilt = goal.tilt = n.tilt; now.look.set(...n.look); goal.look.copy(now.look); draw(); },
    place, draw,
    dispose() { dead = true; cancelAnimationFrame(frame); watch.disconnect(); env.dispose(); pmrem.dispose(); renderer.dispose(); },
  };
}
