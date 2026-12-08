// Живой градиент сверху: красно-чёрная краска с зерном. Тянется за курсором и закручивается вместе с колесом.
const FRAG = `precision highp float;
uniform vec2 uRes; uniform vec2 uMouse; uniform float uTime; uniform float uSpin; uniform float uEnergy; uniform vec4 uLogo;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + 11.7; a *= .5; } return v; }
mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
void main(){
  vec2 uv = gl_FragCoord.xy / uRes; float asp = uRes.x / uRes.y;
  vec2 p = (uv - .5) * vec2(asp, 1.);
  vec2 m = (uMouse - .5) * vec2(asp, 1.);
  // колесо закручивает всю краску вокруг центра своего круга
  vec2 c = vec2(0., -.62);
  float d = length(p - c);
  p = c + rot(uSpin * .22 + uEnergy * .5 * smoothstep(1.6, .1, d)) * (p - c);
  float t = uTime * .06;
  vec2 q = vec2(fbm(p * 1.5 + t), fbm(p * 1.5 - t + 4.2));
  vec2 r = vec2(fbm(p * 1.9 + 2.2 * q + vec2(1.7, 9.2) + t * 1.4), fbm(p * 1.9 + 2.2 * q + vec2(8.3, 2.8) - t));
  float f = fbm(p * 1.4 + 2.6 * r);
  // пятно у курсора и большое пятно справа, как в градиенте Smear
  float blob = exp(-pow(length(p - m) / (.34 + .1 * uEnergy), 2.));
  float base = exp(-pow(length(p - vec2(.42 * asp * .6, .1)) / .62, 2.));
  float v = f * 1.06 + blob * .36 + base * .2 + uEnergy * .16 - .34;
  // вокруг логотипа краска темнеет: красная рамка и ярлык не должны сливаться с фоном
  vec2 lg = (uv - uLogo.xy) * vec2(asp, 1.) / uLogo.zw;
  v *= 1. - .6 * exp(-pow(length(lg) * .72, 2.2));
  // вниз краска уходит в чёрное, чтобы колесо читалось
  v *= smoothstep(-.06, .48, uv.y) * .92 + .08;
  vec3 ink = vec3(.043), deep = vec3(.353, .039, .024), red = vec3(1., .165, .122), hot = vec3(1., .416, .361), glow = vec3(1., .953, .937);
  vec3 col = mix(ink, deep, smoothstep(.2, .46, v));
  col = mix(col, red, smoothstep(.46, .68, v));
  col = mix(col, hot, smoothstep(.78, .9, v));
  col = mix(col, glow, smoothstep(.94, 1.08, v) * .7);
  gl_FragColor = vec4(col, 1.);
}`;
const VERT = "attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }";

export function startGradient(canvas, getState) {
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
  if (!gl) { canvas.classList.add("no-gl"); return { frame() {} }; }
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog); gl.useProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { canvas.classList.add("no-gl"); return { frame() {} }; }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, "a"); gl.linkProgram(prog); gl.useProgram(prog);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const u = {}; ["uRes", "uMouse", "uTime", "uSpin", "uEnergy", "uLogo"].forEach((n) => { u[n] = gl.getUniformLocation(prog, n); });

  const resize = () => {
    // краска мягкая, поэтому считаем её в половинном разрешении: так не греется телефон
    const k = Math.min(window.devicePixelRatio || 1, 1) * .6;
    canvas.width = Math.max(2, Math.round(innerWidth * k)); canvas.height = Math.max(2, Math.round(innerHeight * k));
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  addEventListener("resize", resize); resize();

  return {
    frame(time) {
      const s = getState();
      gl.uniform2f(u.uRes, canvas.width, canvas.height);
      gl.uniform2f(u.uMouse, s.mx, 1 - s.my);
      gl.uniform1f(u.uTime, time);
      gl.uniform1f(u.uSpin, s.spin);
      gl.uniform1f(u.uEnergy, s.energy);
      gl.uniform4f(u.uLogo, s.logo[0], s.logo[1], s.logo[2], s.logo[3]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
