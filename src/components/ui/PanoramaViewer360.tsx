"use client";

import { useEffect, useRef, useState } from "react";
import { Compass, ExternalLink, Maximize2, Minimize2, Pause, Play, RotateCcw, ZoomIn, ZoomOut } from "lucide-react";

const VERT_SRC = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAG_SRC = `
precision highp float;
varying vec2 v_uv;
uniform sampler2D u_tex;
uniform vec2 u_texSize;
uniform float u_yaw;
uniform float u_pitch;
uniform float u_fov;
uniform float u_aspect;
const float PI = 3.14159265359;

vec4 cubic(float v) {
  vec4 n = vec4(1.0, 2.0, 3.0, 4.0) - v;
  vec4 s = n * n * n;
  float x = s.x;
  float y = s.y - 4.0 * s.x;
  float z = s.z - 4.0 * s.y + 6.0 * s.x;
  float w = 6.0 - x - y - z;
  return vec4(x, y, z, w) * (1.0 / 6.0);
}

vec4 sampleBicubic(sampler2D tex, vec2 texCoords) {
  vec2 texSize = max(u_texSize, vec2(1.0));
  vec2 invTexSize = 1.0 / texSize;
  texCoords = texCoords * texSize - 0.5;
  vec2 fxy = fract(texCoords);
  texCoords -= fxy;

  vec4 xcubic = cubic(fxy.x);
  vec4 ycubic = cubic(fxy.y);

  vec4 c = texCoords.xxyy + vec2(-0.5, 1.5).xyxy;
  vec4 s = vec4(xcubic.xz + xcubic.yw, ycubic.xz + ycubic.yw);
  vec4 offset = c + vec4(xcubic.yw, ycubic.yw) / s;
  offset *= invTexSize.xxyy;

  vec4 s0 = texture2D(tex, offset.xz);
  vec4 s1 = texture2D(tex, offset.yz);
  vec4 s2 = texture2D(tex, offset.xw);
  vec4 s3 = texture2D(tex, offset.yw);

  float sx = s.x / (s.x + s.y);
  float sy = s.z / (s.z + s.w);
  return mix(mix(s3, s2, sx), mix(s1, s0, sx), sy);
}

void main() {
  float halfTan = tan(u_fov * 0.5);
  vec3 dir = normalize(vec3(v_uv.x * u_aspect * halfTan, v_uv.y * halfTan, 1.0));

  float cp = cos(u_pitch);
  float sp = sin(u_pitch);
  vec3 p = vec3(dir.x, dir.y * cp - dir.z * sp, dir.y * sp + dir.z * cp);

  float cy = cos(u_yaw);
  float sy = sin(u_yaw);
  vec3 w = vec3(p.x * cy + p.z * sy, p.y, -p.x * sy + p.z * cy);

  float lon = atan(w.x, w.z);
  float lat = asin(clamp(w.y, -1.0, 1.0));
  vec2 eqUv = vec2(0.5 + lon / (2.0 * PI), 0.5 - lat / PI);

  vec4 center = sampleBicubic(u_tex, eqUv);
  vec2 px = 1.0 / max(u_texSize, vec2(1.0));
  vec4 blur = (
    texture2D(u_tex, eqUv + vec2(px.x, 0.0)) +
    texture2D(u_tex, eqUv - vec2(px.x, 0.0)) +
    texture2D(u_tex, eqUv + vec2(0.0, px.y)) +
    texture2D(u_tex, eqUv - vec2(0.0, px.y))
  ) * 0.25;

  gl_FragColor = clamp(center + (center - blur) * 0.45, 0.0, 1.0);
}
`;

