// Each vertex keeps its strand and meridian for the entire deformation.
const vertex = `#version 300 es
precision highp float;
uniform float time,beat,gain,scale;
uniform vec3 pointer;
out float ink,energy,focus;
const float tau=6.2831853;
void main(){
 int row=gl_VertexID/320;
 float core=step(40.,float(row));
 float u=float(gl_VertexID%320)/320.;
 float v=(float(row)-40.*core+.5)/(40.-16.*core);
 float t=u*tau;
 float latitude=asin(v*2.-1.);
 float arrival=beat-.17*(1.+cos(t)*cos(latitude));
 float open=gain*(smoothstep(.38,1.44,arrival)-smoothstep(2.46,3.68,arrival));
 float squeeze=gain*sin(3.14159*clamp(arrival/.66,0.,1.));
 float flex=open*(1.+.13*sin(7.*arrival+v*3.));
 float fold=sin(t*2.+latitude*4.+.075*sin(time)+flex*1.3);
 float phi=latitude+cos(latitude)*(.18*fold+flex*.39*tanh(latitude*9.));
 float radius=mix(111.,57.,core)+flex*(8.+10.*fold)-11.*squeeze;
 float angle=t+latitude*.36+core*(1.2+flex*1.8);
 vec3 p=radius*vec3(cos(phi)*cos(angle),sin(phi),cos(phi)*sin(angle));
 if(core>.5)p.yz=p.zy;
 p.yz=mat2(.94,.341,-.341,.94)*p.yz;
 p.xy=mat2(.91,-.414,.414,.91)*p.xy;
 vec2 delta=pointer.xy-p.xy;
 float near=pointer.z*exp(-dot(delta,delta)/2350.);
 p.xy+=delta*near*.31;
 p.z+=near*22.;
 float depth=clamp(.52+p.z/238.,0.,1.);
 p.xy*=460./(475.-p.z*.62);
 float lane=mod(float(row),8.);
 float lead=(beat-.87)*.65-.16*floor(float(row)/8.);
 float trail=exp(-abs(lead-u)*15.)*(1.-step(.5,lane));
 float pulse=exp(-abs(beat-3.08-(p.x+100.)*.003)*11.);
 float outputWave=exp(-length(p.xy-vec2(beat*380.-1280.,0.))*.038);
 pulse+=outputWave;
 energy=clamp(gain*(open*(.08+.46*core)+1.65*trail+1.6*pulse+squeeze*exp(-abs(p.x+85.)*.03))+.4*near,0.,1.);
 ink=(.09+.81*depth*depth)*(1.-core*.78*(1.-open))+.42*energy;
 focus=.35+.65*depth;
 gl_Position=vec4(p.xy/vec2(186.,155.),0.,1.);
 gl_PointSize=scale*(1.08+depth*1.19+energy*1.25);
}`;
const fragment = `#version 300 es
precision mediump float;
in float ink,energy,focus;
uniform float dark;
out vec4 color;
void main(){
 float r=length(gl_PointCoord-.5)*2.;
 vec3 base=mix(vec3(.055),vec3(.96),dark);
 vec3 accent=vec3(dark);
 float alpha=clamp(ink,0.,1.)*(1.-smoothstep(.48*focus,1.,r));
 color=vec4(mix(base,accent,energy),min(1.,alpha*(1.+energy)));
}`;

