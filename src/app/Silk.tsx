import { useEffect, useRef } from 'react';
import { Renderer, Program, Mesh, Triangle } from 'ogl';
import { motion, useTransform, type MotionValue } from 'framer-motion';

const vertex = `
attribute vec2 position;
varying vec2 uv;
void main(){
 uv=position*.5+.5;
 gl_Position=vec4(position,0.,1.);
}`;

// Broad fabric folds with narrow highlights along the crests.
const fragment = `
precision highp float;
varying vec2 uv;
uniform vec2 cursor;
uniform float progress;
uniform float aspect;
void main(){
 vec2 p=(uv-.5)*vec2(aspect,1.);
 float falloff=exp(-3.*dot(p-cursor,p-cursor));
 float t=progress*2.6+falloff*.22;
 float a=p.x*.72-p.y*.66;
 float b=p.x*.66+p.y*.72;
 float warp=.17*sin(b*3.6+t)+.09*cos(5.*a-2.*b+t);
 float wave=11.*(a+warp)+t+.21*sin(7.*b+3.*a+t);
 float ridge=sin(wave)+.33*sin(2.*wave+b*3.)+.14*cos(wave*3.-b);
 float satin=.69+.14*ridge+.12*pow(max(0.,cos(wave-.5)),8.);
 satin+=.06*cos(6.*b-3.*a+t)+.04*falloff;
 satin+=.035*sin(3.*wave+7.*b);
 satin=mix(satin,.93,smoothstep(.81,1.,uv.y));
 float grain=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
 float value=mix(.93,satin,smoothstep(.08,.96,uv.x+.32*uv.y))+.033*(grain-.5);
 gl_FragColor=vec4(value*.98,value*.991,value*1.015,1.);
}`;

export default function Silk({
  progress,
  reduced,
}: {
  progress: MotionValue<number>;
  reduced: boolean;
}) {
  const opacity = useTransform(progress, [0, 0.25, 0.65, 1], [1, 0.92, 0.48, 0]);
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    if (!canvas.getContext('webgl2', { alpha: true })) return;
    const renderer = new Renderer({ canvas, dpr: Math.min(1.5, window.devicePixelRatio) });
    const gl = renderer.gl;
    const geometry = new Triangle(gl);
    const cursor = [0, 0];
    const uniforms = { cursor: { value: cursor }, aspect: { value: 1 }, progress: { value: 0 } };
    const program = new Program(gl, { vertex, fragment, uniforms });
    const mesh = new Mesh(gl, { geometry, program });
    let frame = 0,
      visible = false,
      x = 0,
      y = 0;
    function draw() {
      frame = 0;
      if (!visible) return;
      cursor[0] += (x - cursor[0]) * 0.085;
      cursor[1] += (y - cursor[1]) * 0.085;
      uniforms.progress.value = reduced ? 0 : progress.get();
      renderer.render({ scene: mesh });
      if (Math.abs(cursor[0] - x) + Math.abs(cursor[1] - y) > 0.001) request();
    }
    function request() {
      if (!frame && visible) frame = requestAnimationFrame(draw);
    }
    function move(e: PointerEvent) {
      if (e.pointerType !== 'mouse') return;
      const rect = canvas.getBoundingClientRect();
      x = (e.clientX - rect.left - rect.width / 2) / rect.height;
      y = 0.5 - (e.clientY - rect.top) / rect.height;
      request();
    }
    const host = canvas.parentElement!;
    const resize = new ResizeObserver(() => {
      renderer.setSize(host.clientWidth, host.clientHeight);
      uniforms.aspect.value = host.clientWidth / host.clientHeight;
      request();
    });
    const view = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      request();
    });
    view.observe(canvas);
    resize.observe(host);
    if (!reduced) host.addEventListener('pointermove', move);
    const unsubscribe = progress.on('change', () => {
      if (!reduced) request();
    });
    return () => {
      unsubscribe();
      host.removeEventListener('pointermove', move);
      resize.disconnect();
      view.disconnect();
      cancelAnimationFrame(frame);
      geometry.remove();
      program.remove();
    };
  }, [progress, reduced]);
  return (
    <motion.canvas
      style={{ opacity: reduced ? 1 : opacity }}
      ref={ref}
      aria-hidden
      className="silk"
    />
  );
}
