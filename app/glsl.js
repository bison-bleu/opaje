const e=`
uniform vec4 uRfK, uRfO, uPlan, uLU, uLP, uLE, uLF, uLX; uniform vec3 uLCam, uLC; uniform vec2 uLD;
vec2 rfDecale(vec2 q, float D, vec3 n, vec4 U, vec4 P, vec4 E, vec4 F, vec4 X, vec2 demi) {
    vec3 h = E.xyz * q.x + F.xyz * q.y;
    vec2 a = vec2(dot(h, U.xyz) - P.z, dot(h, cross(n, U.xyz)) - P.w);
    float s = pow(pow(abs(a.x) / U.w, P.y) + pow(abs(a.y) / P.x, P.y), 1.0 / P.y);
    float bord = length(a) * (1.0 / max(s, 0.00001) - 1.0), ph = F.w;
    vec2 dl = -(E.w * q + uRfO.x * dot(q, X.xy) * X.xy + uRfO.y * dot(q, q) * q);
    dl -= uRfO.z * smoothstep(0.55, 1.0, length(q / demi)) * normalize(q + vec2(0.000001));
    dl += X.zw;
    dl += uRfO.w * vec2(sin(q.y * 150.0 + ph) + 0.6 * sin((q.x + q.y) * 105.0 + 1.7 * ph + 1.3), sin(q.x * 135.0 - 1.3 * ph) + 0.6 * sin((q.x - q.y) * 115.0 + 0.8 * ph + 2.1));
    return D * smoothstep(0.0, uRfK.z, bord) * dl;
}
vec3 devier(vec3 X) {
    vec3 K = uLCam;
    float sK = dot(uPlan.xyz, K) + uPlan.w, sX = dot(uPlan.xyz, X) + uPlan.w; if (sK * sX >= 0.0) return X;
    float k = sK / (sK - sX), d = length(uLC - K);
    vec3 h = mix(K, X, k) - uLC;
    vec2 gx = vec2(1.0, 0.0), gy = vec2(0.0, 1.0), r = vec2(dot(h, uLE.xyz), dot(h, uLF.xyz)), q = r;
    if (length(r / uLD) > 1.35) return X;
    float D = uRfK.x * uRfK.y * d / (d + uRfK.y) * (1.0 - exp(-abs(sX) / uRfK.w)), det = 1.0;
    const float e = 0.00005;
    for (int i = 0; i < 6; i++) {
        vec2 f = q + rfDecale(q, D, uPlan.xyz, uLU, uLP, uLE, uLF, uLX, uLD) - r;
        gx = (q + vec2(e, 0.0) + rfDecale(q + vec2(e, 0.0), D, uPlan.xyz, uLU, uLP, uLE, uLF, uLX, uLD) - r - f) / e;
        gy = (q + vec2(0.0, e) + rfDecale(q + vec2(0.0, e), D, uPlan.xyz, uLU, uLP, uLE, uLF, uLX, uLD) - r - f) / e;
        det = max(gx.x * gy.y - gx.y * gy.x, 0.2);
        vec2 pas = vec2(gy.y * f.x - gy.x * f.y, gx.x * f.y - gx.y * f.x) / det;
        q -= pas * min(1.0, 0.004 / max(length(pas), 0.000001));
    }
    return K + (uLC + uLE.xyz * q.x + uLF.xyz * q.y - K) / k;
}`;export const MONTURE_V=`
layout(location=0) in vec3 aP; layout(location=1) in float aM; layout(location=2) in vec2 aN; layout(location=3) in vec4 aS0; layout(location=4) in vec4 aS1; layout(location=5) in vec4 aS2; layout(location=6) in vec4 aS3; layout(location=7) in float aO; layout(location=8) in vec3 aG; layout(location=9) in float aPl;
uniform vec3 uLo, uEt; uniform mat4 uVP;
centroid out vec3 vP, vN, vX; centroid out vec4 vS0, vS1, vS2, vS3; centroid out vec2 vMO; centroid out vec3 vG; centroid out vec2 vPeau; flat out vec3 vE1, vE2; uniform float uGrain; uniform highp sampler2D uPlaques;
#ifdef DEVIE
${e}
#endif
vec3 octaedre(vec2 e) { vec3 n = vec3(e, 1.0 - abs(e.x) - abs(e.y)); float t = max(-n.z, 0.0); n.x += n.x >= 0.0 ? -t : t; n.y += n.y >= 0.0 ? -t : t; return normalize(n); }
void main() {
    vP = uLo + aP * uEt; vN = octaedre(aN); vS0 = aS0 * vec4(3.5449077, 2.2, 2.2, 2.2); vS1 = aS1 * 2.2; vS2 = aS2 * 2.2; vS3 = aS3 * 2.2; vMO = vec2(aM, aO); vG = exp2((aG - 128.0) * 0.01 * uGrain);
    ivec2 pl = ivec2(0, int(aPl)); vec4 pa = texelFetch(uPlaques, pl, 0), pb = texelFetch(uPlaques, pl + ivec2(1, 0), 0); vPeau = vec2(dot(pa.xyz, vP) + pa.w, dot(pb.xyz, vP) + pb.w); vE1 = pa.xyz / max(length(pa.xyz), 1e-6); vE2 = pb.xyz / max(length(pb.xyz), 1e-6);
    vec3 X = vX = vec3(vP.x, vP.z, -vP.y) * 0.001;
#ifdef DEVIE
    X = devier(X);
#endif
    gl_Position = uVP * vec4(X, 1.0);
}`,MONTURE_F=`
centroid in vec3 vP, vN, vX; centroid in vec4 vS0, vS1, vS2, vS3; centroid in vec2 vMO; centroid in vec3 vG; centroid in vec2 vPeau; flat in vec3 vE1, vE2; out vec4 sortie; uniform sampler2D uPeau, uRelief; uniform vec4 uPlanche;
uniform vec3 uCG, uCD, uGorgeT, uCam, uFond, uAxeX, uAxeY, uAxeZ; uniform samplerCube uStudio; uniform sampler2D uGrav;
uniform vec4 uOr, uSatin, uCreux, uInter, uSortie, uGA, uGB, uGL, uLaser, uGorgeG, uGorgeD, uGorge; uniform float uTrait; uniform vec3 uFini, uTeint;
#ifdef DEVIE
uniform vec4 uPlan; uniform vec3 uLCam;
#endif
float jour(vec3 d) {
    float x = d.x, y = d.y, z = d.z;
    return dot(vS0, vec4(.282095, .488603 * y, .488603 * z, .488603 * x)) + dot(vS1, vec4(1.092548 * x * y, 1.092548 * y * z, .315392 * (3. * z * z - 1.), 1.092548 * x * z))
         + dot(vS2, vec4(.546274 * (x * x - y * y), .590044 * y * (3. * x * x - y * y), 2.890611 * x * y * z, .457045 * y * (5. * z * z - 1.)))
         + dot(vS3, vec4(.373176 * z * (5. * z * z - 3.), .457045 * x * (5. * z * z - 1.), 1.445306 * z * (x * x - y * y), .590044 * x * (x * x - 3. * y * y)));
}
vec3 studio(vec3 d, float rug) { vec3 c = textureLod(uStudio, vec3(dot(d, uAxeX), dot(d, uAxeY), dot(d, uAxeZ)), rug * 6.0).rgb; return c * c * 4.0; }
vec2 brdf(float rug, float nv) { vec4 r = rug * vec4(-1., -.0275, -.572, .022) + vec4(1., .0425, 1.04, -.04); float a = min(r.x * r.x, exp2(-9.28 * nv)) * r.x + r.y; return vec2(-1.04, 1.04) * a + r.zw; }
void main() {
#ifdef DEVIE
    if ((dot(uPlan.xyz, vX) + uPlan.w) * (dot(uPlan.xyz, uLCam) + uPlan.w) > 0.0) discard;
#endif
    vec3 N = normalize(vN), V = normalize(uCam - vP), base = uOr.rgb; float rug = uOr.a, m = vMO.x, trait = 0.0, poli;
    vec2 empreinte = fwidth(vPeau), ou = vPeau / uPlanche.xy; float pres = 1.0 - smoothstep(4.0, 9.0, max(empreinte.x, empreinte.y));
    { vec2 q = ou * vec2(0.5, 1.0), c = vec2(texture(uRelief, q).r, texture(uRelief, q + vec2(0.5, 0.0)).r) * 2.0 - 1.003922; c *= (0.225 + 0.675 * c * c) * uPlanche.w * pres; N = normalize(N + vE1 * c.x + vE2 * c.y); }
    vec3 gx = dFdx(N), gy = dFdy(N); float ecart = dot(gx, gx) + dot(gy, gy);
    { bool g = vP.x < 0.0; vec4 a = g ? uGA : uGB; vec2 q = vP.yz - a.xy, uv = vec2(q.x * a.z, (g ? uGL.x : uGL.y) - q.y * a.w); vec3 t = texture(uGrav, uv).rgb;
      float ici = step(50.0, abs(vP.x)) * step(N.x * sign(vP.x), -0.6) * step(0.0, q.x) * step(vP.y, g ? uGL.z : uGL.w) * step(0.0, q.y) * step(m, 0.5); trait = t.r * ici;
      N = normalize(N + vec3(0.0, (t.gb * 2.0 - 1.004) * 25.0 * uLaser.w * ici));
      base *= mix(vec3(1.0), uLaser.rgb, trait); poli = rug; rug = mix(rug, uTrait, trait); }
    if (m > 0.5 && m < 1.5) { base = uSatin.rgb; rug = uSatin.a; } else if (m > 2.5) { base = uCreux.rgb; rug = uCreux.a; }
    ecart = min(0.5 * ecart, 0.18); rug = sqrt(sqrt(min(1.0, rug * rug * rug * rug + ecart)));
    float nv = dot(N, V); if (nv < 0.02) { N = normalize(N + V * (0.02 - nv)); nv = 0.02; }
    vec3 R = reflect(-V, N); float j = clamp(jour(R), 0.0, 1.0), o = vMO.y; j = min(j, smoothstep(0.0, 0.18, o));
    vec3 reflet = studio(R, rug);
    if (trait > 0.0 && uLaser.r < 1.0) reflet = mix(reflet, min(reflet, studio(R, sqrt(sqrt(min(1.0, poli * poli * poli * poli + ecart))))), trait);
    vec2 b = brdf(rug, nv); vec3 dedans = base * uInter.rgb * mix(uInter.a, 1.0, o), L = (base * b.x + b.y) * mix(dedans, reflet, j);
    { vec4 s = vP.x < 0.0 ? uGorgeG : uGorgeD; float d = length(vP - s.xyz) - s.w, u = max(fwidth(d), 1e-4), t = abs(d) - uGorge.x;
      float dedans = smoothstep(0.55, 0.8, dot(N, normalize((vP.x < 0.0 ? uCG : uCD) - vP))), trait = uGorge.w / max(uGorge.w, u) * (1.0 - smoothstep(0.0, max(uGorge.w, u), abs(t)));
      L *= mix(vec3(1.0), uGorgeT, dedans * uGorge.z * (1.0 - smoothstep(-uGorge.y, uGorge.y, t))) * (1.0 - 0.6 * dedans * trait); }
    if (m > 1.5 && m < 2.5) L = vec3(0.012) * o + studio(R, 0.6) * 0.03 * j;
    vec3 g = vG * exp2((texture(uPeau, ou).rgb - 0.501961) * 2.55 * uPlanche.z * pres);
    L *= mix(vec3(dot(g, vec3(1.0 / 3.0))), g, uFini.z) * uSortie.z; float lu = dot(L, vec3(.2126, .7152, .0722)); L = max(mix(vec3(lu), L, uSortie.w), 0.0);
    vec3 c = pow(L, vec3(1.0 / 2.2)); c = max((c - 0.5) * uSortie.x + 0.5, 0.0); float h = max(c.r, max(c.g, c.b)), k = 1.0 - uFini.x;
    vec3 rond = mix(c, 1.0 - uFini.x * exp((k - c) / uFini.x), step(k, c)), tenu = c * (h > k ? 1.0 - uFini.x * exp((k - h) / uFini.x) : h) / max(h, 1e-4); c = mix(rond, tenu, uTeint.z * (1.0 - smoothstep(1.35, 2.1, h)));
    float y = dot(c, vec3(.2126, .7152, .0722)); c = clamp(mix(vec3(y), c, mix(uTeint.x, uTeint.y, smoothstep(0.3, 0.9, y))), 0.0, 1.0);
    sortie = vec4(mix(uFond, c, uSortie.y), 1.0);
}`,STUDIO_F=`
in vec2 vQ; out vec4 sortie; uniform int uFace, uN; uniform float uTaille, uRug, uDos; uniform vec4 uAmb, uPC[16], uPU[16], uPV[16], uPL[16]; uniform sampler2D uCarte; uniform float uDeCarte;
float carte(vec3 d) {
    ivec2 n = textureSize(uCarte, 0); vec2 q = vec2(atan(d.y, d.x) / 6.2831853 * float(n.x), (asin(clamp(d.z, -1.0, 1.0)) / 3.14159265 + 0.5) * float(n.y) - 0.5), f = fract(q), g = 1.0 - f, k = f * f, h = g * g; ivec2 i = ivec2(floor(q)); float s = 0.0;
    vec4 x = vec4(h.x * g.x, 4.0 - 6.0 * k.x + 3.0 * k.x * f.x, 4.0 - 6.0 * h.x + 3.0 * h.x * g.x, k.x * f.x) / 6.0, y = vec4(h.y * g.y, 4.0 - 6.0 * k.y + 3.0 * k.y * f.y, 4.0 - 6.0 * h.y + 3.0 * h.y * g.y, k.y * f.y) / 6.0;
    for (int b = 0; b < 4; b++) for (int a = 0; a < 4; a++) { float v = texelFetch(uCarte, ivec2((i.x + a - 1 + n.x) % n.x, clamp(i.y + b - 1, 0, n.y - 1)), 0).r; s += x[a] * y[b] * v * v * 3.0; }
    return s;
}
vec3 lumiere(vec3 d) {
    float l = d.z < 0.0 ? mix(uAmb.y, uAmb.x, pow(-d.z, 0.7)) : mix(uAmb.z, uAmb.w, pow(d.z, 0.7)); l *= mix(uDos, 1.0, smoothstep(-0.6, 0.8, d.y)); if (uDeCarte > 0.0) l = carte(d) * uDeCarte;
    for (int i = 0; i < uN; i++) {
        float k = dot(d, uPC[i].xyz); if (k < 0.05) continue;
        vec2 p = abs(vec2(dot(d, uPU[i].xyz), dot(d, uPV[i].xyz))) / k, e = vec2(uPU[i].w, uPV[i].w), q = p / e; vec4 r = uPL[i];
        l = mix(l, r.x * mix(1.0, r.z, min(1.0, 0.5 * dot(q, q))), r.w * (1.0 - smoothstep(e.x - r.y, e.x + r.y, p.x)) * (1.0 - smoothstep(e.y - r.y, e.y + r.y, p.y)));
    }
    return vec3(l);
}
void main() {
    vec2 q = gl_FragCoord.xy / uTaille * 2.0 - 1.0; vec3 n = uFace == 0 ? vec3(1., -q.y, -q.x) : uFace == 1 ? vec3(-1., -q.y, q.x) : uFace == 2 ? vec3(q.x, 1., q.y) : uFace == 3 ? vec3(q.x, -1., -q.y) : uFace == 4 ? vec3(q.x, -q.y, 1.) : vec3(-q.x, -q.y, -1.); n = normalize(n);
    vec3 s = vec3(0.0); float p = 0.0;
    if (uRug < 0.01) { s = lumiere(n); p = 1.0; }
    else {
        vec3 t = normalize(cross(abs(n.z) < 0.9 ? vec3(0., 0., 1.) : vec3(1., 0., 0.), n)), b = cross(n, t); float a = uRug * uRug, a2 = a * a;
        for (int i = 0; i < 192; i++) { float u = (float(i) + 0.5) / 192.0, f = float(i) * 2.3999632, c = sqrt((1.0 - u) / (1.0 + (a2 - 1.0) * u)), r = sqrt(max(0.0, 1.0 - c * c)); vec3 h = t * (r * cos(f)) + b * (r * sin(f)) + n * c, l = 2.0 * dot(n, h) * h - n; float k = dot(n, l); if (k > 0.0) { s += lumiere(l) * k; p += k; } }
    }
    sortie = vec4(sqrt(clamp(s / max(p, 1e-4) / 4.0, 0.0, 1.0)), 1.0);
}`,REDUIRE_F=`
out vec4 sortie; uniform sampler2D uImage; uniform vec2 uPas; uniform float uEcart;
void main() { vec2 p = gl_FragCoord.xy * uPas, d = uEcart * uPas, e = vec2(d.x, -d.y); sortie = vec4((texture(uImage, p + d).rgb + texture(uImage, p - d).rgb + texture(uImage, p + e).rgb + texture(uImage, p - e).rgb) * 0.25, 1.0); }`,NET_F=`
out vec4 sortie; uniform sampler2D uImage; uniform vec2 uNet;
vec3 lire(ivec2 p) { vec3 c = pow(texelFetch(uImage, clamp(p, ivec2(0), textureSize(uImage, 0) - 1), 0).rgb, vec3(2.2)); return c / (1.0 + max(c.r, max(c.g, c.b))); }
void main() {
    ivec2 p = ivec2(gl_FragCoord.xy); vec3 a = lire(p + ivec2(0, -1)), b = lire(p + ivec2(-1, 0)), c = lire(p), d = lire(p + ivec2(1, 0)), e = lire(p + ivec2(0, 1));
    float bas = min(a.g, min(b.g, min(c.g, min(d.g, e.g)))), haut = max(a.g, max(b.g, max(c.g, max(d.g, e.g)))), w = -mix(0.125, 0.2, uNet.x) * uNet.y * sqrt(min(1.0 - haut, bas) / max(haut, 0.0001));
    vec3 r = max((w * (a + b + d + e) + c) / (4.0 * w + 1.0), 0.0); sortie = vec4(pow(r / max(1.0 - max(r.r, max(r.g, r.b)), 0.0001), vec3(1.0 / 2.2)), 1.0);
}`,VERRE_V=`
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec2 aI; uniform mat4 uVP; out vec3 vPos, vNor; out vec2 vInfo;
void main() { vPos = aP; vNor = aN; vInfo = aI; gl_Position = uVP * vec4(aP, 1.0); }`,VERRE_F=`
in vec3 vPos, vNor; in vec2 vInfo; out vec4 sortie; uniform vec3 uCam; uniform vec4 uLensTint, uLensTintB, uLensF, uLensEnv, uLensBack, uLensBg, uLensLamp; uniform vec2 uLensK; uniform float uC; uniform int uPasse;
float studio(vec3 d) {
    float ca = cos(uLensEnv.y), sa = sin(uLensEnv.y); vec3 r = vec3(ca * d.x + sa * d.z, d.y, -sa * d.x + ca * d.z);
    float el = asin(clamp(r.y, -1.0, 1.0)), az = atan(r.x, r.z), cote = mix(uLensBg.w, 1.0 + uLensEnv.w, pow(abs(sin(az)), 2.5));
    float base = mix(uLensEnv.x * cote, uLensEnv.z, smoothstep(uLensTintB.w - 0.07, uLensTintB.w + 0.07, el)); base = mix(base, uLensEnv.x, smoothstep(0.5, 1.3, el));
    float da = (abs(az) - uLensLamp.y) / 0.30, de = (el - uLensLamp.z) / 0.24; return base + uLensLamp.x * exp(-0.5 * (da * da + de * de));
}
void main() {
    vec3 V = normalize(uCam - vPos), N = normalize(vNor); float nv = dot(N, V); bool versCamera = nv > 0.0; if (!versCamera) N = -N;
    float c = clamp(abs(nv), 0.0, 1.0); bool deFace = vInfo.y * nv > 0.0;
    float F = clamp(uLensF.x + (uLensF.y - uLensF.x) * pow(1.0 - c, uLensF.z), 0.0, 1.0), occ = 1.0 - uLensBack.w * exp(-vInfo.x / max(uLensK.x, 0.01)), chemin = 1.0 / sqrt(1.0 - (1.0 - c * c) / 2.25);
    vec3 demi = pow(deFace ? uLensTint.rgb : uLensTintB.rgb, vec3(0.5 * uLensTint.w * chemin)), col;
    if (uPasse == 0) { col = demi; if (versCamera) col *= (1.0 - F) * occ; col = mix(vec3(1.0), col, uLensK.y); col -= (uC - 1.0) * 0.5 * (1.0 - col); }
    else {
        vec3 ref = vec3(studio(reflect(-V, N))) * F * uLensF.w * occ * occ; if (!deFace) ref *= uLensBack.rgb; ref *= uLensK.y; if (!versCamera) ref *= demi * demi * (1.0 - F);
        vec3 b = uLensBg.rgb * demi * demi * (1.0 - F) * occ; col = (pow(pow(b, vec3(2.2)) + ref, vec3(1.0 / 2.2)) - b) * uC;
    }
    sortie = vec4(col, 1.0);
}`,PLAT_V="out vec2 vQ; void main() { vQ = vec2(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0); gl_Position = vec4(vQ, 0.5, 1.0); }",TITRE=`
uniform sampler2D uTitre; uniform vec4 uT; uniform vec3 uTCol, uTBg;
vec4 titre(vec2 q) { vec2 uv = vec2(0.5 + 0.5 * q.x / uT.x, 0.5 - 0.5 * q.y / uT.y); float m = texture(uTitre, uv).r; vec2 d = step(abs(q), uT.xy); return vec4(mix(uTBg, uTCol, m * d.x * d.y * uT.z), 0.0); }`,PLAT_F="in vec2 vQ; out vec4 sortie; void main() { sortie = titre(vQ); }",TRAVERS_F=`
in vec3 vPos, vNor; in vec2 vInfo; out vec4 sortie; uniform vec3 uCam; uniform mat4 uTVP; uniform vec4 uTR, uTO, uTB, uGC, uGN, uGE, uGF, uDC, uDN, uDE, uDF;
void main() {
    vec3 d = normalize(vPos - uCam); float g = step(vPos.x, 0.0);
    vec4 C = mix(uDC, uGC, g), N = mix(uDN, uGN, g), E = mix(uDE, uGE, g), F = mix(uDF, uGF, g);
    vec3 L = uCam + d * (dot(C.xyz - uCam, N.xyz) / dot(d, N.xyz)) - C.xyz;
    vec2 r = vec2(dot(L, E.xyz), dot(L, F.xyz)), ax = vec2(mix(-0.906308, 0.906308, g), 0.422618); float rho = length(r / vec2(C.w, N.w)), ph = F.w;
    vec2 dl = -(E.w * r + uTO.x * dot(r, ax) * ax + uTO.y * dot(r, r) * r);
    dl -= uTO.z * smoothstep(0.55, 1.0, rho) * normalize(r + vec2(0.000001));
    dl += mix(uTR.zw, vec2(0.0), g);
    dl += uTO.w * vec2(sin(r.y * 150.0 + ph) + 0.6 * sin((r.x + r.y) * 105.0 + 1.7 * ph + 1.3), sin(r.x * 135.0 - 1.3 * ph) + 0.6 * sin((r.x - r.y) * 115.0 + 0.8 * ph + 2.1));
    vec3 d2 = normalize(d + (E.xyz * dl.x + F.xyz * dl.y) * uTR.y); vec4 p = uTVP * vec4(C.xyz + L + d2 * (dot(-uTB.xyz * uTR.x - L, uTB.xyz) / dot(d2, uTB.xyz)), 1.0), c = titre(p.xy / p.w);
    if (dot(vNor, d) > 0.0) discard; sortie = c;
}`,NUEE_V=`
layout(location=0) in vec4 aP; layout(location=1) in vec4 aQ; uniform mat4 uVP; uniform vec4 uIntro; uniform vec2 uPasse; uniform float uTemps, uFin, uGros; out float vA;
vec3 onde(vec3 p, float t) { float a = sin(dot(p, vec3(0.017, 0.006, 0.012)) + t * 1.25), b = sin(dot(p, vec3(-0.008, 0.014, 0.015)) + t * 1.05 + 1.7), c = sin(dot(p, vec3(0.011, -0.009, 0.018)) + t * 0.85 + 4.1); return vec3(b - c, a - b, c - a) * 0.5; }
float hasard(inout uint g) { g = g * 747796405u + 2891336453u; uint w = ((g >> ((g >> 28u) + 4u)) ^ g) * 277803737u; return float(((w >> 22u) ^ w) >> 8u) / 16777216.0; }
vec3 cap(vec3 x, vec3 n) { vec3 q = x * 0.02, f = vec3(sin(q.y * 1.7 + 1.3) + sin(q.z * 1.3), sin(q.z * 1.5 + 2.1) + sin(q.x * 1.1), sin(q.x * 1.6 + 0.7) + sin(q.y * 1.2)); return normalize(f * 0.8 + n * 0.7 + normalize(x + vec3(0.001)) * 1.1); }
void passer() {
    float s = aP.w, h = fract(s * 7.31 + 0.13), t = uPasse.x, x = 1.0 - clamp(t / 0.30, 0.0, 1.0), y = clamp((t - 0.30) / 0.70, 0.0, 1.0), k = smoothstep(0.12, 0.80, t), vol = (1.0 - x * x * x) * (1.0 - y * y * y * (y * (y * 6.0 - 15.0) + 10.0)), a = 1.4 * smoothstep(0.05, 0.80, t), ca = cos(a), sa = sin(a);
    vec3 n = normalize(vec3(sin(s * 91.7), cos(s * 57.3), sin(s * 33.1 + 1.0))), o = mix(cap(aP.xyz, n), cap(aQ.xyz, n), k) * 60.0 * (0.5 + h) * vol, p = mix(aP.xyz, aQ.xyz, k) + vec3(o.x * ca - o.y * sa, o.x * sa + o.y * ca, o.z);
    p += onde(p, uTemps + h * 0.35) * 4.0 * vol; gl_Position = uVP * vec4(vec3(p.x, p.z, -p.y) * 0.001, 1.0); gl_PointSize = max(uGros, 1.0); vA = mix(0.42, 0.62, vol);
}
void main() {
    if (uPasse.y > 0.5) { passer(); return; }
    uint g = floatBitsToUint(aP.w); float ax = hasard(g), ay = hasard(g), hh = hasard(g), tm = uTemps;
    float rr = pow(hasard(g), 1.0 / 3.0), th = 6.2831853 * hasard(g), cp = 2.0 * hasard(g) - 1.0, sp = sqrt(max(0.0, 1.0 - cp * cp));
    vec3 S = vec3(sp * cos(th) * 0.42 * rr, -0.06 + cp * 0.12 * rr, sp * sin(th) * 0.30 * rr), T = vec3(aP.x, aP.z, -aP.y) * 0.001 / uIntro.w, d = T - S;
    float s0 = ax * 0.45, s1 = 1.0 - hh * 0.12, e = clamp((uIntro.x - s0) / (s1 - s0), 0.0, 1.0); e = e * e;
    vec3 cote = normalize(cross(d + vec3(0.0001), vec3(0.0, 1.0, 0.0)) + vec3(0.0001)), w = mix(S, T, e) + cote * length(d) * 0.35 * sin(3.14159 * e) * (ay - 0.5);
    w += onde(w * 1000.0, tm + ay * 0.35) * mix(0.0075, 0.0012 * uIntro.z, e);
    w += vec3(sin(tm * (0.7 + 0.5 * ax) + 6.283 * hh), sin(tm * (0.6 + 0.6 * hh) + 6.283 * ay), sin(tm * (0.8 + 0.4 * ay) + 6.283 * ax)) * 0.0006 * mix(1.0, uIntro.z, e);
    gl_Position = uVP * vec4(w * uIntro.w, 1.0); gl_PointSize = max(uGros, 1.0); vA = mix(0.62, uFin, e) * smoothstep(ay, ay + 0.12, uIntro.y * 1.12);
}`,NUEE_F=`
in float vA; out vec4 sortie; uniform vec2 uOp; uniform vec3 uEncre;
void main() { float d = length(gl_PointCoord * 2.0 - 1.0); if (d > 1.0) discard; float a = min(uOp.x * vA, 1.0) * uOp.y * smoothstep(1.0, 0.8, d); sortie = vec4(uEncre * a, a); }`;
