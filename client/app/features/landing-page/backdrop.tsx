"use client";
import { useEffect, useRef } from "react";
import styles from "./landing.module.css";

// Adapted from the portfolio backdrop. Only the peaks of the noise field carry violet.
const FRAG = `precision highp float;
uniform vec2 res;
uniform float time;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}

float fbm(vec2 p) {
  float sum = 0.0, amp = 0.5;
  for (int i = 0; i < 4; i++) { sum += amp * noise(p); p = p * 2.0 + vec2(3.1, 1.7); amp *= 0.5; }
  return sum;
}

void main() {
  vec2 uv = gl_FragCoord.xy / res;
  vec2 p = gl_FragCoord.xy / res.y;

  vec2 warp = vec2(fbm(p * 1.1 + time * 0.035), fbm(p * 1.1 + 4.7 - time * 0.03));
  float field = (p.x * 0.45 + p.y * 0.3 + 1.5 * fbm(p * 0.85 + warp * 1.6 + time * 0.02)) * 1.4 - time * 0.04;
  float band = 0.5 + 0.5 * sin(field * 6.2832);

  float glow = 0.5 + 0.5 * sin(field * 6.2832 - 2.2);
  vec3 violet = mix(vec3(0.23, 0.055, 0.50), vec3(0.54, 0.23, 0.98), glow);
  float ribbon = smoothstep(0.76, 0.985, band);
  vec3 col = mix(vec3(0.009, 0.006, 0.017), violet, ribbon);

  col *= 1.0 - 0.35 * length(uv - 0.5); // vignette
  gl_FragColor = vec4(col, 1.0);
}`;

const SCALE = 0.35; // render small, let CSS upscale: cheap and blurs into smoke
const NOISE = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%25' height='100%25' filter='url(%23n)'/></svg>")`;

export default function Backdrop() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false });
    if (!gl) return;

    const program = gl.createProgram();
    if (!program) return;
    const attach = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    };
    attach(
      gl.VERTEX_SHADER,
      "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}",
    );
    attach(gl.FRAGMENT_SHADER, FRAG);
    gl.bindAttribLocation(program, 0, "a");
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return;
    }
    gl.useProgram(program);
    const triangle = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, triangle);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const resolution = gl.getUniformLocation(program, "res");
    const time = gl.getUniformLocation(program, "time");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false,
      frame = 0,
      last = 0,
      elapsed = 12;
    const render = () => {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(resolution, canvas.width, canvas.height);
      gl.uniform1f(time, elapsed);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const tick = (now: number) => {
      if (!visible || reduce.matches) {
        frame = 0;
        return;
      }
      if (now - last >= 33) {
        elapsed += Math.min(now - last, 100) / 1000;
        last = now;
        render();
      }
      frame = requestAnimationFrame(tick);
    };
    const resume = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const resize = new ResizeObserver(() => {
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * SCALE));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * SCALE));
      render();
    });
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      resume();
    });
    resize.observe(canvas);
    observer.observe(canvas);
    reduce.addEventListener("change", resume);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resize.disconnect();
      reduce.removeEventListener("change", resume);
      gl.deleteBuffer(triangle);
      gl.deleteProgram(program);
    };
  }, []);

  return (
    <div className={styles.smoke} aria-hidden="true">
      <canvas ref={ref} />
      <div style={{ backgroundImage: NOISE }} />
    </div>
  );
}
