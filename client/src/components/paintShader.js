export const VERT = `#version 300 es
void main(){ vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)); gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`;

// Poured, glossy paint: viscous fingering front, flow streaks, height-field lighting.
export const FRAG = `#version 300 es
precision highp float;
out vec4 o;
uniform vec2 u_res; uniform float u_time, u_alpha, u_period, u_still; uniform vec3 u_color;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++){ v += a * noise(p); p = p * 2.03 + 17.0; a *= 0.5; } return v; }

// One body of paint. ph = progress, returns colour+alpha (premultiplied)
vec4 body(vec2 q, float ph, float seed, float tone){
  float band = 0.8;
  float Lmax = (u_res.x / u_res.y) * 1.2 + 0.45;
  float R1 = ph * Lmax, R2 = (ph - band) * Lmax;
  float f0 = length(vec2(q.x, max(abs(q.y) - 0.06, 0.0) * 1.5));
  float ang = atan(q.y * 1.5, q.x + 0.7);
  float fing = fbm(vec2(ang * 1.6 + seed, f0 * 0.6)) + 0.5 * fbm(vec2(ang * 3.5 + seed * 3.0, f0 * 1.2 - u_time * 0.02));
  float f = f0 + (fing - 0.75) * 0.24 + 0.06 * (fbm(q * 3.0 + seed) - 0.5);
  float t1 = smoothstep(0.0, 0.24, R1 - f);
  float t2 = R2 <= 0.0 ? 1.0 : smoothstep(0.0, 0.24, f - R2);
  float relief = fbm(vec2(f * 2.2 - u_time * 0.04, ang * 2.5 + seed));
  float h = t1 * t2 * (0.8 + 0.3 * relief);
  vec3 n = normalize(vec3(-dFdx(h) * 14.0, -dFdy(h) * 14.0, 1.0));
  vec3 L = normalize(vec3(-0.5, 0.55, 0.7));
  float w = fbm(q * 2.6 + vec2(seed, -u_time * 0.03) + 2.0 * fbm(q * 1.6 + seed));
  vec3 col = u_color * (0.72 + 0.5 * w) * tone;
  float diff = 0.62 + 0.55 * dot(n, L);
  float spec = pow(max(dot(reflect(-L, n), vec3(0,0,1)), 0.0), 28.0);
  col = col * diff * mix(0.78, 1.0, smoothstep(0.0, 0.35, h)) + vec3(1.0) * spec * 0.5;
  float a = smoothstep(0.0, 0.05, h);
  return vec4(col * a, a);
}
void main(){
  vec2 uv = gl_FragCoord.xy / u_res;
  vec2 q = vec2((1.0 - uv.x) * (u_res.x / u_res.y), uv.y - 0.5);
  float x = u_still > 0.5 ? 0.42 : fract(u_time / u_period);
  float band = 0.8;
  float ph = x * (1.0 + band);
  vec4 A = body(q, ph, 1.7, 1.0);
  vec4 B = body(q, ph * 0.78 - 0.02, 8.3, 0.82);
  vec4 c = B + A * (1.0 - B.a);
  o = c * u_alpha;
}`;
