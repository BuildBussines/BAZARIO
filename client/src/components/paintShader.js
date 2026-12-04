export const VERT = `#version 300 es
void main(){ vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)); gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`;

// A glossy ribbon of poured paint flowing right -> left across the middle of the screen.
export const FRAG = `#version 300 es
precision highp float;
out vec4 o;
uniform vec2 u_res; uniform float u_time, u_alpha, u_period, u_still; uniform vec3 u_color;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++){ v += a * noise(p); p = p * 2.03 + 17.0; a *= 0.5; } return v; }

float aaw = 1.5;
vec4 stream(vec2 q, float ph, float seed, float wBase, float yOff, float tone){
  float band = 0.85;
  float Lmax = (u_res.x / u_res.y) * 1.15 + 0.5;
  float xf = ph * Lmax, xt = (ph - band) * Lmax;
  float yc = yOff + 0.05 * sin(q.x * 1.7 + seed) + 0.025 * sin(q.x * 4.3 + seed * 2.0 - u_time * 0.2) + 0.04 * (fbm(vec2(q.x * 1.2 - u_time * 0.05, seed)) - 0.5);
  float w = wBase * (0.7 + 0.6 * fbm(vec2(q.x * 1.6 - u_time * 0.08, seed + 3.0))) * (0.95 + 0.1 * noise(vec2(q.x * 5.0 - u_time * 0.25, seed)));
  float hl = 0.38;
  float hx = clamp((q.x - (xf - hl)) / hl, 0.0, 1.0);
  float cap = sqrt(max(1.0 - hx * hx, 0.0));
  float bulge = 1.0 + 0.3 * exp(-pow((q.x - (xf - 0.55 * hl)) / (0.5 * hl), 2.0));
  float tl = 0.9;
  float tx = clamp((xt + tl - q.x) / tl, 0.0, 1.0);
  float tcap = pow(max(1.0 - tx, 0.0), 0.8);
  float wE = w * cap * bulge * tcap;
  float dyr = q.y - yc;
  float dy = dyr / max(wE, 1e-4);
  float prof = max(1.0 - pow(abs(dy), 3.0), 0.0) + 0.18 * smoothstep(0.55, 0.92, abs(dy)) * step(abs(dy), 1.0);
  float rip = noise(vec2(q.x * 0.7 - u_time * 0.1, dy * 1.6 + seed));
  float H = prof * wE * 8.0 * (0.88 + 0.24 * rip);
  vec3 n = normalize(vec3(-dFdx(H) * 11.0, -dFdy(H) * 11.0, 1.0));
  vec3 L = normalize(vec3(-0.45, 0.6, 0.65));
  float w2 = fbm(vec2(q.x * 1.8 - u_time * 0.06, dy * 1.5 + seed));
  vec3 col = u_color * tone * (0.7 + 0.6 * w2);
  col = mix(col * 1.3, col * 0.9, smoothstep(0.0, 0.6, prof));
  float diff = 0.6 + 0.6 * dot(n, L);
  float spec = pow(max(dot(reflect(-L, n), vec3(0.0, 0.0, 1.0)), 0.0), 26.0);
  float spec2 = pow(max(dot(reflect(-L, n), vec3(0.0, 0.0, 1.0)), 0.0), 12.0);
  col = col * diff + vec3(1.0) * (spec * 0.8 + spec2 * 0.16) + vec3(0.9, 0.95, 1.0) * 0.28 * pow(max(n.y, 0.0), 2.0);
  float a = smoothstep(0.0, aaw / u_res.y, wE - abs(dyr));
  return vec4(col * a, a);
}
void main(){
  vec2 uv = gl_FragCoord.xy / u_res;
  vec2 q = vec2((1.0 - uv.x) * (u_res.x / u_res.y), uv.y - 0.5);
  float x = u_still > 0.5 ? 0.45 : fract(u_time / u_period);
  float ph = x * 1.85;
  aaw = 1.5;
  vec4 A = stream(q, ph, 1.7, 0.105, 0.0, 1.0);
  vec4 B = stream(q, ph - 0.07, 6.1, 0.04, -0.13, 0.82);
  vec4 c = B + A * (1.0 - B.a);
  aaw = 22.0;
  vec4 S = stream(q + vec2(0.0, 0.022), ph, 1.7, 0.105, 0.0, 1.0);
  vec4 sh = vec4(0.0, 0.0, 0.0, S.a * 0.22);
  c = c + sh * (1.0 - c.a);
  o = c * u_alpha;
}`;
