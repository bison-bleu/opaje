const t="vec3 deplier(vec2 e) { vec3 n = vec3(e, 1.0 - abs(e.x) - abs(e.y)); float t = max(-n.z, 0.0); n.x += n.x >= 0.0 ? -t : t; n.y += n.y >= 0.0 ? -t : t; return normalize(n); }";export const RELEVE_F=`
centroid in vec3 vP, vN; layout(location=0) out highp uvec2 sortie; uniform vec3 uCam, uVers[3]; uniform int uPiece;
void main() {
    vec3 n = normalize(vN); n /= abs(n.x) + abs(n.y) + abs(n.z); vec2 e = n.z >= 0.0 ? n.xy : (1.0 - abs(n.yx)) * vec2(n.x >= 0.0 ? 1.0 : -1.0, n.y >= 0.0 ? 1.0 : -1.0); uvec2 u = uvec2(e * 16383.0 + 16383.5);
    sortie = uvec2(floatBitsToUint(dot(vP - uCam, uVers[0])), u.x | u.y << 15 | uint(uPiece + 1) << 30);
}`,REPERER_F=`
layout(location=0) out highp uint sortie; uniform sampler2D uTrajets; uniform float uSaut;
void main() {
    ivec2 b = ivec2(gl_FragCoord.xy) * 4; vec3 bas = vec3(9.0), haut = vec3(-9.0); uint m = 0u; sortie = 0u;
    for (int i = 0; i < 36; i++) { vec4 c = texelFetch(uTrajets, b - 1 + ivec2(i % 6, i / 6), 0); if (c.a > 0.1) { bas = min(bas, c.rgb); haut = max(haut, c.rgb); } }
    haut -= bas; if (2.0 * max(haut.r, max(haut.g, haut.b)) <= uSaut) return;
    for (int i = 0; i < 16; i++) {
        ivec2 q = b + ivec2(i & 3, i >> 2); vec4 o = texelFetch(uTrajets, q, 0); float saut = 0.0; if (o.a < 0.1) continue;
        for (int k = 0; k < 4; k++) { ivec2 e = k == 0 ? ivec2(1, 0) : ivec2(k - 2, 1); vec4 u = texelFetch(uTrajets, q + e, 0), v = texelFetch(uTrajets, q - e, 0); if (abs(u.a - o.a) + abs(v.a - o.a) < 0.1) { vec3 d = abs(u.rgb + v.rgb - 2.0 * o.rgb); saut = max(saut, max(d.r, max(d.g, d.b))); } }
        if (saut > uSaut) m |= 1u << i;
    }
    sortie = m;
}`;const e=`
int compter(uint m) { m -= m >> 1 & 0x5555u; m = (m & 0x3333u) + (m >> 2 & 0x3333u); m = m + (m >> 4) & 0x0F0Fu; return int(m + (m >> 8) & 31u); }
int cases(int n) { return min(64, 4 * n); }`;export const PLAN_V=`
uniform int uMode; uniform highp usampler2D uMarques; uniform vec3 uBlocs;
void main() {
    gl_PointSize = 8.0; if (uMode != 2) { gl_Position = vec4(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0, 0.5, 1.0); return; }
    int l = int(uBlocs.z); ivec2 b = ivec2(uBlocs.xy) + ivec2(gl_VertexID % l, gl_VertexID / l); gl_Position = texelFetch(uMarques, b, 0).r == 0u ? vec4(2.0, 2.0, 2.0, 1.0) : vec4((vec2(b) * 2.0 + 1.0) / vec2(textureSize(uMarques, 0)) - 1.0, 0.5, 1.0);
}`,RECUEILLIR_F=`
out vec4 sortie; uniform sampler2D uTrajets, uRayons; uniform highp usampler2D uMarques;
${e}
void main() {
    ivec2 q = ivec2(gl_FragCoord.xy), b = q >> 2; sortie = texelFetch(uTrajets, q, 0); if (sortie.a < 0.1) return;
    uint m = texelFetch(uMarques, b, 0).r, moi = 1u << ((q.x & 3) + 4 * (q.y & 3)); if ((m & moi) == 0u) return;
    int n = compter(m), f = cases(n); vec4 s = vec4(sortie.rgb, 1.0);
    for (int j = compter(m & moi - 1u); j < f; j += n) s += vec4(texelFetch(uRayons, b * 8 + ivec2(j & 1 | j >> 1 & 2 | j >> 2 & 4, j >> 1 & 1 | j >> 2 & 2 | j >> 3 & 4), 0).rgb, 1.0);
    sortie.rgb = s.rgb / s.a;
}`,MEMOIRE_F=`
out vec4 sortie; uniform sampler2D uTrajets, uMemoire; uniform highp usampler2D uReleve; uniform vec3 uCam, uVers[3]; uniform mat4 uVPAvant; uniform vec4 uMemo;
void main() {
    ivec2 q = ivec2(gl_FragCoord.xy), fin = textureSize(uTrajets, 0) - 1; vec4 o = texelFetch(uTrajets, q, 0); sortie = vec4(0.0); if (o.a < 0.1) return;
    float qui = floor(o.a * 3.0 + 0.5), age = 31.0; sortie = vec4(o.rgb, qui + 0.015625); if (uMemo.x >= 1.0) return;
    vec2 e = (vec2(q) + 0.5) / vec2(fin + 1) * 2.0 - 1.0; vec3 p = uCam + (uVers[0] + e.x * uVers[1] + e.y * uVers[2]) * uintBitsToFloat(texelFetch(uReleve, q, 0).x); vec4 a = uVPAvant * vec4(vec3(p.x, p.z, -p.y) * 0.001, 1.0);
    vec2 u = (a.xy / a.w * 0.5 + 0.5) * vec2(fin + 1) - 0.5; ivec2 i = ivec2(floor(u)); vec2 f = u - vec2(i); if (any(lessThan(i, ivec2(0))) || any(greaterThanEqual(i, fin))) return;
    vec4 X = vec4(f.x * (-0.5 + f.x * (1.0 - 0.5 * f.x)), 1.0 + f.x * f.x * (-2.5 + 1.5 * f.x), f.x * (0.5 + f.x * (2.0 - 1.5 * f.x)), f.x * f.x * (-0.5 + 0.5 * f.x)), Y = vec4(f.y * (-0.5 + f.y * (1.0 - 0.5 * f.y)), 1.0 + f.y * f.y * (-2.5 + 1.5 * f.y), f.y * (0.5 + f.y * (2.0 - 1.5 * f.y)), f.y * f.y * (-0.5 + 0.5 * f.y)), doux = vec4(0.0); vec3 net = vec3(0.0); bool plein = true;
    for (int k = 0; k < 16; k++) {
        ivec2 c = ivec2(k & 3, k >> 2); vec4 t = texelFetch(uMemoire, clamp(i + c - 1, ivec2(0), fin), 0); if (floor(t.a) != qui) { plein = false; continue; } net += t.rgb * X[c.x] * Y[c.y];
        if (c.x == 1 || c.x == 2) if (c.y == 1 || c.y == 2) { float w = abs(float(2 - c.x) - f.x) * abs(float(2 - c.y) - f.y); if (w > 0.02) { doux += vec4(t.rgb, 1.0) * w; age = min(age, floor(fract(t.a) * 64.0 + 0.5)); } }
    }
    if (doux.a < 0.02) return; vec3 h = plein ? net : doux.rgb / doux.a, m = vec3(0.0), v = vec3(0.0); float n = 0.0;
    for (int k = 0; k < 9; k++) { vec4 t = texelFetch(uTrajets, clamp(q + ivec2(k % 3, k / 3) - 1, ivec2(0), fin), 0); if (abs(t.a - o.a) < 0.1) { m += t.rgb; v += t.rgb * t.rgb; n++; } }
    m /= n; v = sqrt(max(v / n - m * m, 0.0)) * uMemo.y + uMemo.z; h = mix(clamp(h, m - v, m + v), o.rgb, max(1.0 / (age + 1.0), uMemo.x));
    vec3 pas = exp2(floor(log2(max(h, 0.001))) - 10.0); h = (floor(h / pas + fract(52.9829189 * fract(dot(vec2(q) + 5.588238 * uMemo.w, vec2(0.06711056, 0.00583715))))) + 0.25) * pas;
    sortie = vec4(h, qui + min(age + 1.0, uMemo.x > 0.0 ? floor(1.0 / uMemo.x) : 31.0) * 0.015625);
}`,ACETATE_F=`
out vec4 sortie;
uniform highp sampler3D uVol; uniform sampler2D uGrav; uniform samplerCube uStudio, uDedans;
uniform vec3 uVLo, uVEch, uVDe, uVA; uniform vec4 uAxeXc[2], uAxeZc[3];
#ifdef FACE
const int uPiece = 0; const bool BRANCHE = false;
#else
uniform int uPiece; const bool BRANCHE = true;
#endif
uniform vec3 uCam, uFond, uAxeX, uAxeY, uAxeZ, uVue; uniform vec4 uSortie, uAbs, uAme, uPeauA, uFen, uMotif, uGA, uGL, uEncreG; uniform vec3 uFini, uReste, uLame; uniform vec4 uTrame[4]; uniform mat4 uVP; uniform sampler2D uDerriere; uniform vec3 uVoir, uJoint[2]; uniform vec3 uRainure, uLueur; uniform vec4 uTexte; uniform vec2 uCode; uniform vec3 uCreuxT; uniform vec4 uEclat; uniform vec2 uEffort; uniform vec3 uBoutO, uBoutX, uBoutZ; uniform vec4 uBoutT;
vec3 coder(vec3 c) { return sqrt(clamp(c * 0.25, 0.0, 1.0)); }
uniform sampler2D uTrajets; uniform vec2 uReprise;
#ifdef PLAN
uniform highp usampler2D uReleve, uMarques; uniform int uMode; uniform float uTirage; uniform vec3 uVers[3]; vec3 vP;
${t}${e}
#else
centroid in vec3 vP, vN, vX; centroid in vec4 vS0, vS1, vS2, vS3; centroid in vec2 vMO;
#endif
#ifdef DEVIE
uniform vec4 uPlan; uniform vec3 uLCam;
#endif
const float N1 = 1.49;
vec3 lampes(samplerCube s, vec3 d, float rug) { vec3 c = textureLod(s, vec3(dot(d, uAxeX), dot(d, uAxeY), dot(d, uAxeZ)), rug * 6.0).rgb; return c * c * 4.0; }
vec3 studio(vec3 d, float rug) { return lampes(uStudio, d, rug); }
float courbe = 0.0;
float entre(float v, float a, float b, float f) { return smoothstep(a - f, a + f, v) * (1.0 - smoothstep(b - f, b + f, v)); }
float passe(vec3 p, vec3 d) {
    if (!BRANCHE) return 1.0;
    float a = 0.0, t = (-54.0 - p.y) / min(d.y, -1e-3); if (d.y < 0.0) { vec2 q = p.xz + d.xz * t; float f = 0.8 + (0.04 + courbe) * t; a = entre(q.x, -57.0, 58.5, f) * entre(q.y, -12.0, 16.0, f) * (1.0 - mix(uMotif.w, 0.45, smoothstep(-15.0, 15.0, p.y)) * entre(abs(q.x - 0.7), 9.4, 47.7, f) * entre(q.y, -9.1, 12.4, f)) * smoothstep(0.0, 0.03, -d.y); }
    float e = uPiece == 1 ? 1.0 : -1.0; if (d.x * e > 0.02) { t = (54.8 - p.x * e) / (d.x * e); vec2 q = p.yz + d.yz * t; q.y -= 11.0 - 0.45 * max(q.x - 33.0, 0.0); float f = 0.4 + (0.02 + courbe) * t; a = max(a, step(20.0, t) * entre(q.x, -54.0, 60.0, 3.0) * entre(q.y, -3.5, 3.5, f) * min(1.0, 3.5 / f)); }
    return 1.0 - 0.88 * a;
}
float fresnel(float c, float n) { float g = n * n - 1.0 + c * c; if (g <= 0.0) return 1.0; g = sqrt(g); float a = (g - c) / (g + c), b = (c * (g + c) - 1.0) / (c * (g - c) + 1.0); return 0.5 * a * a * (1.0 + b * b); }
vec3 devant(vec3 N, vec3 V) { float nv = dot(N, V); return nv < 0.02 ? normalize(N + V * (0.02 - nv)) : N; }
float paroi(float s) { return (1.0 - smoothstep(-0.015, 0.03, s)) * smoothstep(-0.10, -0.045, s); }
#ifndef POSE
vec3 dehors(vec3 p, vec3 d) {
    vec3 f = lampes(uDedans, d, uFen.w) * uFen.z * passe(p, d); vec3 J = uJoint[p.x < 0.0 ? 0 : 1]; if (abs(p.x) > 50.0) f *= mix(0.1, 1.0, smoothstep(0.05, 0.6, abs(dot(J.xy, p.xy) + J.z))); float a = smoothstep(uFen.x, uFen.y, dot(d, uVue)); if (uVoir.x <= 0.0 || a <= 0.0) return f;
    vec3 q = p + d * uVoir.x; vec4 e = uVP * vec4(vec3(q.x, q.z, -q.y) * 0.001, 1.0), i = textureLod(uDerriere, e.xy / e.w * 0.5 + 0.5, log2(max(uVoir.y * uVoir.z / e.w, 1.0))); vec3 c = pow(i.rgb, vec3(2.2));
    return mix(f, mix(f * c, c, i.a), a);
}
vec2 axe(float y) { float u = (y - 6.0) / 60.0, v = u * u, w = v * v; vec4 P = vec4(1.0, u, v, v * u); return vec2(dot(uAxeXc[0], P) + w * dot(uAxeXc[1], P), dot(uAxeZc[0], P) + w * (dot(uAxeZc[1], P) + w * dot(uAxeZc[2], P))); }
vec2 champ(vec3 p) { vec3 q = p; if (BRANCHE) { vec2 a = axe(p.y); q = vec3(p.x - a.x, p.y, p.z - a.y); } q = clamp((q - uVLo) * uVEch, 0.0, 1.0); if (BRANCHE) q = q.yxz; return textureLod(uVol, uVDe + q * uVA, 0.0).rg; }
vec3 pente(vec3 p, vec2 k) { const vec2 e = vec2(0.13, -0.13); return normalize(e.xyy * dot(k, champ(p + e.xyy)) + e.yyx * dot(k, champ(p + e.yyx)) + e.yxy * dot(k, champ(p + e.yxy)) + e.xxx * dot(k, champ(p + e.xxx)) + 1e-9); }
float reste(vec3 w) { return max(w.r, max(w.g, w.b)); }
float suivre(vec3 o, vec3 d, float fin, out bool metal) {
    float t = 0.05, a = 0.0, b = 9.0, t0 = 0.0; bool dedans = false, libre = false; metal = false;
    for (int i = 0; i < PAS && float(i) < uEffort.y; i++) {
        vec2 c = champ(o + d * t); float s = -c.x; if (s > 0.03) dedans = true;
        if (c.y > 0.04) libre = true; if (libre && c.y < 0.03 && c.y < b && c.y < s + 0.02) { metal = true; return b > 8.0 ? t : t + c.y * (t - t0) / max(b - c.y, 1e-3); }
        if (s < 0.03 && s < a && dedans) return max(t + s * (t - t0) / max(a - s, 1e-3), 0.0);
        if (!dedans && t > 0.8) return 0.2;
        a = s; b = c.y; t0 = t; t += max(min(abs(s), c.y) * 0.97, dedans ? 0.035 : 0.07); if (t > fin) break;
    }
    return -t;
}
float guilloche(vec3 p, vec3 n, vec2 v, float pixel) {
    if (!BRANCHE || abs(n.x) < 0.75) return 0.0; int k = n.x * (uPiece == 1 ? -1.0 : 1.0) > 0.0 ? 0 : 2; float dz = p.z - uMotif.x - uMotif.y * (p.y + 18.25), h = mix(uLame.x, 0.44, smoothstep(uLame.y, uLame.z, p.y)), ici = (k == 0 ? smoothstep(0.44, 0.52, abs(dz)) : 1.0 - smoothstep(uLame.z - 1.5, uLame.z, p.y)) * (1.0 - smoothstep(h - 0.10, h, abs(dz))); if (ici <= 0.0) return 0.0;
    float m = 0.0, L = k == 0 ? 0.042 : 0.075;
    for (int f = 0; f < 2; f++) { vec4 q = uTrame[k + f]; float z = f == 0 ? -q.y : q.y, u = (p.y + p.z * z) / q.x - q.z, e = (fract(u) - 0.5) * q.x * 0.7071, l = L + pixel * 0.5, a = 0.7071 * (v.x + z * v.y); m = max(m, min(q.w + (k == 0 ? 2.7 : 1.0) * a * a, 1.0) * exp(-e * e / (l * l)) * L / l); }
    return m * ici;
}
vec3 trajet(vec3 p, vec3 d, vec3 w, vec3 V, float pixel) {
    vec3 T = vec3(0.0), M = vec3(0.0); int fond = min(REBONDS, int(uEffort.x + 0.5));
    for (int s = 0; s < fond; s++) {
        bool metal; float t = suivre(p, d, log(max(reste(w), SEUIL) / SEUIL) / uAbs.w + 0.05, metal); vec3 q0 = w * exp(-uAbs.rgb * abs(t)); M += w - q0; w = q0; if (reste(w) < SEUIL * 1.01) return T + w * 0.3 + M * uReste;
        p += d * abs(t); if (t < 0.0 || s == fond - 1 && !metal) return T + w * dehors(p, d) + M * uReste;
        if (metal && !BRANCHE && abs(p.x) < 48.5) return T + w * uRainure * mix(vec3(1.0), uRainure * 0.36, smoothstep(0.05, 0.85, -champ(p).x)) + M * uReste;
        if (metal) {
            vec3 n = pente(p, vec2(0.0, 1.0)); float m = guilloche(p, n, V.yz, pixel), r = smoothstep(uLame.y, uLame.z, p.y), b = uEclat.w * smoothstep(mix(0.72, 0.90, r), mix(0.94, 0.985, r), n.z) * step(p.z - uMotif.x - uMotif.y * (p.y + 18.25), uLame.x + 0.3) * (s == 0 && abs(t) < 0.6 ? 0.0 : 1.0); T += w * (uAme.rgb * (n.x * (uPiece == 1 ? -1.0 : 1.0) > 0.0 ? vec3(1.0) : vec3(1.0, 0.78, 0.62)) * uMotif.z * m * (1.0 - b) + uEclat.rgb * b); w *= (1.0 - m) * (1.0 - b); if (dot(d, n) > -0.05) n = normalize(n - d * (dot(d, n) + 0.05)); d = reflect(d, n); w *= uAme.rgb; p += n * 0.03; continue; }
        vec3 n = pente(p, vec2(1.0, 0.0)); float c = dot(d, n); if (c <= 0.02) return T + w * dehors(p, d) + M * uReste;
        float k = 1.0 - N1 * N1 * (1.0 - c * c);
        if (k > 0.0) {
            float f = fresnel(c, 1.0 / N1); vec3 q = normalize(N1 * d + (sqrt(k) - N1 * c) * n);
            T += w * (1.0 - f) * dehors(p, q); w *= f; if (reste(w) < 0.012) break;
        }
        d = reflect(d, n); p -= n * 0.02;
    }
    return T + (M + w) * uReste;
}
#endif
#ifndef PLAN
float jour(vec3 d) {
    float x = d.x, y = d.y, z = d.z;
    return dot(vS0, vec4(.282095, .488603 * y, .488603 * z, .488603 * x)) + dot(vS1, vec4(1.092548 * x * y, 1.092548 * y * z, .315392 * (3. * z * z - 1.), 1.092548 * x * z))
         + dot(vS2, vec4(.546274 * (x * x - y * y), .590044 * y * (3. * x * x - y * y), 2.890611 * x * y * z, .457045 * y * (5. * z * z - 1.)))
         + dot(vS3, vec4(.373176 * z * (5. * z * z - 3.), .457045 * x * (5. * z * z - 1.), 1.445306 * z * (x * x - y * y), .590044 * x * (x * x - 3. * y * y)));
}
float ouvert(vec3 R) { return min(min(clamp(jour(R), 0.0, 1.0), passe(vP, R)), smoothstep(0.0, 0.18, vMO.y)); }
#ifdef FACE
uniform vec4 uVitre[8]; uniform vec3 uTamis;
vec3 tamis(vec3 p, vec3 d) {
    if (uTamis.x > 0.999) return vec3(1.0);
    int k = p.x > 0.0 ? 4 : 0; vec3 o = p - uVitre[k].xyz; float b = dot(o, d), h = b * b - dot(o, o) + uVitre[k].w * uVitre[k].w; if (h <= 0.0) return vec3(1.0);
    h = sqrt(h); float t = -b - h; if (t < 0.0) t = -b + h; if (t < 0.0 || t > 70.0) return vec3(1.0);
    vec3 q = p + d * t; float c = dot(d, q - uVitre[k].xyz) / uVitre[k].w, e = uVitre[k + 3].w; q -= uVitre[k + 3].xyz;
    vec2 s = abs(vec2(dot(q, uVitre[k + 1].xyz) / uVitre[k + 1].w, dot(q, uVitre[k + 2].xyz) / uVitre[k + 2].w));
    return mix(pow(uTamis, vec3(1.0 / sqrt(1.0 - (1.0 - c * c) / 2.25))), vec3(1.0), smoothstep(0.985, 1.015, pow(pow(s.x, e) + pow(s.y, e), 1.0 / e)));
}
#else
vec3 tamis(vec3 p, vec3 d) { return vec3(1.0); }
#endif
vec3 brillant(vec3 N, vec3 V, float rug) { vec3 R = reflect(-V, N); return (0.0388 + (fresnel(dot(N, V), N1) - 0.0388) * uPeauA.w) * mix(uReste * uPeauA.z, studio(R, rug) * uPeauA.y * uLueur * tamis(vP, R), ouvert(R)); }
#endif
#ifdef POSE
uniform vec2 uQui; bool mien(float a) { return floor(a * uQui.x + uQui.y) == float(uPiece + 1); }
vec3 lire() {
    vec2 q = gl_FragCoord.xy * uReprise.xy - 0.5; ivec2 i = ivec2(floor(q)), fin = textureSize(uTrajets, 0) - 1; vec2 f = q - vec2(i); vec4 s = vec4(0.0);
    for (int k = 0; k < 4; k++) { ivec2 e = ivec2(k & 1, k >> 1); vec4 t = texelFetch(uTrajets, clamp(i + e, ivec2(0), fin), 0); if (mien(t.a)) s += vec4(t.rgb, 1.0) * (abs(1.0 - float(e.x) - f.x) * abs(1.0 - float(e.y) - f.y) + 1e-3); }
    if (s.a < 0.01) for (int k = 0; k < 16; k++) { ivec2 e = ivec2(k & 3, k >> 2) - 1; vec4 t = texelFetch(uTrajets, clamp(i + e, ivec2(0), fin), 0); if (mien(t.a)) s += vec4(t.rgb, 1.0); }
    vec3 c = s.rgb / max(s.a, 1e-4); return c * c * 4.0;
}
#endif
#ifdef PLAN
vec3 normale(uint u) { return deplier(vec2(float(u & 32767u), float(u >> 15 & 32767u)) / 16383.0 - 1.0); }
vec3 situer(ivec2 q, uint z) { vec2 e = (vec2(q) + 0.5) / vec2(textureSize(uReleve, 0)) * 2.0 - 1.0; return uCam + (uVers[0] + e.x * uVers[1] + e.y * uVers[2]) * uintBitsToFloat(z); }
void voisin(ivec2 q, ivec2 e, uint moi, vec3 N, out vec3 dp, out vec3 dn) {
    uvec2 a = texelFetch(uReleve, q + e, 0).xy, b = texelFetch(uReleve, q - e, 0).xy; dp = dn = vec3(0.0); float m = 1e9;
    if ((a.y ^ moi) >> 30 == 0u) { dp = situer(q + e, a.x) - vP; dn = normale(a.y) - N; m = dot(dp, dp); }
    if ((b.y ^ moi) >> 30 == 0u) { vec3 d = vP - situer(q - e, b.x); if (dot(d, d) < m) { dp = d; dn = N - normale(b.y); } }
}
#endif
void main() {
#ifdef PLAN
    ivec2 moi = ivec2(gl_FragCoord.xy); int tour = 0; sortie = vec4(0.0);
    if (uMode == 2) { ivec2 b = moi >> 3; uint m = texelFetch(uMarques, b, 0).r; if (m == 0u) return; int n = compter(m), j = moi.x & 1 | (moi.y & 1) << 1 | (moi.x & 2) << 1 | (moi.y & 2) << 2 | (moi.x & 4) << 2 | (moi.y & 4) << 3; if (j >= cases(n)) return; tour = j / n + 1; for (int r = j % n; r > 0; r--) m &= m - 1u; int i = compter((m & ~m + 1u) - 1u); moi = b * 4 + ivec2(i & 3, i >> 2); }
    uvec2 g = texelFetch(uReleve, moi, 0).xy; if (int(g.y >> 30) != uPiece + 1) return;
    vP = situer(moi, g.x); vec3 N = normale(g.y), px, py, gx, gy; voisin(moi, ivec2(1, 0), g.y, N, px, gx); voisin(moi, ivec2(0, 1), g.y, N, py, gy); float pixel = length(abs(px) + abs(py)) * 0.7;
    float rang = uTirage < 0.0 ? float(tour) : float(tour) + 5.0 * (uTirage + float(2 * moi.x + 3 * moi.y & 31));
    if (rang > 0.0) { vec2 o = fract(vec2(0.7548777, 0.5698403) * rang + 0.5) - 0.5; vP += px * o.x + py * o.y; N = normalize(N + gx * o.x + gy * o.y); }
    vec3 V = normalize(uCam - vP);
#else
#ifdef DEVIE
    if ((dot(uPlan.xyz, vX) + uPlan.w) * (dot(uPlan.xyz, uLCam) + uPlan.w) > 0.0) discard;
#endif
    vec3 N = normalize(vN), V = normalize(uCam - vP), gx = dFdx(N), gy = dFdy(N); float pixel = length(fwidth(vP)) * 0.7, ecart = 0.5 * (dot(gx, gx) + dot(gy, gy));
#endif
    float encre = 0.0, creux = 0.0, ombre = 1.0, sous = 0.0, bord = 0.0, large = 0.0; vec3 E = vec3(0.0), N0 = N, pli = vec3(0.0); if (BRANCHE) {
        bool nom = uGL.w > 0.5; vec3 a = vP; if (nom) { vec3 r = refract(-V, N, 1.0 / N1); a += r * (uTexte.x / max(-dot(r, N), 0.4)); }
        vec2 q = a.yz - uGA.xy, uv = vec2(q.x * uGA.z, uGL.x - q.y * uGA.w); float ici = step(N.x * (uPiece == 1 ? -1.0 : 1.0), -0.6) * step(0.0, q.x) * step(0.0, q.y); vec2 fin = vec2(uGL.z - uGA.x, uGL.y); vec3 ex = vec3(0.0, 1.0, 0.0), ez = vec3(0.0, 0.0, 1.0);
        if (uBoutT.z > 0.0 && a.y > uGL.z) { vec3 o = a - uBoutO; q = vec2(dot(o, uBoutX), dot(o, uBoutZ)); uv = uBoutT.xy + vec2(q.x, -q.y) * uGA.zw; ici = step(N.x, -0.6) * step(0.0, q.x) * step(0.0, q.y); fin = uBoutT.zw; ex = uBoutX; ez = uBoutZ; }
        ici *= step(q.x, fin.x) * step(q.y, fin.y); bool sans = a.y > uCode.x && a.y < uCode.y;
#ifdef PLAN
        vec3 t = textureGrad(uGrav, uv, vec2(px.y, -px.z) * uGA.zw, vec2(py.y, -py.z) * uGA.zw).rgb; if (sans) t = vec3(0.0, 0.502, 0.502); float s = (0.5 - t.r) * uTexte.y; large = pixel;
#else
        vec3 t = texture(uGrav, uv).rgb; if (sans) t = vec3(0.0, 0.502, 0.502); float s = (0.5 - t.r) * uTexte.y; large = length(vec2(dFdx(s), dFdy(s)));
#endif
        float b = clamp(0.5 - s / max(large, 1e-4), 0.0, 1.0) * ici;
        if (nom) { encre = b; sous = step(s, -3.0 * large) * ici; ombre = 1.0 - 0.48 * ici * (1.0 - smoothstep(0.07, 0.17, s)); 
#ifndef PLAN
            float c = (s + 0.065) / 0.03; E = uEncreG.rgb * mix(vec3(1.0), studio(N, 1.0), 0.35) * mix(0.5, 1.0, vMO.y) * t.g * 2.0 * (1.0 + 0.14 * exp(-c * c));
#endif
        }
        else { creux = b; bord = s; pli = ((t.g * 2.0 - 1.004) * ex + (t.b * 2.0 - 1.004) * ez) * uTexte.w * ici * (1.0 - smoothstep(0.03, 0.1, pixel)); N = normalize(N - pli * paroi(s)); }
    }
#ifdef PLAN
    if (sous > 0.5) return;
    int n = tour == 0 && creux > 0.01 ? 5 : 1; vec3 s = vec3(0.0); N = devant(N, V); float f = fresnel(dot(N, V), N1);
    for (int k = 0; k < n; k++) {
        vec3 H = N; if (creux > 0.01) { float a = 1.5708 + 2.51327 * float(k) + 2.4 * float(tour); H = normalize(N + uTexte.z * creux * vec3(0.0, cos(a), sin(a))); float hv = dot(H, V); if (hv < 0.05) H = normalize(H + V * (0.05 - hv)); }
        s += trajet(vP, refract(-V, H, 1.0 / N1), vec3(1.0 - f), V, pixel);
    }
    sortie = vec4(coder(s / float(n)), float(uPiece + 1) / 3.0);
#else
    float rug = sqrt(sqrt(min(1.0, pow(mix(uPeauA.x, uEncreG.w, creux), 4.0) + min(ecart, 0.18))));
    N = devant(N, V); float F = fresnel(dot(N, V), N1); vec3 L = vec3(0.0), T = vec3(0.0);
#ifdef POSE
    T = lire();
#else
    int n5 = creux > 0.01 ? 5 : 1; if (encre > 0.99) n5 = 0;
    for (int k5 = 0; k5 < n5; k5++) {
        vec3 H = N; if (n5 > 1) { float a = 1.5708 + 2.51327 * float(k5); H = normalize(N + uTexte.z * creux * vec3(0.0, cos(a), sin(a))); float hv = dot(H, V); if (hv < 0.05) H = normalize(H + V * (0.05 - hv)); }
        T += trajet(vP, refract(-V, H, 1.0 / N1), vec3(1.0 - F), V, pixel);
    }
    if (n5 > 1) T /= 5.0;
#endif
    courbe = 0.2 * min(sqrt(ecart) / max(pixel, 1e-4), 1.5);
    if (dot(pli, pli) > 1e-5 && bord < 0.03 + large && bord > -0.10 - large) { for (int i = 0; i < 4; i++) L += 0.25 * brillant(devant(normalize(N0 - pli * paroi(bord + (float(i) - 1.5) * 0.3 * large)), V), V, rug); }
    else L = brillant(N, V, rug);
    L += T * ombre + creux * uCreuxT;
    if (encre > 0.0) { vec3 R = reflect(-V, N); L = mix(L, (0.0388 + (F - 0.0388) * uPeauA.w) * studio(R, rug) * uPeauA.y * uLueur * ouvert(R) + E, encre); }
    L = max(L, 0.0); vec3 c = pow(L, vec3(1.0 / 2.2)); c = max((c - 0.5) * uSortie.x + 0.5, 0.0); float h = max(c.r, max(c.g, c.b)), k = 1.0 - uFini.x;
    vec3 rond = mix(c, 1.0 - uFini.x * exp((k - c) / uFini.x), step(k, c)), tenu = c * (h > k ? 1.0 - uFini.x * exp((k - h) / uFini.x) : h) / max(h, 1e-4); c = mix(rond, tenu, uFini.y * (1.0 - smoothstep(1.35, 2.1, h)));
    sortie = vec4(mix(uFond, c, uSortie.y), 1.0);
#endif
}`;