export function mountField(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("webgl2", {
    alpha: true,
    antialias: false,
  });
  if (!context) return;
  const gl = context;
  const program = gl.createProgram()!;
  for (const [kind, src] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(kind)!;
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return;
  }
  gl.useProgram(program);
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(
    gl.SRC_ALPHA,
    gl.ONE_MINUS_SRC_ALPHA,
    gl.ONE,
    gl.ONE_MINUS_SRC_ALPHA,
  );
  const uniform = (key: string) => gl.getUniformLocation(program, key);
  const loc = {
    pointer: uniform("pointer"),
    time: uniform("time"),
    beat: uniform("beat"),
    gain: uniform("gain"),
  };
  const button = canvas.closest("button")!;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let visible = false,
    raf = 0,
    last = 0,
    clock = 0,
    beat = 5,
    gain = 0,
    playing = false,
    queued = false;
  let x = 0,
    y = 0,
    tx = 0,
    ty = 0,
    weight = 0,
    target = 0;
  function draw() {
    gl.uniform3f(loc.pointer, x, y, weight);
    gl.uniform1f(loc.time, clock);
    gl.uniform1f(loc.beat, beat);
    gl.uniform1f(loc.gain, gain);
    gl.drawArrays(gl.POINTS, 0, 320 * 64);
    if (!canvas.hasAttribute("data-ready")) canvas.dataset.ready = "";
  }
  function tick(now: number) {
    const dt = Math.min(0.1, (now - last) / 1000);
    if (!playing && gain < 0.002 && weight < 0.002 && dt < 0.075) {
      raf = requestAnimationFrame(tick);
      return;
    }
    last = now;
    clock += dt;
    beat += dt;
    if (beat > 4.16) playing = false;
    if (queued && gain < 0.025) {
      queued = false;
      beat = 0;
      playing = true;
    }
    const damp = 1 - Math.exp(-dt * 12);
    gain += (Number(playing) - gain) * damp;
    weight += (target - weight) * damp;
    x += (tx - x) * damp;
    y += (ty - y) * damp;
    draw();
    raf = requestAnimationFrame(tick);
  }
  function update() {
    cancelAnimationFrame(raf);
    if (!visible || document.hidden || reduced.matches) {
      playing = queued = false;
      gain = weight = target = 0;
      draw();
      return;
    }
    last = performance.now();
    raf = requestAnimationFrame(tick);
  }
  function activate() {
    if (reduced.matches || playing || !visible) return;
    if (gain > 0.025) {
      queued = true;
      return;
    }
    beat = 0;
    playing = true;
  }
  function exit() {
    playing = queued = false;
    target = 0;
  }
  function move(e: PointerEvent) {
    if (reduced.matches || e.pointerType === "touch") return;
    const box = button.getBoundingClientRect();
    tx = ((e.clientX - box.left) / box.width) * 360 - 180;
    ty = 150 - ((e.clientY - box.top) / box.height) * 300;
    target = 1;
  }
  const viewport = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  });
  const resize = new ResizeObserver(() => {
    canvas.width = Math.round(
      canvas.clientWidth * Math.min(devicePixelRatio, 2),
    );
    canvas.height = Math.round((canvas.width * 5) / 6);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform1f(uniform("scale"), canvas.width / 360);
    draw();
  });
  function palette() {
    gl.uniform1f(
      uniform("dark"),
      Number(document.documentElement.dataset.theme === "dark"),
    );
    draw();
  }
  const theme = new MutationObserver(palette);
  const intro = new MutationObserver(() => {
    if (button.dataset.active === "true") activate();
  });
  intro.observe(button, { attributes: true, attributeFilter: ["data-active"] });
  theme.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  palette();
  viewport.observe(canvas);
  resize.observe(canvas);
  const controller = new AbortController(),
    opts = { signal: controller.signal };
  canvas.addEventListener(
    "webglcontextlost",
    () => {
      cancelAnimationFrame(raf);
      delete canvas.dataset.ready;
      controller.abort();
      theme.disconnect();
      intro.disconnect();
      viewport.disconnect();
      resize.disconnect();
    },
    opts,
  );
  button.addEventListener("pointermove", move, opts);
  button.addEventListener(
    "pointerleave",
    (e) => {
      if (e.pointerType !== "touch") exit();
    },
    opts,
  );
  button.addEventListener("focus", activate, opts);
  button.addEventListener("blur", exit, opts);
  button.addEventListener("click", activate, opts);
  reduced.addEventListener("change", update, opts);
  document.addEventListener("visibilitychange", update, opts);
  return () => {
    controller.abort();
    cancelAnimationFrame(raf);
    theme.disconnect();
    intro.disconnect();
    viewport.disconnect();
    resize.disconnect();
    gl.deleteProgram(program);
    delete canvas.dataset.ready;
  };
}
