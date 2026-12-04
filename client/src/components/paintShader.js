export const VERT = `#version 300 es
void main(){ vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)); gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`;

// Colourful silk ribbons: twisting, folded fabric with lighting, flowing left -> right in the centre band only.
export const FRAG = `#version 300 es
precision highp float;
out vec4 o;
uniform vec2 u_res; uniform float u_time, u_alpha, u_period, u_still; uniform vec3 u_color;
vec3 pal(float x){
  vec3 c0 = vec3(0.10, 0.42, 1.00), c1 = vec3(0.10, 0.89, 1.00), c2 = vec3(0.48, 0.17, 1.00), c3 = vec3(1.00, 0.25, 0.64), c4 = vec3(0.65, 0.42, 1.00);
  x = fract(x) * 5.0; float f = fract(x); f = f * f * (3.0 - 2.0 * f); int i = int(floor(x));
  vec3 a = i == 0 ? c0 : i == 1 ? c1 : i == 2 ? c2 : i == 3 ? c3 : c4;
  vec3 b = i == 0 ? c1 : i == 1 ? c2 : i == 2 ? c3 : i == 3 ? c4 : c0;
  return mix(a, b, f);
}
vec4 ribbon(vec2 uv, float i, float t, float F, float aspect, out float soft){
  float s = uv.x * F;
  float fi = i;
  float ph = fi * 1.7;
  float c = 0.078 * (0.6 * sin(s * 1.1 - t * (0.55 + 0.05 * fi) + ph) + 0.4 * sin(s * 2.3 - t * (0.8 + 0.06 * fi) + ph * 2.1));
  float yoff = (fi - 2.5) * 0.02;
  float th = s * 1.6 - t * 0.7 + fi * 1.1 + 0.8 * sin(s * 0.7 - t * 0.4);
  float w = 0.056 * (0.8 + 0.4 * sin(fi * 2.0 + s * 0.5 - t * 0.3));
  float cs = cos(th), sn = sin(th);
  float wp = w * abs(cs) + 0.003;
  float dyr = uv.y - 0.5 - (c + yoff);
  float v = dyr / wp;
  float aa = 1.5 / u_res.y;
  float a = smoothstep(0.0, aa, wp - abs(dyr));
  soft = smoothstep(0.0, 0.03, wp - abs(dyr + 0.014));
    vec3 n = vec3(0.0, -sn * sign(cs), abs(cs));
  n.y += 0.32 * sin(v * 4.0 + s * 1.5 + fi * 2.0 - t * 0.5) * (1.0 - 0.3 * abs(v));
  n.x = 0.25 * cos(s * 1.1 - t * 0.55 + ph);
  n = normalize(n);
  vec3 L = normalize(vec3(-0.35, 0.55, 0.75));
  vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
  float diff = 0.3 + 0.8 * max(dot(n, L), 0.0);
  float spec = pow(max(dot(n, H), 0.0), 22.0) * 0.6 + pow(max(dot(n, H), 0.0), 5.0) * 0.18;
  vec3 base = pal(s * 0.2 - t * 0.03 + fi * 0.17 + 0.1 * v);
  if (cs < 0.0) base *= 0.82;
  vec3 col = base * diff * (0.82 + 0.18 * smoothstep(1.0, 0.5, abs(v))) + vec3(1.0) * spec;
  float al = a * (0.58 + 0.07 * fi);
  return vec4(col * al, al);
}
void main(){
  vec2 uv = gl_FragCoord.xy / u_res;
  float aspect = u_res.x / u_res.y;
  float F = mix(2.2, 4.2, clamp(aspect / 2.0, 0.0, 1.0));
  float t = (u_still > 0.5 ? 3.0 : u_time) * (24.0 / u_period);
  vec4 c = vec4(0.0);
  for (int k = 0; k < 6; k++){
    float soft; vec4 r = ribbon(uv, float(k), t, F, aspect, soft);
    c.rgb *= 1.0 - 0.28 * soft;
    c = r + c * (1.0 - r.a);
  }
  o = c * u_alpha;
}`;
