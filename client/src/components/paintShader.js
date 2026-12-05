export const VERT = `#version 300 es
void main(){ vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)); gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`;

// Animated strips in the centre band, flowing left -> right. u_style picks the look:
// 0 silk ribbons, 1 aurora curtains, 2 liquid chrome, 3 neon strings, 4 soft gradient flow.
export const FRAG = `#version 300 es
precision highp float;
out vec4 o;
uniform vec2 u_res; uniform float u_time, u_alpha, u_period, u_still, u_style; uniform vec3 u_color;
vec3 pal(float x){
  vec3 c0 = vec3(0.10, 0.42, 1.00), c1 = vec3(0.10, 0.89, 1.00), c2 = vec3(0.48, 0.17, 1.00), c3 = vec3(1.00, 0.25, 0.64), c4 = vec3(0.65, 0.42, 1.00);
  x = fract(x) * 5.0; float f = fract(x); f = f * f * (3.0 - 2.0 * f); int i = int(floor(x));
  vec3 a = i == 0 ? c0 : i == 1 ? c1 : i == 2 ? c2 : i == 3 ? c3 : c4;
  vec3 b = i == 0 ? c1 : i == 1 ? c2 : i == 2 ? c3 : i == 3 ? c4 : c0;
  return mix(a, b, f);
}
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 3; i++){ v += a * noise(p); p = p * 2.03 + 17.0; a *= 0.5; } return v; }

// ---- 0: silk ribbons ----
vec4 ribbon(vec2 uv, float i, float t, float F, out float soft){
  float s = uv.x * F; float fi = i; float ph = fi * 1.7;
  float c = 0.078 * (0.6 * sin(s * 1.1 - t * (0.55 + 0.05 * fi) + ph) + 0.4 * sin(s * 2.3 - t * (0.8 + 0.06 * fi) + ph * 2.1));
  float yoff = (fi - 2.5) * 0.02;
  float th = s * 1.6 - t * 0.7 + fi * 1.1 + 0.8 * sin(s * 0.7 - t * 0.4);
  float w = 0.056 * (0.8 + 0.4 * sin(fi * 2.0 + s * 0.5 - t * 0.3));
  float cs = cos(th), sn = sin(th);
  float wp = w * abs(cs) + 0.003;
  float dyr = uv.y - 0.5 - (c + yoff);
  float v = dyr / wp;
  float a = smoothstep(0.0, 1.5 / u_res.y, wp - abs(dyr));
  soft = smoothstep(0.0, 0.03, wp - abs(dyr + 0.014));
  vec3 n = vec3(0.0, -sn * sign(cs), abs(cs));
  n.y += 0.32 * sin(v * 4.0 + s * 1.5 + fi * 2.0 - t * 0.5) * (1.0 - 0.3 * abs(v));
  n.x = 0.25 * cos(s * 1.1 - t * 0.55 + ph);
  n = normalize(n);
  vec3 L = normalize(vec3(-0.35, 0.55, 0.75)); vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
  float diff = 0.3 + 0.8 * max(dot(n, L), 0.0);
  float spec = pow(max(dot(n, H), 0.0), 22.0) * 0.6 + pow(max(dot(n, H), 0.0), 5.0) * 0.18;
  vec3 base = pal(s * 0.2 - t * 0.03 + fi * 0.17 + 0.1 * v);
  if (cs < 0.0) base *= 0.82;
  vec3 col = base * diff * (0.82 + 0.18 * smoothstep(1.0, 0.5, abs(v))) + vec3(1.0) * spec;
  float al = a * (0.58 + 0.07 * fi);
  return vec4(col * al, al);
}
vec4 silk(vec2 uv, float t, float F){
  vec4 c = vec4(0.0);
  for (int k = 0; k < 6; k++){ float soft; vec4 r = ribbon(uv, float(k), t, F, soft); c.rgb *= 1.0 - 0.28 * soft; c = r + c * (1.0 - r.a); }
  return c;
}
// ---- 1: aurora curtains ----
vec4 aurora(vec2 uv, float t, float F){
  float s = uv.x * F; vec3 acc = vec3(0.0); float al = 0.0;
  for (int i = 0; i < 4; i++){ float fi = float(i);
    float c = 0.06 * sin(s * 0.9 - t * (0.35 + 0.05 * fi) + fi * 1.9) + 0.035 * sin(s * 2.1 - t * 0.6 + fi * 3.1);
    float dy = uv.y - 0.5 - c - (fi - 1.5) * 0.03;
    float wd = 0.055 + 0.02 * sin(s * 0.8 - t * 0.3 + fi);
    float I = dy > 0.0 ? exp(-pow(dy / (wd * 2.2), 2.0)) : exp(-pow(dy / (wd * 0.4), 2.0));
    float rays = 0.72 + 0.28 * sin(s * 18.0 - t * 0.9 + fi * 2.0 + 2.0 * sin(s * 3.0 - t * 0.3));
    I *= rays;
    vec3 col = pal(s * 0.15 - t * 0.03 + fi * 0.21 + dy * 1.5) * (0.9 + 0.5 * I);
    acc += col * I * 0.75; al += I * 0.7;
  }
  return vec4(acc, clamp(al, 0.0, 0.95));
}
// ---- 2: liquid chrome ----
vec4 chrome(vec2 uv, float t, float F){
  vec4 c = vec4(0.0);
  for (int i = 0; i < 2; i++){ float fi = float(i); float s = uv.x * F;
    float cc = 0.06 * sin(s * 1.0 - t * 0.5 + fi * 2.3) + 0.035 * sin(s * 2.2 - t * 0.8 + fi * 1.1);
    float w = 0.075 * (0.8 + 0.3 * sin(s * 0.7 - t * 0.3 + fi * 2.0)) * (1.0 - 0.35 * fi);
    float dyr = uv.y - 0.5 - cc - (fi - 0.5) * 0.05;
    float v = dyr / w; float a = smoothstep(0.0, 1.5 / u_res.y, w - abs(dyr));
    float tilt = 0.35 * cos(s * 1.0 - t * 0.5 + fi * 2.3) + 0.4 * cos(s * 2.2 - t * 0.8 + fi * 1.1);
    vec3 n = normalize(vec3(-tilt, v * 0.9, sqrt(max(1.0 - v * v, 0.05))));
    vec3 r = reflect(vec3(0.0, 0.0, -1.0), n);
    float e = r.y * 1.6 + 0.35 * sin(r.x * 3.0 + s * 0.8 - t * 0.4);
    vec3 col = pal(e * 0.35 + 0.25 + fi * 0.15 + s * 0.05 - t * 0.02);
    float band = smoothstep(0.2, 0.9, sin(e * 5.0) * 0.5 + 0.5);
    col = mix(col * 0.22, col * 1.2 + 0.15, band);
    col += pow(max(dot(n, normalize(vec3(-0.4, 0.6, 0.7))), 0.0), 40.0) * 0.9;
    float al = a * 0.96; c = vec4(col * al, al) + c * (1.0 - al);
  }
  return c;
}
// ---- 3: neon strings ----
vec4 neon(vec2 uv, float t, float F){
  float s = uv.x * F; vec3 acc = vec3(0.0); float al = 0.0;
  float spread = 0.13 * (0.55 + 0.45 * sin(s * 0.9 - t * 0.4));
  for (int i = 0; i < 16; i++){ float k = float(i) / 15.0;
    float y = (k - 0.5) * spread + 0.05 * sin(s * 1.3 - t * 0.6 + k * 2.6) + 0.025 * sin(s * 2.7 - t * 0.9 + k * 4.0);
    float d = abs(uv.y - 0.5 - y);
    float core = smoothstep(1.6 / u_res.y, 0.0, d); float glow = exp(-d * 70.0) * 0.4;
    vec3 col = pal(k * 0.8 + s * 0.1 - t * 0.04);
    acc += col * (core + glow) * 0.8; al += (core * 0.9 + glow);
  }
  return vec4(acc, clamp(al, 0.0, 0.95));
}
// ---- 4: soft gradient flow ----
vec4 softflow(vec2 uv, float t, float F){
  float s = uv.x * F;
  float c = 0.05 * sin(s * 0.9 - t * 0.4) + 0.03 * sin(s * 1.9 - t * 0.7 + 1.3);
  float dy = uv.y - 0.5 - c; float w = 0.115 * (0.8 + 0.3 * sin(s * 0.6 - t * 0.25));
  float m = smoothstep(w, 0.0, abs(dy)); m = m * m * (3.0 - 2.0 * m);
  vec2 p = vec2(s * 0.9 - t * 0.12, dy * 6.0);
  float n1 = fbm(p + fbm(p * 1.3 + vec2(0.0, t * 0.05)));
  vec3 col = pal(n1 * 1.3 + s * 0.1 - t * 0.03);
  col = mix(col, vec3(1.0), 0.18 * smoothstep(0.55, 0.9, n1));
  float a = m * 0.92; return vec4(col * a, a);
}
void main(){
  vec2 uv = gl_FragCoord.xy / u_res;
  float aspect = u_res.x / u_res.y;
  float F = mix(2.2, 4.2, clamp(aspect / 2.0, 0.0, 1.0));
  float t = (u_still > 0.5 ? 3.0 : u_time) * (24.0 / u_period);
  vec4 c;
  if (u_style < 0.5) c = silk(uv, t, F);
  else if (u_style < 1.5) c = aurora(uv, t, F);
  else if (u_style < 2.5) c = chrome(uv, t, F);
  else if (u_style < 3.5) c = neon(uv, t, F);
  else c = softflow(uv, t, F);
  o = c * u_alpha;
}`;