function compileShader(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function PanoramaViewer360({ src, alt }: { src: string; alt: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const viewRef = useRef({
    yaw: 0.35,
    pitch: -0.18,
    fov: (86 * Math.PI) / 180,
    dragging: false,
    lastX: 0,
    lastY: 0,
  });

  const [autoRotate, setAutoRotate] = useState(true);
  const autoRotateRef = useRef(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [renderstuffHref, setRenderstuffHref] = useState("https://renderstuff.com/tools/360-panorama-web-viewer/");

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setAutoRotate(false);
        autoRotateRef.current = false;
      }
      if (window.location.protocol === "https:") {
        const fullImgUrl = new URL(src, window.location.origin).toString();
        setRenderstuffHref(
          `https://renderstuff.com/tools/360-panorama-web-viewer-sharing/?image=${encodeURIComponent(fullImgUrl)}&title=${encodeURIComponent(alt)}`
        );
      }
    }
  }, [src, alt]);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl", { antialias: true, alpha: false });
    if (!gl) {
      setWebglFailed(true);
      return;
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) {
      setWebglFailed(true);
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      setWebglFailed(true);
      return;
    }
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      setWebglFailed(true);
      return;
    }
    gl.useProgram(program);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    const aPos = gl.getAttribLocation(program, "a_pos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uTex = gl.getUniformLocation(program, "u_tex");
    const uTexSize = gl.getUniformLocation(program, "u_texSize");
    const uYaw = gl.getUniformLocation(program, "u_yaw");
    const uPitch = gl.getUniformLocation(program, "u_pitch");
    const uFov = gl.getUniformLocation(program, "u_fov");
    const uAspect = gl.getUniformLocation(program, "u_aspect");

    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    let disposed = false;
    let textureReady = false;
    let texWidth = 1024;
    let texHeight = 512;
    let rafId = 0;

    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (disposed) return;
      texWidth = img.naturalWidth || 1024;
      texHeight = img.naturalHeight || 512;
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      textureReady = true;
      setLoaded(true);
    };
    img.onerror = () => {
      if (!disposed) setWebglFailed(true);
    };
    img.src = src;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.floor(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    let prevTime = performance.now();
    const render = (now: number) => {
      if (disposed) return;
      const dt = Math.min(0.05, (now - prevTime) / 1000);
      prevTime = now;

      if (autoRotateRef.current && !viewRef.current.dragging) {
        viewRef.current.yaw += dt * 0.14;
      }

      if (textureReady) {
        gl.uniform1i(uTex, 0);
        gl.uniform2f(uTexSize, texWidth, texHeight);
        gl.uniform1f(uYaw, viewRef.current.yaw);
        gl.uniform1f(uPitch, viewRef.current.pitch);
        gl.uniform1f(uFov, viewRef.current.fov);
        gl.uniform1f(uAspect, canvas.width / Math.max(1, canvas.height));
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      gl.deleteTexture(texture);
      gl.deleteBuffer(buf);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [src]);

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    viewRef.current.dragging = true;
    viewRef.current.lastX = e.clientX;
    viewRef.current.lastY = e.clientY;
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!viewRef.current.dragging) return;
    const dx = e.clientX - viewRef.current.lastX;
    const dy = e.clientY - viewRef.current.lastY;
    viewRef.current.lastX = e.clientX;
    viewRef.current.lastY = e.clientY;

    const sensitivity = viewRef.current.fov * 0.0032;
    viewRef.current.yaw -= dx * sensitivity;
    viewRef.current.pitch = Math.max(-1.42, Math.min(1.42, viewRef.current.pitch + dy * sensitivity));
  };

  const onPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    viewRef.current.dragging = false;
  };

  const adjustZoom = (deltaRad: number) => {
    const minFov = (34 * Math.PI) / 180;
    const maxFov = (96 * Math.PI) / 180;
    viewRef.current.fov = Math.max(minFov, Math.min(maxFov, viewRef.current.fov + deltaRad));
  };

  const onWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    adjustZoom(e.deltaY * 0.0008);
  };

  const resetView = () => {
    viewRef.current.yaw = 0.35;
    viewRef.current.pitch = -0.18;
    viewRef.current.fov = (86 * Math.PI) / 180;
  };

  const toggleFullscreen = async () => {
    const el = containerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      await document.exitFullscreen();
    } else {
      await el.requestFullscreen();
    }
  };

  if (webglFailed) {
    return (
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-navy">
        <img src={src} alt={alt} className="size-full object-cover" />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="relative aspect-[4/3] w-full select-none overflow-hidden bg-navy"
      role="region"
      aria-label={`360 degree interactive VR view: ${alt}`}
    >
      <canvas
        ref={canvasRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onWheel={onWheel}
        className="block size-full cursor-grab touch-none active:cursor-grabbing"
      />

      {!loaded && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-navy/80 text-sm font-medium text-white/80">
          Loading 360° VR View…
        </div>
      )}

      {/* Top badge */}
      <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-2 rounded-full border border-white/20 bg-navy/70 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
        <Compass aria-hidden className="size-3.5 text-brand-300" />
        <span>360° VR View · Drag to explore</span>
      </div>

      {/* Bottom controls */}
      <div className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full border border-white/20 bg-navy/75 p-1 text-white backdrop-blur-md">
        <button
          type="button"
          onClick={() => adjustZoom(-0.14)}
          aria-label="Zoom in"
          title="Zoom in"
          className="rounded-full p-1.5 transition hover:bg-white/15"
        >
          <ZoomIn className="size-4" />
        </button>
        <button
          type="button"
          onClick={() => adjustZoom(0.14)}
          aria-label="Zoom out"
          title="Zoom out"
          className="rounded-full p-1.5 transition hover:bg-white/15"
        >
          <ZoomOut className="size-4" />
        </button>
        <button
          type="button"
          onClick={() => setAutoRotate((v) => !v)}
          aria-label={autoRotate ? "Pause auto-rotation" : "Start auto-rotation"}
          title={autoRotate ? "Pause rotation" : "Auto-rotate"}
          className="rounded-full p-1.5 transition hover:bg-white/15"
        >
          {autoRotate ? <Pause className="size-4" /> : <Play className="size-4" />}
        </button>
        <button
          type="button"
          onClick={resetView}
          aria-label="Reset 360 view"
          title="Reset view"
          className="rounded-full p-1.5 transition hover:bg-white/15"
        >
          <RotateCcw className="size-4" />
        </button>
        <button
          type="button"
          onClick={toggleFullscreen}
          aria-label={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
          title={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
          className="rounded-full p-1.5 transition hover:bg-white/15"
        >
          {isFullscreen ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
        </button>
        <a
          href={renderstuffHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open in Renderstuff 360 Panorama Viewer"
          title="Open in Renderstuff 360 Viewer"
          className="rounded-full p-1.5 transition hover:bg-white/15"
        >
          <ExternalLink className="size-4" />
        </a>
      </div>
    </div>
  );
}
