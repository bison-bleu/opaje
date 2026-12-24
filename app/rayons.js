export const PIECE=[["lo",4],["ech",4],["de",4],["a",4],["xc",8],["zc",12],["fen",4],["motif",4],["lame",4],["eclat",4],["trame",16],["ga",4],["gl",4],["encre",4],["texte",4],["code",4],["creux",4],["boutO",4],["boutX",4],["boutZ",4],["boutT",4]],CADRE=[["vp",0],["vpAvant",0],["cam",4],["vers",12],["axe",12],["vue",4],["taille",4],["sortie",4],["fini",4],["fond",4],["absorption",4],["ame",4],["peau",4],["reste",4],["rainure",4],["lueur",4],["effort",4],["tamis",4],["vitre",32],["carte",4],["memo",4],["teint",4],["boite",4],["avant",4],["lo",4],["et",4],["or",4],["satin",4],["creuxM",4],["inter",4],["mga",4],["mgb",4],["mgl",4],["laser",4],["gorgeG",4],["gorgeD",4],["gorge",4],["gorgeT",4],["cg",4],["cd",4],["charnLo",8],["charnTaille",8],["vide",4],["videTaille",4],["mot",4],["motCol",4],["pli",4],["pliO",4],["lent",64],["planche",4],["grain",4],["brosse",4],["patine",4],["mat",4],["lentille",24],["seuils",4],["pieces",PIECE]];const b=e=>Array.isArray(e)?"array<Piece, 3>":e===0?"mat4x4f":e===4?"vec4f":`array<vec4f, ${e/4}>`,o=e=>e.map(([r,g])=>`${r}: ${b(g)}`).join(", "),t=`
struct Piece { ${o(PIECE)} }
struct Cadre { ${o(CADRE)} }
@group(0) @binding(0) var<uniform> C: Cadre;
const N1 = 1.49;
fn deplier(e: vec2f) -> vec3f { var n = vec3f(e, 1.0 - abs(e.x) - abs(e.y)); let t = max(-n.z, 0.0); n.x += select(t, -t, n.x >= 0.0); n.y += select(t, -t, n.y >= 0.0); return normalize(n); }
fn fresnel(c: f32, n: f32) -> f32 { var g = n * n - 1.0 + c * c; if (g <= 0.0) { return 1.0; } g = sqrt(g); let a = (g - c) / (g + c); let b = (c * (g + c) - 1.0) / (c * (g - c) + 1.0); return 0.5 * a * a * (1.0 + b * b); }
fn devant(N: vec3f, V: vec3f) -> vec3f { let nv = dot(N, V); if (nv < 0.02) { return normalize(N + V * (0.02 - nv)); } return N; }
fn coder(c: vec3f) -> vec3f { return sqrt(clamp(c * 0.25, vec3f(0.0), vec3f(1.0))); }
fn adoucir(a: f32, b: f32, x: f32) -> f32 { let t = clamp((x - a) / (b - a), 0.0, 1.0); return t * t * (3.0 - 2.0 * t); }

fn vive(n: vec3f, i: i32, y: f32, seuil: f32) -> vec3f { let a = -n.y; if (i == 0 || y > -50.0 || a < 0.04) { return n; } if (a > seuil) { return select(vec3f(-0.35, -0.9367, 0.0), vec3f(0.27, -0.9629, 0.0), i == 1); } return vec3f(0.0, -0.04, 0.0) + vec3f(n.x, 0.0, n.z) * 0.9992 / max(length(n.xz), 1e-3); }`,i=`
fn enScene(p: vec3f) -> vec3f { return vec3f(p.x, p.z, -p.y) * 0.001; }
fn plier(q: vec2f, e: i32, sphere: f32) -> vec2f {
  let ph = C.lent[e + 5].w; let X = C.lent[e + 6]; var l = -(C.lent[e + 4].w * q + C.pliO.x * dot(q, X.xy) * X.xy + sphere * dot(q, q) * q); l -= C.pliO.z * adoucir(0.55, 1.0, length(q / C.lent[e + 7].xy)) * normalize(q + vec2f(0.000001));
  return l + X.zw + C.pliO.w * vec2f(sin(q.y * 150.0 + ph) + 0.6 * sin((q.x + q.y) * 105.0 + 1.7 * ph + 1.3), sin(q.x * 135.0 - 1.3 * ph) + 0.6 * sin((q.x - q.y) * 115.0 + 0.8 * ph + 2.1));
}

fn marge(q: vec2f, e: i32) -> f32 { let U = C.lent[e + 2]; let P = C.lent[e + 3]; let h = C.lent[e + 4].xyz * q.x + C.lent[e + 5].xyz * q.y; let a = vec2f(dot(h, U.xyz) - P.z, dot(h, cross(C.lent[e].xyz, U.xyz)) - P.w); let s = pow(pow(abs(a.x) / U.w, P.y) + pow(abs(a.y) / P.x, P.y), 1.0 / P.y); return length(a) * (1.0 / max(s, 0.00001) - 1.0); }
fn decaler(q: vec2f, D: f32, e: i32) -> vec2f { return D * adoucir(0.0, C.pli.z, marge(q, e)) * plier(q, e, C.pliO.y); }
fn forcer(s: f32, d: f32) -> f32 { return C.pli.x * C.pli.y * d / (d + C.pli.y) * (1.0 - exp(-s / C.pli.w)); }

fn devier(X: vec3f, v: u32) -> vec3f {
  let e = i32(v) * 8; let K = enScene(C.cam.xyz); let P = C.lent[e]; let sK = dot(P.xyz, K) + P.w; let sX = dot(P.xyz, X) + P.w; if (sK * sX >= 0.0) { return X; }
  let k = sK / (sK - sX); let c = C.lent[e + 1].xyz; let E = C.lent[e + 4].xyz; let F = C.lent[e + 5].xyz; let h = mix(K, X, k) - c; let r = vec2f(dot(h, E), dot(h, F)); if (length(r / C.lent[e + 7].xy) > 1.35) { return X; } var q = r; let D = forcer(abs(sX), length(c - K)); let i = 0.00005;
  for (var n = 0; n < 6; n++) { let f = q + decaler(q, D, e) - r; let x = (q + vec2f(i, 0.0) + decaler(q + vec2f(i, 0.0), D, e) - r - f) / i; let y = (q + vec2f(0.0, i) + decaler(q + vec2f(0.0, i), D, e) - r - f) / i; let pas = vec2f(y.y * f.x - y.x * f.y, x.x * f.y - x.y * f.x) / max(x.x * y.y - x.y * y.x, 0.2); q -= pas * min(1.0, 0.004 / max(length(pas), 0.000001)); }
  return K + (c + E * q.x + F * q.y - K) / k;
}

fn vers(o: vec2f) -> vec3f { return C.vers[0].xyz + o.x * C.vers[1].xyz + o.y * C.vers[2].xyz; }
fn surVerre(d: vec3f, e: i32) -> vec2f { let K = enScene(C.cam.xyz); let P = C.lent[e]; let h = K - d * (dot(P.xyz, K) + P.w) / dot(P.xyz, d) - C.lent[e + 1].xyz; return vec2f(dot(h, C.lent[e + 4].xyz), dot(h, C.lent[e + 5].xyz)); }
fn auTravers(o: vec2f, p: vec3f, v: u32) -> bool { let e = i32(v) * 8; let P = C.lent[e]; if ((dot(P.xyz, enScene(p)) + P.w) * (dot(P.xyz, enScene(C.cam.xyz)) + P.w) > 0.0) { return false; } return marge(surVerre(enScene(vers(o)), e), e) > -0.0015; }

fn enPoint(o: vec2f, z: u32) -> vec3f {
  let d = vers(o); let loin = abs(bitcast<f32>(z)); if ((z >> 31u) == 0u) { return C.cam.xyz + d * loin; }
  let e = i32(z & 1u) * 8; let K = enScene(C.cam.xyz); let P = C.lent[e]; let c = C.lent[e + 1].xyz; let q = surVerre(enScene(d), e); let A = enScene(C.vers[0].xyz) * 1000.0; var X = K + enScene(d) * loin;
  for (var n = 0; n < 3; n++) { let r = q + decaler(q, forcer(abs(dot(P.xyz, X) + P.w), length(c - K)), e); let v = c + C.lent[e + 4].xyz * r.x + C.lent[e + 5].xyz * r.y - K; X = K + v * (loin * 0.001 / dot(v, A)); }
  return vec3f(X.x, -X.z, X.y) * 1000.0;
}
fn image(q: vec2f) -> vec2f { return q / C.taille.xy * vec2f(2.0, -2.0) + vec2f(-1.0, 1.0); }`,f=e=>t+i+`
struct S { @builtin(position) q: vec4f, @location(0) @interpolate(perspective, centroid) p: vec3f, @location(1) @interpolate(perspective, centroid) n: vec3f${e?", @location(2) @interpolate(flat) e: u32":""} }
override MOI: u32 = 0u;
@vertex fn sommet(@location(0) a: vec4f, @location(2) n: vec2f${e?", @builtin(instance_index) e: u32":""}) -> S { var s: S; s.p = C.lo.xyz + a.xyz * C.et.xyz; s.n = deplier(n); ${e?"s.e = e; s.q = C.vp * vec4f(devier(enScene(s.p), e), 1.0);":"s.q = C.vp * vec4f(vec3f(s.p.x, s.p.z, -s.p.y) * 0.001, 1.0);"} return s; }
@fragment fn point(s: S) -> @location(0) vec2u {${e?`
  if (!auTravers(image(s.q.xy), s.p, s.e)) { discard; }`:""}
  var n = normalize(s.n); n /= abs(n.x) + abs(n.y) + abs(n.z); let e = select((1.0 - abs(n.yx)) * select(vec2f(-1.0), vec2f(1.0), n.xy >= vec2f(0.0)), n.xy, n.z >= 0.0); let u = vec2u(e * 16383.0 + 16383.5);
  return vec2u(${e?"(bitcast<u32>(-dot(s.p - C.cam.xyz, C.vers[0].xyz)) & 0xfffffffeu) | s.e":"bitcast<u32>(dot(s.p - C.cam.xyz, C.vers[0].xyz))"}, u.x | (u.y << 15u) | ((MOI + 1u) << 30u));
}`;export const RELEVE=f(!1),RELEVE_DEVIE=f(!0),MASQUE=t+`
@vertex fn sommet(@location(0) p: vec3f) -> @builtin(position) vec4f { return C.vp * vec4f(p, 1.0); }
@fragment fn point() {}`,TRIER=t+`
@group(0) @binding(1) var releve: texture_2d<u32>; @group(0) @binding(2) var<storage, read_write> liste: array<u32>; @group(0) @binding(3) var<storage, read_write> compte: array<atomic<u32>, 8>;
var<workgroup> nb: atomic<u32>; var<workgroup> base: u32;

const RANGS = array<u32, 16>(0u, 8u, 2u, 10u, 12u, 4u, 14u, 6u, 3u, 11u, 1u, 9u, 15u, 7u, 13u, 5u);
fn tour(q: vec2u) -> bool { let k = u32(C.boite.z); if (k > 15u) { return true; } var R = RANGS; return (R[(q.x & 3u) + 4u * (q.y & 3u)] + 16u - u32(C.boite.w)) % 16u < k; }
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) ici: vec3u, @builtin(local_invocation_index) moi: u32) {
  let l = vec2u(C.taille.xy); let g = ici.xy + vec2u(C.boite.xy); let ok = all(g.xy < l) && tour(g.xy) && (textureLoad(releve, g.xy, 0).y >> 30u) != 0u; var rang = 0u; if (ok) { rang = atomicAdd(&nb, 1u); }
  workgroupBarrier(); if (moi == 0u) { let n = atomicLoad(&nb); if (n > 0u) { base = atomicAdd(&compte[0], n); } } let b = workgroupUniformLoad(&base);
  if (ok) { liste[b + rang] = g.x | (g.y << 16u); }
}`,ORDRES=`
@group(0) @binding(0) var<storage, read_write> compte: array<u32, 8>; @group(0) @binding(1) var<storage, read_write> ordres: array<u32, 8>; override QUI: u32 = 0u; override PAR: u32 = 64u; override PLAFOND: u32 = 4000000u;
@compute @workgroup_size(1) fn main() { compte[QUI] = min(compte[QUI], PLAFOND); let n = (compte[QUI] + PAR - 1u) / PAR; ordres[QUI * 4u] = n; ordres[QUI * 4u + 1u] = 1u; ordres[QUI * 4u + 2u] = 1u; }`;const n=t+i+`
@group(1) @binding(0) var lin: sampler; @group(1) @binding(1) var volP: texture_3d<f32>; @group(1) @binding(2) var volN: texture_3d<f32>; @group(1) @binding(3) var volC: texture_3d<f32>; @group(1) @binding(4) var volV: texture_3d<f32>;
@group(1) @binding(5) var cubeS: texture_cube<f32>; @group(1) @binding(6) var cubeD: texture_cube<f32>; @group(1) @binding(7) var fin8: sampler; @group(1) @binding(8) var grav: texture_2d<f32>; @group(1) @binding(9) var mot: texture_2d<f32>;
fn tourner(d: vec3f) -> vec3f { return vec3f(dot(d, C.axe[0].xyz), dot(d, C.axe[1].xyz), dot(d, C.axe[2].xyz)); }

fn studio(d: vec3f, rug: f32) -> vec3f { let c = textureSampleLevel(cubeS, lin, tourner(d), rug * 6.0).rgb; return c * c * 4.0; }
fn dedansDe(d: vec3f, rug: f32) -> vec3f { let c = textureSampleLevel(cubeD, lin, tourner(d), rug * 6.0).rgb; return c * c * 4.0; }

fn axeDe(i: i32, y: f32) -> vec2f { let u = (y - 6.0) / 60.0; let v = u * u; let w = v * v; let P = vec4f(1.0, u, v, v * u); return vec2f(dot(C.pieces[i].xc[0], P) + w * dot(C.pieces[i].xc[1], P), dot(C.pieces[i].zc[0], P) + w * (dot(C.pieces[i].zc[1], P) + w * dot(C.pieces[i].zc[2], P))); }
fn lieu(i: i32, p: vec3f) -> vec3f { var q = p; if (i > 0) { let a = axeDe(i, p.y); q = vec3f(p.x - a.x, p.y, p.z - a.y); } return (q - C.pieces[i].lo.xyz) * C.pieces[i].ech.xyz; }
fn dansAtlas(i: i32, q: vec3f) -> vec3f { let r = clamp(q, vec3f(0.0), vec3f(1.0)); return C.pieces[i].de.xyz + select(r, r.yxz, i > 0) * C.pieces[i].a.xyz; }
fn champ(i: i32, p: vec3f) -> vec2f { return textureSampleLevel(volP, lin, dansAtlas(i, lieu(i, p)), 0.0).rg; }
fn normale(i: i32, p: vec3f) -> vec3f { return vive(normalize(textureSampleLevel(volN, lin, dansAtlas(i, lieu(i, p)), 0.0).xyz + vec3f(1e-9)), i, p.y, VIF); }
fn penteMetal(i: i32, p: vec3f) -> vec3f { let e = 0.13; let a = vec3f(e, -e, -e); let b = vec3f(-e, -e, e); let c = vec3f(-e, e, -e); let f = vec3f(e, e, e); return normalize(a * champ(i, p + a).y + b * champ(i, p + b).y + c * champ(i, p + c).y + f * champ(i, p + f).y + vec3f(1e-9)); }
fn reste(w: vec3f) -> f32 { return max(w.r, max(w.g, w.b)); }
struct Suite { t: f32, metal: bool }

fn suivre(i: i32, o: vec3f, d: vec3f, fin: f32, pas: i32) -> Suite {
  var t = 0.05; var a = 0.0; var b = 9.0; var t0 = 0.0; var dedans = false; var libre = false; var retours = 0;
  { let c = champ(i, o + d * ELAN); if (-c.x > ELAN * 0.3 && c.y > ELAN * 0.6) { a = -c.x; b = c.y; t0 = ELAN; dedans = true; libre = true; t = ELAN + max(min(a, b) * 0.97, 0.07); } }
  for (var k = 0; k < pas; k++) {
    let c = champ(i, o + d * t); let s = -c.x; if (s > 0.03) { dedans = true; }
    if (c.y > 0.04) { libre = true; } if (libre && c.y < 0.03 && c.y < b && c.y < s + 0.02) { if (b > 8.0) { return Suite(t, true); } return Suite(t + c.y * (t - t0) / max(b - c.y, 1e-3), true); }
    if (s < 0.03 && s < a && dedans) { let x = t0 + (t - t0) * a / max(a - s, 1e-3); if (s > -0.05 || retours > 2) { return Suite(max(x, 0.0), false); } retours++; t = x; continue; }
    if (!dedans && t > 0.8) { return Suite(0.2, false); }
    let r = (a - s) / (t - t0); var e = min(abs(s), c.y) * 0.97; if (dedans && r > 0.0) { e = max(e, min(s * min(1.0 / r, VISEE), c.y * 0.97)); }
    a = s; b = c.y; t0 = t; t += max(e, select(0.07, 0.035, dedans)); if (t > fin) { break; }
  }
  return Suite(-t, false);
}

fn fer(p: vec3f) -> f32 {
  let e = select(1, 0, p.x < 0.0); let L = C.charnLo[e]; let T = C.charnTaille[e]; let q = (p - L.xyz) / T.w; let b = max(max(-q, q - T.xyz + 1.0), vec3f(0.0)); let r = clamp(q, vec3f(0.0), T.xyz - 1.0); let D = vec3f(textureDimensions(volC));
  return textureSampleLevel(volC, lin, (r + vec3f(0.5, 0.5, 0.5 + L.w)) / D, 0.0).r + length(b) * T.w;
}
fn penteFer(p: vec3f, e: f32) -> vec3f { let a = vec3f(e, -e, -e); let b = vec3f(-e, -e, e); let c = vec3f(-e, e, -e); let f = vec3f(e, e, e); return normalize(a * fer(p + a) + b * fer(p + b) + c * fer(p + c) + f * fer(p + f) + vec3f(1e-9)); }
fn vide(p: vec3f) -> f32 { return textureSampleLevel(volV, lin, (p - C.vide.xyz + 0.5) / C.videTaille.xyz, 0.0).r * 25.5; }


struct Croise { t: f32, quoi: i32, frole: f32, ou: f32 }
fn horsBoite(i: i32, p: vec3f) -> f32 { let q = lieu(i, p); return length(max(max(-q, q - 1.0), vec3f(0.0)) / C.pieces[i].ech.xyz); }
fn croiser(o: vec3f, d: vec3f, depuis: i32, flou: f32) -> Croise {
  let lo = C.vide.xyz; let hi = lo + C.videTaille.xyz - 1.0; let inv = 1.0 / select(d, vec3f(1e-6), abs(d) < vec3f(1e-6)); let s = max((lo - o) * inv, (hi - o) * inv); let bout = min(s.x, min(s.y, s.z));
  var t = 0.03; var t0 = 0.0; var a = 9.0; var parti = false; var frole = 9.0; var ou = 0.0; var g = 99.0; var gt = 0.0;
  if (PRESSE) { let v = vide(o + d * 2.0); if (v > 0.9) { parti = true; t0 = 2.0; t = 1.55 + v; } }
  for (var k = 0; k < select(44, 26, PRESSE); k++) {
    if (t > bout) { break; } let p = o + d * t; let v = vide(p) - 0.45; if (v > max(0.9, 1.2 * flou * t)) { t0 = t; a = 9.0; g = 99.0; t += v; parti = true; continue; }
    var m = 9.0; var q = 0; var autre = 99.0; let br = select(2, 1, p.x < 0.0);
    if (p.y < -49.6) { var e = champ(0, p).x + horsBoite(0, p); if (depuis == 0 && !parti) { if (e > 0.05) { parti = true; } e = max(e, 0.04); } if (depuis != 0) { autre = e; } if (e < m) { m = e; q = 1; } }
    if (p.y > -54.2) { var e = champ(br, p).x + 0.75 * horsBoite(br, p); if (depuis == br && !parti) { if (e > 0.05) { parti = true; } e = max(e, 0.04); } if (depuis != br) { autre = min(autre, e); } if (e < m) { m = e; q = br + 1; } }
    if (p.y < -35.0) { let e = fer(p); if (e < m) { m = e; q = 4; } }
    if (m < 0.012) { return Croise(max(select(t, t0 + (t - t0) * a / max(a - m, 1e-4), a < 8.0), 0.0), q, 0.0, t); }
    if (autre < 90.0) { var x = t; var e = autre; if (g < 90.0) { x = clamp((g * g - e * e + t * t - gt * gt) / (2.0 * (t - gt)), gt, t); e = sqrt(max(e * e - (t - x) * (t - x), 0.0)); } e /= max(x, 3.0); if (e < frole) { frole = e; ou = x; } } g = autre; gt = t;
    a = m; t0 = t; t += select(max(m * 0.94, 0.03), max(m * 1.4, 0.2), PRESSE);
  }
  return Croise(1e4, 0, frole, ou);
}

fn tamis(p: vec3f, d: vec3f, fin: f32, flou: f32) -> vec3f {
  if (C.tamis.x > 0.999) { return vec3f(1.0); } var r = vec3f(1.0);
  for (var e = 0; e < 8; e += 4) {
    let R = C.vitre[e].w; let o = p - C.vitre[e].xyz; let b = dot(o, d); let h = b * b - dot(o, o) + R * R; if (h <= 0.0) { continue; } let g = sqrt(h);
    for (var f = 0; f < 2; f++) {
      let t = select(g - b, -g - b, f == 0); if (t < 0.0 || t > fin) { continue; } var q = p + d * t; let c = dot(d, q - C.vitre[e].xyz) / R; let U = C.vitre[e + 1]; let W = C.vitre[e + 2]; let x = C.vitre[e + 3].w; q -= C.vitre[e + 3].xyz; if (abs(dot(q, cross(U.xyz, W.xyz))) > 15.0) { continue; }
      let s = abs(vec2f(dot(q, U.xyz) / U.w, dot(q, W.xyz) / W.w)); let l = 0.015 + min(flou * t / W.w, 0.6); let w = max(1.0 - abs(c), 0.0); let f = w * w * w * w * w; let rase = 2.0 * f / (1.0 + f); r *= mix(mix(pow(C.tamis.xyz, vec3f(1.0 / sqrt(1.0 - (1.0 - c * c) / 2.25))), vec3f(1.0), rase), vec3f(1.0), adoucir(1.0 - l, 1.0 + l, pow(pow(s.x, x) + pow(s.y, x), 1.0 / x)));
    }
  }
  return r;
}

fn plan(p: vec3f, d: vec3f) -> f32 { return clamp((C.motCol.w - dot(p, C.vue.xyz)) / max(dot(d, C.vue.xyz), 0.05), 12.0, 2000.0); }
fn page(p: vec3f, d: vec3f, flou: f32) -> vec3f {
  if (C.mot.w <= 0.0) { return C.carte.rgb; } let q = C.vp * vec4f(enScene(p + d * plan(p, d)), 1.0); let u = q.xy / q.w / C.mot.xy; let T = vec2f(textureDimensions(mot)); let l = max(flou * T.x * 0.0005 / (C.mot.x * length(C.vers[1].xyz) * q.w), 1.0);
  let b = clamp((1.0 - abs(u)) * T * 0.5 / l + 0.5, vec2f(0.0), vec2f(1.0)); let m = textureSampleLevel(mot, lin, u * vec2f(0.5, -0.5) + 0.5, log2(l)).r * b.x * b.y * C.mot.w; return pow(mix(C.fond.rgb, C.motCol.rgb, m), vec3f(2.2));
}

fn ciel(p: vec3f, d: vec3f, i: i32, flou: f32) -> vec3f { let F = C.pieces[i].fen; return dedansDe(d, F.w) * F.z * mix(vec3f(1.0), page(p, d, flou), adoucir(F.x, F.y, dot(d, C.vue.xyz))); }

fn voile(p: vec3f, d: vec3f) -> f32 { return clamp((vide(p + d * 4.0) - 0.2) / 2.2, 0.0, 1.0) * clamp((vide(p + d * 14.0) - 0.4) / 5.0, 0.15, 1.0); }

fn guilloche(i: i32, p: vec3f, n: vec3f, v: vec2f, pixel: f32) -> f32 {
  if (i == 0 || abs(n.x) < 0.75) { return 0.0; } let k = select(2, 0, n.x * select(1.0, -1.0, i == 1) > 0.0); let M = C.pieces[i].motif; let A = C.pieces[i].lame; let dz = p.z - M.x - M.y * (p.y + 18.25); let h = mix(A.x, 0.44, adoucir(A.y, A.z, p.y));
  let ici = select(1.0 - adoucir(A.z - 1.5, A.z, p.y), adoucir(0.44, 0.52, abs(dz)), k == 0) * (1.0 - adoucir(h - 0.10, h, abs(dz))); if (ici <= 0.0) { return 0.0; } var m = 0.0; let L = select(0.075, 0.042, k == 0);
  for (var f = 0; f < 2; f++) { let q = C.pieces[i].trame[k + f]; let z = select(q.y, -q.y, f == 0); let u = (p.y + p.z * z) / q.x - q.z; let e = (fract(u) - 0.5) * q.x * 0.7071; let l = L + pixel * 0.5; let a = 0.7071 * (v.x + z * v.y); m = max(m, min(q.w + select(1.0, 2.7, k == 0) * a * a, 1.0) * exp(-e * e / (l * l)) * L / l); }
  return m * ici;
}

fn briller(p: vec3f, d: vec3f, i: i32) -> vec3f {
  if (i > 0) { return ciel(p, d, i, TROUBLE) * mix(vec3f(1.0), C.or.rgb, 0.5) * PLAQUE; }
  let n = devant(penteFer(p, 0.32), -d); let rug = min(sqrt(C.or.w * C.or.w + FERS * FERS), 1.0); let R = reflect(d, n); let nv = max(dot(n, -d), 0.02); let r = rug * vec4f(-1.0, -0.0275, -0.572, 0.022) + vec4f(1.0, 0.0425, 1.04, -0.04); let a = min(r.x * r.x, exp2(-9.28 * nv)) * r.x + r.y; let b = vec2f(-1.04, 1.04) * a + r.zw;
  let j = clamp(fer(p + R * 0.35) / 0.25, 0.0, 1.0) * clamp(vide(p + R * 3.0) / 2.0, 0.0, 1.0); return (C.or.rgb * b.x + b.y) * mix(C.or.rgb * C.inter.rgb * 0.8, studio(R, rug), j) * C.sortie.z;
}



var<private> entreeN: vec3f; var<private> ecartP: array<vec3f, 2>; var<private> ecartN: array<vec3f, 2>;
fn ecraser(i: i32, p0: vec3f, bp: vec3f, bd: vec3f, loin: f32) -> f32 {
  let nb = normale(i, bp); var m = 0.0;
  for (var k = 0; k < 2; k++) {
    let p = p0 + ecartP[k]; let d = refract(-normalize(C.cam.xyz - p), normalize(entreeN + ecartN[k]), 1.0 / N1); let q = p + d * dot(bp - p, nb) / max(dot(d, nb), 0.1);
    let n = normale(i, q); let c = dot(d, n); let r = 1.0 - N1 * N1 * (1.0 - c * c); if (r <= 0.0) { return 9.0; } m = max(m, length(q + normalize(N1 * d + (sqrt(r) - N1 * c) * n) * loin - bp - bd * loin));
  }
  return m;
}
var<private> detours: f32; var<private> lisiere: f32; var<private> grave: f32; var<private> seul: f32 = 1.0;
fn chemin(i0: i32, p0: vec3f, d0: vec3f, w0: vec3f, V: vec3f, pixel: f32) -> vec3f {
  var T = vec3f(0.0); var i = i0; var p = p0; var d = d0; var w = w0; let SEUIL = 0.006; let pieces = i32(C.effort.z);
  for (var g = 0; g < pieces; g++) {
    var M = vec3f(0.0); var bw = vec3f(0.0); var bp = p; var bd = d; var bt = 0.0; var bl = 0.0; var tours = 0.0; let fond = select(min(i32(C.effort.x), 4), i32(C.effort.x), g == 0);
    for (var s = 0; s < fond; s++) {
      let r = suivre(i, p, d, log(max(reste(w), SEUIL) / SEUIL) / C.absorption.w + 0.05, i32(C.effort.y)); let q0 = w * exp(-C.absorption.rgb * abs(r.t)); M += w - q0; w = q0; if (reste(w) < SEUIL * 1.01) { T += w * 0.3; w = vec3f(0.0); break; }
      p += d * abs(r.t); var sort = vec3f(0.0); var q = d;
      if (r.metal) {
        if (i == 0 && abs(p.x) < 48.5) { T += w * C.rainure.rgb * mix(vec3f(1.0), C.rainure.rgb * 0.36, adoucir(0.05, 0.85, -champ(0, p).x)); w = vec3f(0.0); break; }
        var n = penteMetal(i, p); let m = guilloche(i, p, n, V.yz, pixel * seul); if (g == 0 && tours < 0.5 && abs(n.x) >= 0.75) { grave = 1.0; } let A = C.pieces[i].lame; let O = C.pieces[i].motif; if (g == 0 && tours < 0.5 && p.y < 45.0 && abs(n.x) < 0.93 && abs(p.z - O.x - O.y * (p.y + 18.25)) > mix(A.x, 0.44, adoucir(A.y, A.z, p.y)) - 0.25) { lisiere = 1.0; } let E = C.pieces[i].eclat; let f = adoucir(A.y, A.z, p.y); let b = E.w * adoucir(mix(0.72, 0.90, f), mix(0.94, 0.985, f), n.z) * step(p.z - O.x - O.y * (p.y + 18.25), A.x + 0.3) * select(1.0, 0.0, g == 0 && s == 0 && abs(r.t) < 0.6);
        T += w * (C.ame.rgb * select(vec3f(1.0, 0.78, 0.62), vec3f(1.0), n.x * select(1.0, -1.0, i == 1) > 0.0) * O.z * m * (1.0 - b) + E.rgb * b); w *= (1.0 - m) * (1.0 - b); if (dot(d, n) > -0.05) { n = normalize(n - d * (dot(d, n) + 0.05)); } d = reflect(d, n); w *= C.ame.rgb; p += n * 0.03; continue;
      }
      if (r.t < 0.0) { sort = w; w = vec3f(0.0); }
      else {
        let n = normale(i, p); let c = dot(d, n); let k = 1.0 - N1 * N1 * (1.0 - c * c);
        if (c <= 0.02 || (s == fond - 1 && k <= 0.0)) { sort = w; w = vec3f(0.0); } else if (k > 0.0) { let f = fresnel(c, 1.0 / N1); q = normalize(N1 * d + (sqrt(k) - N1 * c) * n); sort = w * (1.0 - f); w *= f; }
        d = reflect(d, n); p -= n * 0.02; tours += 1.0;
      }
      let l = reste(sort); if (l > 0.0) { if (l > bl) { if (bl > 0.0) { T += bw * ciel(bp, bd, i, TROUBLE) * voile(bp, bd); } bw = sort; bp = p; bd = q; bt = tours; bl = l; if (g == 0) { detours = tours; } } else { T += sort * ciel(p, q, i, TROUBLE) * voile(p, q); } }
      if (reste(w) < COUPE) { if (reste(w) > 0.012) { T += w * ciel(p, d, i, TROUBLE) * voile(p, d); w = vec3f(0.0); } break; }
    }
    T += (M + w) * C.reste.rgb; if (bl <= 0.0) { if (g == 0) { detours = 3.0; } return T; }


    let bond = g == 0 && bt > 1.5; let flou = select(FLOU, FLOU * REBOND, bond); let h = croiser(bp, bd, i, flou); bw *= tamis(bp, bd, h.t, flou);
    if (h.quoi == 0) { var net = TROUBLE; if (C.mot.w > 0.0 && g == 0 && bt < 1.5) { net = max(ecraser(i, p0, bp, bd, plan(bp, bd)), NETTETE); }
      let x = min(h.frole / flou, 1.0); let c = (0.5 - x * (0.75 - 0.25 * x * x)) * select(adoucir(0.5 * LOIN, LOIN, h.ou), 1.0, bond); return T + bw * ciel(bp, bd, i, net) * mix(vec3f(1.0), exp(-C.absorption.rgb * 4.0), c); } p = bp + bd * h.t; var serre = 0.85; if (g == 0 && bt < 1.5) { let m = ecraser(i, p0, bp, bd, h.t); serre = adoucir(SERRE, 2.5 * SERRE, m / pixel) * adoucir(0.1, 0.3, m); }
    if (h.quoi == 4) { let plein = mix(adoucir(0.0, BORD, -fer(p + bd * 0.4)), 0.3, serre); return T + bw * mix(ciel(bp, bd, i, TROUBLE), briller(p, bd, i), plein); }
    let j = h.quoi - 1; if (g == pieces - 1 || bl < 0.02) { return T + bw * ciel(bp, bd, j, TROUBLE) * exp(-C.absorption.rgb * 3.0); }

    let n0 = normale(j, p); let ecart = select(adoucir(0.5 * LOIN, LOIN, h.t), 1.0, bond); var franc = adoucir(0.02, FONDU, dot(n0, -bd)) * adoucir(0.35, 0.95, -champ(j, p - n0 * ARETE).x / ARETE);
    if (ecart > 0.0 && j != i) { let l = flou * max(h.t, 3.0); var e = 0.0; for (var k = 1; k < 6; k++) { e = max(e, -champ(j, p + bd * f32(k * k) * 0.3).x); } let x = min(e / l, 1.0); franc = mix(franc, 0.5 + x * (0.75 - 0.25 * x * x), ecart); } T += bw * (1.0 - franc) * ciel(bp, bd, i, TROUBLE); bw *= franc;
    let n = devant(n0, -bd); let F = mix(fresnel(dot(n, -bd), N1), 0.05, ecart); let R = reflect(bd, n); T += bw * (0.0388 + (F - 0.0388) * C.peau.w) * studio(R, C.peau.x) * C.peau.y * C.lueur.rgb * voile(p, R); w = bw * (1.0 - F); d = refract(bd, n, 1.0 / N1); p -= n * 0.01;

    let loin = max(ecart, serre);
    if (loin > 0.0) { let c = champ(j, p + d * 2.0); let ame = mix(0.7 * (1.0 - adoucir(-0.2, 1.4, c.y)), 0.2, serre); T += w * loin * ciel(bp, bd, i, TROUBLE) * exp(-C.absorption.rgb * 4.0) * mix(vec3f(1.0), C.ame.rgb, ame); w *= 1.0 - loin; if (loin > 0.999) { return T; } }
    i = j;
  }
  return T;
}

@group(0) @binding(1) var releve: texture_2d<u32>;
fn normaleDe(u: u32) -> vec3f { return deplier(vec2f(f32(u & 32767u), f32((u >> 15u) & 32767u)) / 16383.0 - 1.0); }
fn situer(q: vec2i, z: u32) -> vec3f { return enPoint(image(vec2f(q) + 0.5), z); }
struct Voisin { dp: vec3f, dn: vec3f }
fn voisin(q: vec2i, e: vec2i, moi: u32, P: vec3f, N: vec3f) -> Voisin {
  let a = textureLoad(releve, q + e, 0).xy; let b = textureLoad(releve, max(q - e, vec2i(0)), 0).xy; var r = Voisin(vec3f(0.0), vec3f(0.0)); var m = 1e9;
  if (((a.y ^ moi) >> 30u) == 0u) { r.dp = situer(q + e, a.x) - P; r.dn = normaleDe(a.y) - N; m = dot(r.dp, r.dp); }
  if (((b.y ^ moi) >> 30u) == 0u) { let d = P - situer(q - e, b.x); if (dot(d, d) < m) { r.dp = d; r.dn = N - normaleDe(b.y); } } return r;
}
fn paroi(s: f32) -> f32 { return (1.0 - adoucir(-0.015, 0.03, s)) * adoucir(-0.10, -0.045, s); }

fn rayon(q: vec2i, rang: f32) -> vec3f {
  let g = textureLoad(releve, q, 0).xy; let i = i32(g.y >> 30u) - 1; var P = situer(q, g.x); var N = normaleDe(g.y); var X = voisin(q, vec2i(1, 0), g.y, P, N); var Y = voisin(q, vec2i(0, 1), g.y, P, N); let pixel = length(abs(X.dp) + abs(Y.dp)) * 0.7;
  if (rang > 0.0) { let o = fract(vec2f(0.7548777, 0.5698403) * rang + 0.5) - 0.5; P += X.dp * o.x + Y.dp * o.y; N = normalize(N + X.dn * o.x + Y.dn * o.y); }
  { let n = vive(N, i, P.y, 0.97); X.dn = vive(normalize(N + X.dn), i, P.y, 0.97) - n; Y.dn = vive(normalize(N + Y.dn), i, P.y, 0.97) - n; N = n; if (i > 0 && P.y < -50.0) { P.y += GLISSE * max(champ(i, P - N * RETRAIT).x + RETRAIT, 0.0) * adoucir(50.0, 51.0, -P.y); } }
  let V = normalize(C.cam.xyz - P); var creux = 0.0;
  if (i > 0) {
    let A = C.pieces[i].ga; let B = C.pieces[i].gl; let K = C.pieces[i].texte; let Z = C.pieces[i].boutT; let nom = B.w > 0.5; var a = P; if (nom) { let r = refract(-V, N, 1.0 / N1); a += r * (K.x / max(-dot(r, N), 0.4)); }
    var u = a.yz - A.xy; var uv = vec2f(u.x * A.z, B.x - u.y * A.w); var fin = vec2f(B.z - A.x, B.y); var ex = vec3f(0.0, 1.0, 0.0); var ez = vec3f(0.0, 0.0, 1.0); var ici = N.x * select(1.0, -1.0, i == 1) <= -0.6;
    if (Z.z > 0.0 && a.y > B.z) { let o = a - C.pieces[i].boutO.xyz; ex = C.pieces[i].boutX.xyz; ez = C.pieces[i].boutZ.xyz; u = vec2f(dot(o, ex), dot(o, ez)); uv = Z.xy + vec2f(u.x, -u.y) * A.zw; ici = N.x <= -0.6; fin = Z.zw; }
    ici = ici && all(u >= vec2f(0.0)) && all(u <= fin) && !(a.y > C.pieces[i].code.x && a.y < C.pieces[i].code.y);
    if (ici) {
      let t = textureSampleGrad(grav, fin8, uv, vec2f(X.dp.y, -X.dp.z) * A.zw, vec2f(Y.dp.y, -Y.dp.z) * A.zw).rgb; let s = (0.5 - t.r) * K.y; let b = clamp(0.5 - s / max(pixel, 1e-4), 0.0, 1.0);
      if (nom) { if (s < -3.0 * pixel) { return vec3f(0.0); } } else { creux = b; N = normalize(N - ((t.g * 2.0 - 1.004) * ex + (t.b * 2.0 - 1.004) * ez) * K.w * (1.0 - adoucir(0.03, 0.1, pixel)) * paroi(s)); }
    }
  }
  N = devant(N, V); let f = fresnel(dot(N, V), N1); var H = N;
  if (creux > 0.01) { let a = 2.4 * rang; let r = sqrt(fract(rang * 0.618034 + 0.31)) * 1.35; H = normalize(N + C.pieces[i].texte.z * creux * r * vec3f(0.0, cos(a), sin(a))); let hv = dot(H, V); if (hv < 0.05) { H = normalize(H + V * (0.05 - hv)); } }
  entreeN = N; ecartP = array<vec3f, 2>(X.dp, Y.dp); ecartN = array<vec3f, 2>(X.dn, Y.dn); return chemin(i, P, refract(-V, H, 1.0 / N1), vec3f(1.0 - f), V, max(pixel, 1e-3));
}

fn premier(q: vec2i) -> f32 { return select(f32(PAR) * (C.vue.w + f32((2 * q.x + 3 * q.y) & 31)), 0.0, C.vue.w < 0.0); }
@group(0) @binding(2) var<storage, read> liste: array<u32>; @group(0) @binding(3) var<storage, read> compte: array<u32, 8>;`,v=`override PRESSE: bool = false; override PAR: i32 = 5; override ELAN: f32 = 0.35; override VISEE: f32 = 2.5; override COUPE: f32 = 0.05; override FERS: f32 = 0.75; override FONDU: f32 = 0.45; override ARETE: f32 = 1.6; override BORD: f32 = 0.3; override LOIN: f32 = 14.0; override PLAQUE: f32 = 0.8; override SERRE: f32 = 2.0; override LISSE: f32 = 0.35; override FLOU: f32 = 0.05; override REBOND: f32 = 5.0; override VIF: f32 = 0.8; override RETRAIT: f32 = 1.0; override GLISSE: f32 = 0.65; override TROUBLE: f32 = 6.0; override NETTETE: f32 = 1.2;
`;export const SUIVRE=v+n+`
@group(0) @binding(4) var sortie: texture_storage_2d<rgba16float, write>;
@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) g: vec3u) {
  if (g.x >= compte[0]) { return; } let u = liste[g.x]; let q = vec2i(i32(u & 32767u), i32(u >> 16u)); let i = f32(textureLoad(releve, q, 0).y >> 30u);
  if (PRESSE && (u & 32768u) != 0u) { seul = 4.0; }
  let c = coder(rayon(q, premier(q))); textureStore(sortie, q, vec4f(c, i + min(detours, 3.0) * 0.25 + lisiere * 0.125 + grave * 0.0625));
}`,REPERER=t+`
@group(0) @binding(1) var trajets: texture_2d<f32>; @group(0) @binding(2) var<storage, read> liste: array<u32>; @group(0) @binding(3) var<storage, read_write> compte: array<atomic<u32>, 8>; @group(0) @binding(4) var<storage, read_write> suite: array<u32>;
@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) g: vec3u) {
  if (g.x >= atomicLoad(&compte[0])) { return; } let u = liste[g.x]; let q = vec2i(i32(u & 65535u), i32(u >> 16u)); let o = textureLoad(trajets, q, 0); let fin = vec2i(C.taille.xy) - 1; var saut = 0.0;
  for (var k = 0; k < 4; k++) { let e = select(vec2i(k - 2, 1), vec2i(1, 0), k == 0); let a = textureLoad(trajets, clamp(q + e, vec2i(0), fin), 0); let b = textureLoad(trajets, clamp(q - e, vec2i(0), fin), 0); let A = floor(a.a) == floor(o.a); let B = floor(b.a) == floor(o.a); if (A || B) { let d = abs(select(vec3f(0.0), a.rgb - o.rgb, A) + select(vec3f(0.0), b.rgb - o.rgb, B)); saut = max(saut, max(d.r, max(d.g, d.b))); } }
  if (saut > C.effort.w) { let n = atomicAdd(&compte[1], 1u); if (n < arrayLength(&suite)) { suite[n] = u; } }
}`,REPRENDRE=v+n+`
@group(0) @binding(4) var sortie: texture_storage_2d<rgba16float, write>; @group(0) @binding(5) var trajets: texture_2d<f32>;
@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) g: vec3u) {
  if (g.x >= compte[1]) { return; } let u = liste[g.x]; let q = vec2i(i32(u & 65535u), i32(u >> 16u)); var s = textureLoad(trajets, q, 0); let r = premier(q); let i = s.a;
  for (var k = 1; k < PAR; k++) { s += vec4f(coder(rayon(q, r + f32(k))), 0.0); } textureStore(sortie, q, vec4f(s.rgb / f32(PAR), i));
}`;const u=`
fn large() -> i32 { return (i32(C.taille.x) + 3) / 4; }`;export const CHOISIR=t+i+u+`
@group(0) @binding(1) var releve: texture_2d<u32>; @group(0) @binding(2) var<storage, read_write> liste: array<u32>; @group(0) @binding(3) var<storage, read_write> compte: array<atomic<u32>, 24>; @group(0) @binding(4) var<storage, read_write> masque: array<u32>; @group(0) @binding(5) var avant: texture_2d<f32>;

var<workgroup> Y: array<f32, 1296>; var<workgroup> proche: array<atomic<u32>, 3>; var<workgroup> recul: array<vec4i, 3>; var<workgroup> nb: atomic<u32>; var<workgroup> vus: atomic<u32>; var<workgroup> histo: array<atomic<u32>, 16>; var<workgroup> base: u32;
fn ecart(k: i32, e: i32, o: f32) -> f32 { let a = Y[k + e]; let b = Y[k - e]; return abs(select(a, o, a < 0.0) + select(b, o, b < 0.0) - 2.0 * o); }

fn paire(k: i32, e: i32, o: f32) -> f32 { let a = Y[k + e]; let b = Y[k - e]; return select(abs(a + b - 2.0 * o), 999.0, min(a, b) < 0.0); }
fn relief(k: i32) -> vec2f { let o = Y[k]; if (o < 0.0) { return vec2f(-1.0); } return 0.5 * vec2f(max(max(max(ecart(k, 1, o), ecart(k, 2, o)), max(ecart(k, 36, o), ecart(k, 72, o))), max(max(ecart(k, 35, o), ecart(k, 70, o)), max(ecart(k, 37, o), ecart(k, 74, o)))), min(paire(k, 1, o), paire(k, 36, o))); }

fn dAvant(q: vec2i, z: u32) -> vec2f { let s = enScene(enPoint(image(vec2f(q) + 0.5), z)); let a = C.vpAvant * vec4f(s, 1.0); var u = (a.xy / a.w * vec2f(0.5, -0.5) + 0.5) * C.taille.xy; if ((z >> 31u) != 0u) { let b = C.vp * vec4f(s, 1.0); u += vec2f(q) + 0.5 - (b.xy / b.w * vec2f(0.5, -0.5) + 0.5) * C.taille.xy; } return u * C.avant.xy / C.taille.xy - 0.5; }
@compute @workgroup_size(8, 8) fn main(@builtin(workgroup_id) W: vec3u, @builtin(local_invocation_id) M: vec3u, @builtin(local_invocation_index) moi: u32) {
  let tuile = vec2i(W.xy) * 32 + vec2i(C.boite.xy); let ici = vec2i(M.xy) * 4; let coin = tuile + ici; let l = vec2i(C.taille.xy); var pieces = 0u; var n = 0u; var pres = vec3u(99u); var rep = vec3u(0u);
  for (var k = 0; k < 16; k++) { let e = vec2i(k & 3, k >> 2u); if (any(coin + e >= l)) { continue; } let i = textureLoad(releve, coin + e, 0).y >> 30u; if (i == 0u) { continue; } pieces |= i << (2u * u32(k)); n++; let d = u32((e.x - 1) * (e.x - 1) + (e.y - 1) * (e.y - 1)); if (d < pres[i - 1u]) { pres[i - 1u] = d; rep[i - 1u] = u32(k); } }
  if (n > 0u) { atomicAdd(&vus, n); for (var i = 0u; i < 3u; i++) { if (pres[i] < 99u) { let p = vec2u(ici) + vec2u(rep[i] & 3u, rep[i] >> 2u); let d = vec2i(p) - 16; atomicMax(&proche[i], ((1023u - u32(d.x * d.x + d.y * d.y)) << 10u) | (p.y << 5u) | p.x); } } }

  workgroupBarrier(); if (moi == 0u) { for (var i = 0; i < 3; i++) { let a = atomicLoad(&proche[i]); if (a == 0u) { continue; } let q = tuile + vec2i(i32(a & 31u), i32((a >> 5u) & 31u)); recul[i] = vec4i(vec2i(round(dAvant(q, textureLoad(releve, q, 0).x))) - q, 1, 0); } }
  var bits = 0u; var seuls = 0u; var mot = 0u; let A = vec2i(C.avant.xy);
  for (var i = 0; i < 3; i++) {
    let r = workgroupUniformLoad(&recul[i]); if (r.z == 0) { continue; }
    if (C.seuils.z > 0.5) { let o = tuile + r.xy - 2; for (var k = i32(moi); k < 1296; k += 64) { let q = o + vec2i(k % 36, k / 36); var y = -1.0; if (all(q >= vec2i(0)) && all(q < A)) { let t = textureLoad(avant, q, 0); if (i32(t.a) == i + 1) { y = dot(t.rgb, vec3f(144.0, 283.0, 53.0)); } } Y[k] = y; } workgroupBarrier(); }
    if (pres[i] < 99u) {
      mot |= (rep[i] << (16u + 4u * u32(i))) | (1u << (28u + u32(i))); bits |= 1u << rep[i];
      for (var k = 0; k < 16; k++) { if (((pieces >> (2u * u32(k))) & 3u) != u32(i + 1)) { continue; } let e = vec2i(k & 3, k >> 2u); var c = vec2f(-1.0); if (C.seuils.z > 0.5) { c = relief((ici.y + e.y + 2) * 36 + ici.x + e.x + 2); } if (c.x < 0.0) { c = C.seuils.xx; }
        if ((k & 5) == 0) { let h = vec2u(clamp(log2(max(c, vec2f(0.01))) + 1.0, vec2f(0.0), vec2f(7.0))); atomicAdd(&histo[h.x], 4u); atomicAdd(&histo[8u + h.y], 4u); } if (c.x >= C.seuils.x) { if (((e.x + e.y) & 1) == 0 || c.y >= C.seuils.y) { bits |= 1u << u32(k); } } else if (u32(k) == rep[i]) { seuls |= 1u << u32(k); } }
    }
  }
  if (all(coin < l)) { masque[(coin.y >> 2u) * large() + (coin.x >> 2u)] = mot | bits; } var rang = 0u; if (bits != 0u) { rang = atomicAdd(&nb, countOneBits(bits)); }
  workgroupBarrier(); if (moi == 0u) { let s = atomicLoad(&nb); if (s > 0u) { base = atomicAdd(&compte[0], s); atomicAdd(&compte[2], atomicLoad(&vus)); for (var k = 0; k < 16; k++) { atomicAdd(&compte[8 + k], atomicLoad(&histo[k])); } } } rang += workgroupUniformLoad(&base);
  while (bits != 0u) { let k = firstTrailingBit(bits); bits &= bits - 1u; liste[rang] = (u32(coin.x) + (k & 3u)) | (((seuls >> k) & 1u) << 15u) | ((u32(coin.y) + (k >> 2u)) << 16u); rang++; }
}`;const s=t+i+u+`
var<private> qui: u32;
fn carre(b: vec2i) -> u32 { if (any(b < vec2i(0)) || any(b * 4 >= vec2i(C.taille.xy))) { return 0u; } return masque[b.y * large() + b.x]; }
fn estSuivi(m: u32, q: vec2i) -> bool { return ((m >> u32((q.x & 3) + 4 * (q.y & 3))) & 1u) == 1u; }
fn prendre(q: vec2i) -> vec4f { let t = textureLoad(trajets, q, 0); return select(vec4f(0.0), t, u32(t.a) == qui); }

fn place(m: u32, b: vec2i) -> vec2i { let k = i32((m >> (12u + 4u * qui)) & 15u); return b * 4 + vec2i(k & 3, k >> 2u); }
fn ya(m: u32) -> bool { return ((m >> (27u + qui)) & 1u) == 1u; }`;export const TAMISER=s+`
override LISSE: f32 = 0.35;
@group(0) @binding(1) var releve: texture_2d<u32>; @group(0) @binding(2) var<storage, read> liste: array<u32>; @group(0) @binding(3) var<storage, read> compte: array<u32, 24>; @group(0) @binding(4) var sortie: texture_storage_2d<rgba16float, write>; @group(0) @binding(5) var trajets: texture_2d<f32>; @group(0) @binding(6) var<storage, read> masque: array<u32>;
const PRES = array<vec2i, 12>(vec2i(-1, 0), vec2i(1, 0), vec2i(0, -1), vec2i(0, 1), vec2i(-1, -1), vec2i(1, -1), vec2i(-1, 1), vec2i(1, 1), vec2i(-2, 0), vec2i(2, 0), vec2i(0, -2), vec2i(0, 2));

fn lire(q: vec2i) -> vec4f { if (any(q < vec2i(0))) { return vec4f(0.0); } let b = q >> vec2u(2u); let m = carre(b); if (estSuivi(m, q)) { let t = prendre(q); if (t.a > 0.0) { return t; } } if (ya(m)) { return prendre(place(m, b)); } return vec4f(0.0); }
@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) ici: vec3u) {
  if (ici.x >= compte[0]) { return; } let ou = liste[ici.x]; let q = vec2i(i32(ou & 32767u), i32(ou >> 16u)); let fin = vec2i(C.taille.xy) - 1; let o = textureLoad(trajets, q, 0); qui = u32(o.a); var c = o.rgb; let tours = floor(fract(o.a) * 4.0); let lisiere = fract(o.a * 4.0) > 0.4;

  { var bas = vec3f(9.0); var haut = vec3f(-9.0); var n = 0; for (var k = 0; k < 12; k++) { let v = q + PRES[k]; if (any(v < vec2i(0)) || !estSuivi(carre(v >> vec2u(2u)), v)) { continue; } let t = prendre(v); if (t.a > 0.0) { bas = min(bas, t.rgb); haut = max(haut, t.rgb); n++; } } if (n > 3) { c = clamp(c, bas, haut); } }
  if (lisiere || tours > 0.5) { let p = enPoint(image(vec2f(q) + 0.5), textureLoad(releve, q, 0).x);
    if (lisiere) { let w = p + vec3f(0.0, 1.0, C.pieces[qui - 1u].motif.y) * 0.9; let b = C.vp * vec4f(vec3f(w.x, w.z, -w.y) * 0.001, 1.0); let v = ((b.xy / b.w * vec2f(0.5, -0.5) + 0.5) * C.taille.xy - 0.5 - vec2f(q)) / 7.0; var s = vec4f(c, 1.0);
      for (var k = -7; k <= 7; k++) { let t = lire(min(q + vec2i(round(v * f32(k))), fin)); if (k != 0 && t.a > 0.0 && fract(t.a * 4.0) > 0.4) { s += vec4f(t.rgb, 1.0) * (1.0 - abs(f32(k)) / 8.0); } } c = s.rgb / s.a; }
    if (tours > 0.5) { let rayon = clamp(LISSE * C.taille.y / (length(p - C.cam.xyz) * 2.0 * length(C.vers[2].xyz)), 0.0, 9.0); var perdu = tours > 1.5;
      if (rayon > 0.7) { for (var k = 0; k < 4 && !perdu; k++) { let t = lire(min(q + vec2i(round(vec2f(f32(k % 2) - 0.5, f32(k / 2) - 0.5) * 1.3 * rayon)), fin)); perdu = t.a > 0.0 && fract(t.a) > 0.45; }
        if (perdu) { var s = vec4f(c, 1.0); var n = select(0.0, 1.0, tours > 1.5); for (var k = 1; k < 14; k++) { let a = 2.39996 * f32(k); let t = lire(min(q + vec2i(round(vec2f(cos(a), sin(a)) * rayon * sqrt(f32(k) / 13.0))), fin)); if (t.a > 0.0 && fract(t.a) > 0.2) { s += vec4f(t.rgb, 1.0); n += select(0.0, 1.0, fract(t.a) > 0.45); } } c = mix(c, s.rgb / s.a, adoucir(0.4, 0.9, n / s.a)); } } } }
  textureStore(sortie, q, vec4f(c, o.a));
}`,COMPLETER=s+`
@group(0) @binding(1) var releve: texture_2d<u32>; @group(0) @binding(2) var<storage, read> masque: array<u32>; @group(0) @binding(4) var sortie: texture_storage_2d<rgba16float, write>; @group(0) @binding(6) var trajets: texture_2d<f32>; @group(0) @binding(7) var avant: texture_2d<f32>;

var<workgroup> M: array<u32, 100>; var<workgroup> R: array<vec4f, 100>; var<private> origine: vec2i;
fn ou(q: vec2i) -> i32 { let b = (q >> vec2u(2u)) - origine; return b.y * 10 + b.x; }
fn pris(q: vec2i) -> vec4f { if (!estSuivi(M[ou(q)], q)) { return vec4f(0.0); } return prendre(q); }
fn unis(a: vec4f, b: vec4f) -> f32 { let d = 480.0 * dot(abs(a.rgb - b.rgb), vec3f(0.3, 0.59, 0.11)) + 2.0; return select(0.0, 1.0 / (d * d), a.a > 0.0 && b.a > 0.0); }
fn deduire(q: vec2i) -> vec4f {
  let a = pris(q - vec2i(1, 0)); let b = pris(q + vec2i(1, 0)); let c = pris(q - vec2i(0, 1)); let d = pris(q + vec2i(0, 1)); let h = unis(a, b); let v = unis(c, d);
  if (h + v > 0.0) { return vec4f((h * (a.rgb + b.rgb) + v * (c.rgb + d.rgb)) / (2.0 * (h + v)), select(c.a, a.a, h > v)); }
  var s = vec4f(a.rgb, 1.0) * step(0.5, a.a) + vec4f(b.rgb, 1.0) * step(0.5, b.a) + vec4f(c.rgb, 1.0) * step(0.5, c.a) + vec4f(d.rgb, 1.0) * step(0.5, d.a); var marque = max(max(a.a, b.a), max(c.a, d.a)); let u = (q - 1) >> vec2u(2u);
  for (var k = 0; k < 4; k++) { let e = u + vec2i(k & 1, k >> 1u); let i = (e.y - origine.y) * 10 + e.x - origine.x; let m = M[i]; if (!ya(m)) { continue; } let o = place(m, e); let l = max(1.0 - abs(vec2f(o - q)) * 0.25, vec2f(0.0)); var t = R[i]; if (u32(t.a) != qui) { t = prendre(o); } if (t.a > 0.0) { s += vec4f(t.rgb, 1.0) * (0.8 * l.x * l.y + 1e-3); marque = max(marque, t.a); } }
  if (s.a <= 0.0) { return vec4f(0.0); } return vec4f(s.rgb / s.a, marque);
}

fn memoriser(q: vec2i, z: u32, c: vec3f) -> vec4f {
  let L = C.memo; let moi = f32(qui); let fin = vec2i(C.taille.xy) - 1; let seul = vec4f(c, moi + 0.0078125); let p = enPoint(image(vec2f(q) + 0.5), z); let a = C.vpAvant * vec4f(enScene(p), 1.0); var u = (a.xy / a.w * vec2f(0.5, -0.5) + 0.5) * C.taille.xy - 0.5; if ((z >> 31u) != 0u) { let b = C.vp * vec4f(enScene(p), 1.0); u += vec2f(q) - ((b.xy / b.w * vec2f(0.5, -0.5) + 0.5) * C.taille.xy - 0.5); }
  if (any(C.avant.xy != C.taille.xy)) { u = (u + 0.5) * C.avant.xy / C.taille.xy - 0.5; } let finA = vec2i(C.avant.xy) - 1; let i = vec2i(floor(u)); let f = u - vec2f(i); if (any(i < vec2i(0)) || any(i >= finA)) { return seul; }
  let X = array<f32, 4>(f.x * (-0.5 + f.x * (1.0 - 0.5 * f.x)), 1.0 + f.x * f.x * (-2.5 + 1.5 * f.x), f.x * (0.5 + f.x * (2.0 - 1.5 * f.x)), f.x * f.x * (-0.5 + 0.5 * f.x)); let Y = array<f32, 4>(f.y * (-0.5 + f.y * (1.0 - 0.5 * f.y)), 1.0 + f.y * f.y * (-2.5 + 1.5 * f.y), f.y * (0.5 + f.y * (2.0 - 1.5 * f.y)), f.y * f.y * (-0.5 + 0.5 * f.y)); var doux = vec4f(0.0); var net = vec3f(0.0); var plein = true; var age = 63.0;
  for (var k = 0; k < 16; k++) { let e = vec2i(k & 3, k >> 2u); let t = textureLoad(avant, clamp(i + e - 1, vec2i(0), finA), 0); if (floor(t.a) != moi) { plein = false; continue; } net += t.rgb * X[e.x] * Y[e.y]; if ((e.x == 1 || e.x == 2) && (e.y == 1 || e.y == 2)) { let w = abs(f32(2 - e.x) - f.x) * abs(f32(2 - e.y) - f.y); if (w > 0.02) { doux += vec4f(t.rgb, 1.0) * w; age = min(age, floor(fract(t.a) * 128.0)); } } }
  if (doux.a < 0.02) { return seul; } var h = select(doux.rgb / doux.a, net, plein); var m = c; var v = c * c; var n = 1.0;
  for (var k = 0; k < 9; k++) { if (k == 4) { continue; } let t = pris(min(q + vec2i(k % 3, k / 3) - 1, fin)); if (t.a > 0.0) { m += t.rgb; v += t.rgb * t.rgb; n += 1.0; } }
  m /= n; v = sqrt(max(v / n - m * m, vec3f(0.0))) * L.y + L.z; h = mix(clamp(h, m - v, m + v), c, max(1.0 / (age + 1.0), L.x));
  let pas = exp2(floor(log2(max(h, vec3f(0.001)))) - 10.0); h = (floor(h / pas + fract(52.9829189 * fract(dot(vec2f(q) + 5.588238 * L.w, vec2f(0.06711056, 0.00583715))))) + 0.25) * pas;
  return vec4f(h, moi + min(age + 1.0, select(63.0, floor(1.0 / L.x), L.x > 0.0)) * 0.0078125);
}
@compute @workgroup_size(8, 8) fn main(@builtin(workgroup_id) W: vec3u, @builtin(local_invocation_id) J: vec3u, @builtin(local_invocation_index) moi: u32) {
  let coin = vec2i(W.xy) * 32 + vec2i(C.boite.zw) + vec2i(J.xy) * 4; let l = vec2i(C.taille.xy); origine = (vec2i(W.xy) * 32 + vec2i(C.boite.zw)) / 4 - 1;
  for (var k = i32(moi); k < 100; k += 64) { let b = origine + vec2i(k % 10, k / 10); let m = carre(b); M[k] = m; if (((m >> 28u) & 7u) != 0u) { qui = firstTrailingBit(m >> 28u) + 1u; R[k] = prendre(place(m, b)); } } workgroupBarrier();
  let m = M[(i32(J.y) + 1) * 10 + i32(J.x) + 1]; let vide = ((m >> 28u) & 7u) == 0u;
  for (var k = 0; k < 16; k++) {
    let q = coin + vec2i(k & 3, k >> 2u); if (any(q >= l)) { continue; } var o = vec4f(0.0);
    if (!vide) { let g = textureLoad(releve, q, 0).xy; qui = g.y >> 30u; if (qui != 0u) { if (((m >> u32(k)) & 1u) == 1u) { o = textureLoad(trajets, q, 0); } else { o = deduire(q); } if (o.a > 0.0) { if (C.memo.x < 1.0) { o = memoriser(q, g.x, o.rgb); } else { o.a = f32(qui) + 0.0078125; } } } }
    textureStore(sortie, q, o);
  }
}`,MEMOIRE=t+i+`
override FILE: f32 = 3.0; override LISSE: f32 = 0.35;
@group(0) @binding(1) var releve: texture_2d<u32>; @group(0) @binding(2) var<storage, read> liste: array<u32>; @group(0) @binding(3) var<storage, read> compte: array<u32, 8>; @group(0) @binding(4) var sortie: texture_storage_2d<rgba16float, write>; @group(0) @binding(5) var trajets: texture_2d<f32>; @group(0) @binding(6) var reprises: texture_2d<f32>; @group(0) @binding(7) var avant: texture_2d<f32>;
fn lire(q: vec2i) -> vec4f { let r = textureLoad(reprises, q, 0); return select(textureLoad(trajets, q, 0), r, r.a > 0.0); }

fn propre(q: vec2i, fin: vec2i) -> vec4f { let o = lire(q); if (C.memo.x <= 0.0) { return o; } var bas = vec3f(9.0); var haut = vec3f(-9.0); var n = 0; for (var k = 0; k < 9; k++) { if (k == 4) { continue; } let t = lire(clamp(q + vec2i(k % 3, k / 3) - 1, vec2i(0), fin)); if (floor(t.a) == floor(o.a)) { bas = min(bas, t.rgb); haut = max(haut, t.rgb); n++; } } return select(o, vec4f(clamp(o.rgb, bas, haut), o.a), n > 1); }
fn suite(q: vec2i) {
  let fin = vec2i(C.taille.xy) - 1; var o = propre(q, fin); let qui = floor(o.a); let tours = floor(fract(o.a) * 4.0); let lisiere = fract(o.a * 4.0) > 0.4; let grave = fract(o.a * 8.0) > 0.25; var age = 63.0; let L = C.memo;
  let z = textureLoad(releve, q, 0).x; let p = enPoint(image(vec2f(q) + 0.5), z); let a = C.vpAvant * vec4f(enScene(p), 1.0); var u = (a.xy / a.w * vec2f(0.5, -0.5) + 0.5) * C.taille.xy - 0.5;
  if ((z >> 31u) != 0u) { let b = C.vp * vec4f(enScene(p), 1.0); u += vec2f(q) - ((b.xy / b.w * vec2f(0.5, -0.5) + 0.5) * C.taille.xy - 0.5); }

  if (!grave) { let v = vec2f(q) - u; let l = length(v); let d = v / max(l, 1e-4) * min(l * 0.25, FILE) * 0.5; var s = vec4f(o.rgb, 1.0); for (var k = -2; k <= 2; k++) { let e = vec2i(round(d * f32(k))); if (k != 0) { let t = propre(clamp(q + e, vec2i(0), fin), fin); if (floor(t.a) == qui) { s += vec4f(t.rgb, 1.0); } } } o = vec4f(s.rgb / s.a, qui); }

  if (lisiere) { let w = p + vec3f(0.0, 1.0, C.pieces[i32(qui) - 1].motif.y) * 0.9; let b = C.vp * vec4f(vec3f(w.x, w.z, -w.y) * 0.001, 1.0); let v = ((b.xy / b.w * vec2f(0.5, -0.5) + 0.5) * C.taille.xy - 0.5 - vec2f(q)) / 7.0; var s = vec4f(o.rgb, 1.0);
    for (var k = -7; k <= 7; k++) { let t = lire(clamp(q + vec2i(round(v * f32(k))), vec2i(0), fin)); if (k != 0 && floor(t.a) == qui && fract(t.a * 4.0) > 0.4) { s += vec4f(t.rgb, 1.0) * (1.0 - abs(f32(k)) / 8.0); } } o = vec4f(s.rgb / s.a, qui); }

  if (tours > 0.5) { let rayon = clamp(LISSE * C.taille.y / (length(p - C.cam.xyz) * 2.0 * length(C.vers[2].xyz)), 0.0, 9.0); var perdu = tours > 1.5;
    if (rayon > 0.7) { for (var k = 0; k < 4 && !perdu; k++) { let t = lire(clamp(q + vec2i(round(vec2f(f32(k % 2) - 0.5, f32(k / 2) - 0.5) * 1.3 * rayon)), vec2i(0), fin)); perdu = floor(t.a) == qui && fract(t.a) > 0.45; }
      if (perdu) { var s = vec4f(o.rgb, 1.0); var n = select(0.0, 1.0, tours > 1.5); for (var k = 1; k < 14; k++) { let a = 2.39996 * f32(k); let t = lire(clamp(q + vec2i(round(vec2f(cos(a), sin(a)) * rayon * sqrt(f32(k) / 13.0))), vec2i(0), fin)); if (floor(t.a) == qui && fract(t.a) > 0.2) { s += vec4f(t.rgb, 1.0); n += select(0.0, 1.0, fract(t.a) > 0.45); } } o = vec4f(mix(o.rgb, s.rgb / s.a, adoucir(0.4, 0.9, n / s.a)), qui); } } }
  if (L.x >= 1.0) { textureStore(sortie, q, vec4f(o.rgb, qui + 0.0078125)); return; }

  if (any(C.avant.xy != C.taille.xy)) { u = (u + 0.5) * C.avant.xy / C.taille.xy - 0.5; } let finA = vec2i(C.avant.xy) - 1;
  let i = vec2i(floor(u)); let f = u - vec2f(i); if (any(i < vec2i(0)) || any(i >= finA)) { textureStore(sortie, q, vec4f(o.rgb, qui + 0.0078125)); return; }

  let X = array<f32, 4>(f.x * (-0.5 + f.x * (1.0 - 0.5 * f.x)), 1.0 + f.x * f.x * (-2.5 + 1.5 * f.x), f.x * (0.5 + f.x * (2.0 - 1.5 * f.x)), f.x * f.x * (-0.5 + 0.5 * f.x)); let Y = array<f32, 4>(f.y * (-0.5 + f.y * (1.0 - 0.5 * f.y)), 1.0 + f.y * f.y * (-2.5 + 1.5 * f.y), f.y * (0.5 + f.y * (2.0 - 1.5 * f.y)), f.y * f.y * (-0.5 + 0.5 * f.y)); var doux = vec4f(0.0); var net = vec3f(0.0); var plein = true;
  for (var k = 0; k < 16; k++) { let c = vec2i(k & 3, k >> 2); let t = textureLoad(avant, clamp(i + c - 1, vec2i(0), finA), 0); if (floor(t.a) != qui) { plein = false; continue; } net += t.rgb * X[c.x] * Y[c.y]; if ((c.x == 1 || c.x == 2) && (c.y == 1 || c.y == 2)) { let w = abs(f32(2 - c.x) - f.x) * abs(f32(2 - c.y) - f.y); if (w > 0.02) { doux += vec4f(t.rgb, 1.0) * w; age = min(age, floor(fract(t.a) * 128.0 + 0.5)); } } }
  if (doux.a < 0.02) { textureStore(sortie, q, vec4f(o.rgb, qui + 0.0078125)); return; } var h = select(doux.rgb / doux.a, net, plein); if (C.avant.z > 0.5) { age = min(age, 2.0); } var m = vec3f(0.0); var v = vec3f(0.0); var n = 0.0;
  for (var k = 0; k < 9; k++) { let t = lire(clamp(q + vec2i(k % 3, k / 3) - 1, vec2i(0), fin)); if (floor(t.a) == qui) { m += t.rgb; v += t.rgb * t.rgb; n += 1.0; } }
  m /= n; v = sqrt(max(v / n - m * m, vec3f(0.0))) * L.y + L.z; h = mix(clamp(h, m - v, m + v), o.rgb, max(1.0 / (age + 1.0), L.x));
  let pas = exp2(floor(log2(max(h, vec3f(0.001)))) - 10.0); h = (floor(h / pas + fract(52.9829189 * fract(dot(vec2f(q) + 5.588238 * L.w, vec2f(0.06711056, 0.00583715))))) + 0.25) * pas;
  textureStore(sortie, q, vec4f(h, qui + min(age + 1.0, select(63.0, floor(1.0 / L.x), L.x > 0.0)) * 0.0078125));
}
@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) g: vec3u) { if (g.x >= compte[0]) { return; } let ou = liste[g.x]; suite(vec2i(i32(ou & 65535u), i32(ou >> 16u))); }
`;const c=(e,r)=>t+(e?i:"")+(r?`
@group(1) @binding(0) var lin: sampler; @group(1) @binding(1) var cubeS: texture_cube<f32>; @group(1) @binding(2) var fin8: sampler; @group(1) @binding(3) var grav: texture_2d<f32>; @group(1) @binding(4) var tPeau: texture_2d<f32>; @group(1) @binding(5) var tRelief: texture_2d<f32>; @group(1) @binding(6) var plaques: texture_2d<f32>; @group(1) @binding(7) var sens: texture_2d<f32>;
`:`
@group(1) @binding(0) var lin: sampler; @group(1) @binding(5) var cubeS: texture_cube<f32>; @group(1) @binding(7) var fin8: sampler; @group(1) @binding(8) var grav: texture_2d<f32>; @group(2) @binding(0) var trajets: texture_2d<f32>;
`)+`
struct S { @builtin(position) q: vec4f, @location(0) @interpolate(perspective, centroid) p: vec3f, @location(1) @interpolate(perspective, centroid) n: vec3f, @location(2) @interpolate(perspective, centroid) s0: vec4f, @location(3) @interpolate(perspective, centroid) s1: vec4f, @location(4) @interpolate(perspective, centroid) s2: vec4f, @location(5) @interpolate(perspective, centroid) s3: vec4f, @location(6) @interpolate(perspective, centroid) mo: vec2f${e?", @location(7) @interpolate(flat) e: u32":""}${r?", @location(8) @interpolate(perspective, centroid) grain: vec3f, @location(9) @interpolate(perspective, centroid) peau: vec2f, @location(10) @interpolate(flat) u1: vec3f, @location(11) @interpolate(flat) u2: vec3f":""} }
@vertex fn sommet(@location(0) a: vec4f, @location(1) m: vec2u, @location(2) n: vec2f, @location(3) s0: vec4f, @location(4) s1: vec4f, @location(5) s2: vec4f, @location(6) s3: vec4f, @location(7) o: vec4f${r?", @location(8) pl: vec2u":""}${e?", @builtin(instance_index) e: u32":""}) -> S { var s: S; s.p = C.lo.xyz + a.xyz * C.et.xyz; s.n = deplier(n); ${r?"s.grain = exp2((o.yzw * 255.0 - 128.0) * 0.01 * C.grain.x); let pa = textureLoad(plaques, vec2u(0u, pl.x), 0); let pb = textureLoad(plaques, vec2u(1u, pl.x), 0); s.peau = vec2f(dot(pa.xyz, s.p) + pa.w, dot(pb.xyz, s.p) + pb.w); s.u1 = pa.xyz / max(length(pa.xyz), 1e-6); s.u2 = pb.xyz / max(length(pb.xyz), 1e-6);":""} s.s0 = s0 * vec4f(3.5449077, 2.2, 2.2, 2.2); s.s1 = s1 * 2.2; s.s2 = s2 * 2.2; s.s3 = s3 * 2.2; s.mo = vec2f(f32(m.x), o.x); ${e?"s.e = e; s.q = C.vp * vec4f(devier(enScene(s.p), e), 1.0);":"s.q = C.vp * vec4f(vec3f(s.p.x, s.p.z, -s.p.y) * 0.001, 1.0);"} return s; }
fn jour(s: S, d: vec3f) -> f32 {
  let x = d.x; let y = d.y; let z = d.z;
  return dot(s.s0, vec4f(0.282095, 0.488603 * y, 0.488603 * z, 0.488603 * x)) + dot(s.s1, vec4f(1.092548 * x * y, 1.092548 * y * z, 0.315392 * (3.0 * z * z - 1.0), 1.092548 * x * z)) + dot(s.s2, vec4f(0.546274 * (x * x - y * y), 0.590044 * y * (3.0 * x * x - y * y), 2.890611 * x * y * z, 0.457045 * y * (5.0 * z * z - 1.0))) + dot(s.s3, vec4f(0.373176 * z * (5.0 * z * z - 3.0), 0.457045 * x * (5.0 * z * z - 1.0), 1.445306 * z * (x * x - y * y), 0.590044 * x * (x * x - 3.0 * y * y)));
}
fn studio(d: vec3f, rug: f32) -> vec3f { let c = textureSampleLevel(cubeS, lin, vec3f(dot(d, C.axe[0].xyz), dot(d, C.axe[1].xyz), dot(d, C.axe[2].xyz)), rug * 6.0).rgb; return c * c * 4.0; }
fn finir(L: vec3f, tenue: f32, gris: vec2f) -> vec4f {
  var c = pow(max(L, vec3f(0.0)), vec3f(1.0 / 2.2)); c = max((c - 0.5) * C.sortie.x + 0.5, vec3f(0.0)); let h = max(c.r, max(c.g, c.b)); let e = C.fini.x; let k = 1.0 - e; let rond = select(c, 1.0 - e * exp((k - c) / e), c >= vec3f(k)); let tenu = c * select(h, 1.0 - e * exp((k - h) / e), h > k) / max(h, 1e-4); c = mix(rond, tenu, tenue * (1.0 - adoucir(1.35, 2.1, h)));
  if (gris.x > 0.0) { let y = dot(c, vec3f(0.2126, 0.7152, 0.0722)); c = clamp(mix(vec3f(y), c, mix(gris.x, gris.y, adoucir(0.3, 0.9, y))), vec3f(0.0), vec3f(1.0)); } return vec4f(mix(C.fond.rgb, c, C.sortie.y), 1.0);
}`,l=`  if (!auTravers(s.q.xy / C.taille.zw * vec2f(2.0, -2.0) + vec2f(-1.0, 1.0), s.p, s.e)) { discard; }
`,x=e=>c(e)+`
@fragment fn point(s: S) -> @location(0) vec4f {
${e?l:""}  var N = normalize(s.n); let V = normalize(C.cam.xyz - s.p); var base = C.or.rgb; var rug = C.or.a; let m = s.mo.x; let gx = dpdx(N); let gy = dpdy(N); var ecart = dot(gx, gx) + dot(gy, gy); let g = s.p.x < 0.0; let A = select(C.mgb, C.mga, g); let q = s.p.yz - A.xy; let uv = vec2f(q.x * A.z, select(C.mgl.y, C.mgl.x, g) - q.y * A.w);
  let t = textureSampleGrad(grav, fin8, uv, dpdx(uv), dpdy(uv)).rgb; let D = C.gorgeD; let G = select(D, C.gorgeG, g); let d = length(s.p - G.xyz) - G.w; let u = max(fwidth(d), 1e-4);
  let ici = select(0.0, 1.0, abs(s.p.x) >= 50.0 && N.x * sign(s.p.x) <= -0.6 && q.x >= 0.0 && s.p.y <= select(C.mgl.w, C.mgl.z, g) && q.y >= 0.0 && m <= 0.5); let trace = t.r * ici; N = normalize(N + vec3f(0.0, (t.gb * 2.0 - 1.004) * 25.0 * C.laser.w * ici)); base *= mix(vec3f(1.0), C.laser.rgb, trace); let poli = rug; rug = mix(rug, C.fini.w, trace);
  if (m > 0.5 && m < 1.5) { base = C.satin.rgb; rug = C.satin.a; } else if (m > 2.5) { base = C.creuxM.rgb; rug = C.creuxM.a; } ecart = min(0.5 * ecart, 0.18); rug = sqrt(sqrt(min(1.0, rug * rug * rug * rug + ecart)));
  var nv = dot(N, V); if (nv < 0.02) { N = normalize(N + V * (0.02 - nv)); nv = 0.02; } let R = reflect(-V, N); let o = s.mo.y; let j = min(clamp(jour(s, R), 0.0, 1.0), adoucir(0.0, 0.18, o)); var reflet = studio(R, rug); if (trace > 0.0 && C.laser.r < 1.0) { reflet = mix(reflet, min(reflet, studio(R, sqrt(sqrt(min(1.0, poli * poli * poli * poli + ecart))))), trace); }
  let r = rug * vec4f(-1.0, -0.0275, -0.572, 0.022) + vec4f(1.0, 0.0425, 1.04, -0.04); let a = min(r.x * r.x, exp2(-9.28 * nv)) * r.x + r.y; let b = vec2f(-1.04, 1.04) * a + r.zw; var L = (base * b.x + b.y) * mix(base * C.inter.rgb * mix(C.inter.a, 1.0, o), reflet, j);
  { let e = abs(d) - C.gorge.x; let dedans = adoucir(0.55, 0.8, dot(N, normalize(select(C.cd.xyz, C.cg.xyz, g) - s.p))); let fil = C.gorge.w / max(C.gorge.w, u) * (1.0 - adoucir(0.0, max(C.gorge.w, u), abs(e))); L *= mix(vec3f(1.0), C.gorgeT.rgb, dedans * C.gorge.z * (1.0 - adoucir(-C.gorge.y, C.gorge.y, e))) * (1.0 - 0.6 * dedans * fil); }
  if (m > 1.5 && m < 2.5) { L = vec3f(0.012) * o + studio(R, 0.6) * 0.03 * j; } L *= C.sortie.z; let lu = dot(L, vec3f(0.2126, 0.7152, 0.0722)); return finir(mix(vec3f(lu), L, C.sortie.w), C.teint.z, C.teint.xy);
}`;export const METAL=x(!1),METAL_DEVIE=x(!0);const y=`

fn tirage(p: vec3i) -> f32 { let q = vec3u(p + 65536) * vec3u(1597334673u, 3812015801u, 2798796415u); var n = (q.x ^ q.y ^ q.z) * 1597334673u; n ^= n >> 15u; return f32(n & 65535u) / 65535.0; }
fn bruit(q: vec3f) -> f32 {
  let i = vec3i(floor(q)); var f = q - vec3f(i); f *= f * (3.0 - 2.0 * f);
  return mix(mix(mix(tirage(i), tirage(i + vec3i(1, 0, 0)), f.x), mix(tirage(i + vec3i(0, 1, 0)), tirage(i + vec3i(1, 1, 0)), f.x), f.y), mix(mix(tirage(i + vec3i(0, 0, 1)), tirage(i + vec3i(1, 0, 1)), f.x), mix(tirage(i + vec3i(0, 1, 1)), tirage(i + vec3i(1, 1, 1)), f.x), f.y), f.z) * 2.0 - 1.0;
}
fn bande(q: vec2f, tour: i32) -> f32 {
  let i = vec2i(floor(q)); var f = q - vec2f(i); f *= f * (3.0 - 2.0 * f); var a = i.y; var b = i.y + 1; if (tour > 0) { if (a >= tour) { a -= tour; } b = a + 1; if (b >= tour) { b -= tour; } }
  return mix(mix(tirage(vec3i(i.x, a, 7)), tirage(vec3i(i.x + 1, a, 7)), f.x), mix(tirage(vec3i(i.x, b, 7)), tirage(vec3i(i.x + 1, b, 7)), f.x), f.y) * 2.0 - 1.0;
}
fn sensDe(u: f32, rang: i32) -> vec4f { let t = clamp(u, 0.0, 1.0) * 127.0; let i = i32(min(t, 126.0)); return mix(textureLoad(sens, vec2i(i, rang), 0), textureLoad(sens, vec2i(i + 1, rang), 0), t - f32(i)); }

struct Long { f: f32, q: vec3f, T: vec3f }
fn longer(p: vec3f, n: vec3f) -> Long {
  let g = p.x < 0.0; let k = select(3, 0, g); let X = abs(p.x);
  if (p.y > -47.0 || (p.y > -52.25 && X > 51.0)) { let A = sensDe((p.y + 60.0) / 122.0, select(1, 0, g)); return Long(1.0, vec3f(select(100.0 + (p.x - A.x) / length(vec2f(1.0, A.z)), (p.z - A.y) / length(vec2f(1.0, A.w)) + select(50.0, 0.0, n.x * p.x > 0.0), abs(n.z) < 0.7), p.y + 100.0, 0.0), normalize(vec3f(A.z, 1.0, A.w))); }
  let ht = adoucir(2.35, 2.6, p.z) * (1.0 - adoucir(5.1, 5.3, p.z)); let hp = adoucir(0.9, 1.6, p.z) * (1.0 - adoucir(6.0, 7.5, p.z)); let pince = adoucir(46.5, 47.4, X) * ht; let soude = (1.0 - adoucir(8.2, 9.3, X)) * hp;
  if (X > 47.4 && p.z > 2.4 && (ht > 0.5 || abs(n.z) > 0.7)) {
    if (abs(n.z) > 0.7) { let u = vec2f(select(0.8, -0.8, g), 0.6); return Long(0.7 * adoucir(47.4, 50.0, X), vec3f(200.0 + dot(p.xy, vec2f(-u.y, u.x)), 200.0 + dot(p.xy, u), 0.0), vec3f(u, 0.0)); }
    return Long(adoucir(47.4, 50.0, X), vec3f(p.z, X + p.y + 100.0, 0.0), normalize(cross(n, vec3f(0.0, 0.0, 1.0)) + vec3f(1e-4)));
  }
  if (X < 7.9 && p.z > 0.8) { let A = sensDe((p.x + 10.0) / 20.0, 4); return Long(1.0 - adoucir(6.0, 7.7, X), vec3f(select(100.0 + (p.y - A.x) / length(vec2f(1.0, A.z)), (p.z - A.y) / length(vec2f(1.0, A.w)) + select(50.0, 0.0, n.y < 0.0), abs(n.z) < 0.7), p.x + 100.0, 0.0), normalize(vec3f(1.0, A.z, A.w))); }
  let d = p - select(C.cd.xyz, C.cg.xyz, g); let e1 = C.lentille[k].xyz; let e2 = C.lentille[k + 1].xyz; let e3 = C.lentille[k + 2].xyz; let a = dot(d, e1); let b = dot(d, e2); let t = atan2(b, a) / 6.2831853 + 0.5; let R = sensDe(t, select(3, 2, g)); let s = length(vec2f(a, b)) - R.x;
  if (s < 1.02) { let c = normalize(vec2f(a, b)); let u = normalize(R.y * c + R.x * vec2f(-c.y, c.x)); let plat = abs(dot(n, e3)) > 0.7; let dehors = plat || dot(n, d) > 0.0; return Long((1.0 - pince) * (1.0 - soude) * select(0.3, 1.0, dehors), vec3f(select(100.0 + dot(d, e3) + select(50.0, 0.0, dehors), s * R.x / length(R.xy), plat), t, 1.0), e1 * u.x + e2 * u.y); }
  return Long(0.0, vec3f(0.0), vec3f(0.0, 1.0, 0.0));
}`,p=(e,r)=>c(e,!0)+(r?y:"")+`
@fragment fn point(s: S) -> @location(0) vec4f {
${e?l:""}  var N = normalize(s.n); let V = normalize(C.cam.xyz - s.p); var base = C.or.rgb; var rug = C.or.a; let m = s.mo.x; let gauche = s.p.x < 0.0;

  let empreinte = fwidth(s.peau); let ou = s.peau / C.planche.xy; let pres = 1.0 - adoucir(4.0, 9.0, max(empreinte.x, empreinte.y)); let couleur = textureSample(tPeau, fin8, ou).rgb; ${r?"let pixel = length(fwidth(s.p)) * 0.7;":""}
  { let q = ou * vec2f(0.5, 1.0); var c = vec2f(textureSample(tRelief, fin8, q).r, textureSample(tRelief, fin8, q + vec2f(0.5, 0.0)).r) * 2.0 - 1.003922; c *= (0.225 + 0.675 * c * c) * C.planche.w * pres; N = normalize(N + s.u1 * c.x + s.u2 * c.y); }
  let gx = dpdx(N); let gy = dpdy(N); var ecart = dot(gx, gx) + dot(gy, gy);

  let A = select(C.mgb, C.mga, gauche); let q = s.p.yz - A.xy; let t = textureSample(grav, fin8, vec2f(q.x * A.z, select(C.mgl.y, C.mgl.x, gauche) - q.y * A.w)).rgb; let D = C.gorgeD; let G = select(D, C.gorgeG, gauche); let d = length(s.p - G.xyz) - G.w; let large = max(fwidth(d), 1e-4);
  var ici = select(0.0, 1.0, abs(s.p.x) >= 50.0 && N.x * sign(s.p.x) <= -0.6 && q.x >= 0.0 && s.p.y <= select(C.mgl.w, C.mgl.z, gauche) && q.y >= 0.0 && m <= 0.5); ${r?"if (s.p.x >= 0.0 && s.p.y >= C.grain.y && s.p.y <= C.grain.z) { ici = 0.0; }      // le code de couleur du scan (GD, l'or) ne vaut pas pour les autres teintes":""}
  let trace = t.r * ici; N = normalize(N + vec3f(0.0, (t.gb * 2.0 - 1.004) * 25.0 * C.laser.w * ici)); base *= mix(vec3f(1.0), C.laser.rgb, trace); let poli = rug; rug = mix(rug, C.fini.w, trace);
  if (m > 0.5 && m < 1.5) { base = C.satin.rgb; rug = C.satin.a; } else if (m > 2.5) { base = C.creuxM.rgb; rug = C.creuxM.a; }${r?`

  var travers = vec3f(0.0); var etale = 0.0;
  { var L = Long(0.0, vec3f(0.0), vec3f(0.0)); if (m < 0.5) { L = longer(s.p, N); } var la = L.f * (1.0 - trace); var sombre = C.patine.a * (1.0 - adoucir(0.35, 0.95, s.mo.y)) * step(m, 1.5);
    let bout = dot(N, L.T); la *= 1.0 - adoucir(0.3, 0.8, abs(bout)); N = normalize(N - L.T * bout * la * (1.0 - adoucir(0.06, 0.18, abs(bout))));
    if (la > 0.0 && C.brosse.x + C.brosse.y > 0.0) {
      var g = 0.0; var u = 0.0; var perdu = 0.0; let W = vec3f(0.028, 0.065, 0.17); let Wg = vec3f(3.2, 7.0, 13.0); let tours = vec3f(33.0, 15.0, 8.0); let pg = vec3f(0.7, 0.5, 0.25); let pu = vec3f(0.75, 0.6, 0.25);
      for (var k = 0; k < 3; k++) { let c = W[k] * C.brosse.w; let f = 1.0 - adoucir(0.45, 1.3, pixel / c); perdu += pg[k] * pg[k] * (1.0 - f * f) * 0.2; if (f <= 0.0) { continue; } let b = f * clamp(1.5 * bande(vec2f(L.q.x / c + 37.0 * f32(k), mix(L.q.y / Wg[k], L.q.y * tours[k], L.q.z)), i32(L.q.z * tours[k] + 0.5)), -1.0, 1.0); g += pg[k] * b; u += pu[k] * b; }
      travers = normalize(cross(N, L.T) + vec3f(1e-5)); N = normalize(N + travers * C.brosse.x * g * la); etale = sqrt(C.brosse.y * C.brosse.y + C.brosse.x * C.brosse.x * perdu) * la; sombre += C.brosse.z * la * clamp(0.5 - 0.9 * u, 0.0, 1.0);
    }
    if (C.mat.x > 0.0) { let f = 1.0 - adoucir(0.3, 0.9, pixel / C.mat.y); if (f > 0.0) { let c = s.p / C.mat.y; N = normalize(N + C.mat.x * f * (1.0 - trace) * vec3f(bruit(c), bruit(c + 31.7), bruit(c + 71.3))); } rug = sqrt(rug * rug + C.mat.x * C.mat.x * (1.0 - f * f) * 0.3); }
    base *= mix(vec3f(1.0), C.patine.rgb, clamp(sombre, 0.0, 1.0)); }`:""}
  ecart = min(0.5 * ecart, 0.18); rug = sqrt(sqrt(min(1.0, rug * rug * rug * rug + ecart)));
  var nv = dot(N, V); if (nv < 0.02) { N = normalize(N + V * (0.02 - nv)); nv = 0.02; } let R = reflect(-V, N); let o = s.mo.y; let j = min(clamp(jour(s, R), 0.0, 1.0), adoucir(0.0, 0.18, o)); var reflet = studio(R, rug);${r?`

  if (etale > 0.0) { var p = 1.0; for (var k = 0; k < 4; k++) { let x = select(1.7, 0.85, k < 2); let w = select(0.236, 0.697, k < 2); reflet += w * studio(reflect(-V, normalize(N + travers * etale * select(-x, x, (k & 1) == 0))), rug); p += w; } reflet /= p; }`:""}

  if (trace > 0.0 && C.laser.r < 1.0) { reflet = mix(reflet, min(reflet, studio(R, sqrt(sqrt(min(1.0, poli * poli * poli * poli + ecart))))), trace); }
  let r = rug * vec4f(-1.0, -0.0275, -0.572, 0.022) + vec4f(1.0, 0.0425, 1.04, -0.04); let a = min(r.x * r.x, exp2(-9.28 * nv)) * r.x + r.y; let b = vec2f(-1.04, 1.04) * a + r.zw; var L = (base * b.x + b.y) * mix(base * C.inter.rgb * mix(C.inter.a, 1.0, o), reflet, j);

  { let e = abs(d) - C.gorge.x; let dedans = adoucir(0.55, 0.8, dot(N, normalize(select(C.cd.xyz, C.cg.xyz, gauche) - s.p))); let fil = C.gorge.w / max(C.gorge.w, large) * (1.0 - adoucir(0.0, max(C.gorge.w, large), abs(e))); L *= mix(vec3f(1.0), C.gorgeT.rgb, dedans * C.gorge.z * (1.0 - adoucir(-C.gorge.y, C.gorge.y, e))) * (1.0 - 0.6 * dedans * fil); }
  if (m > 1.5 && m < 2.5) { L = vec3f(0.012) * o + studio(R, 0.6) * 0.03 * j; } let g = s.grain * exp2((couleur - 0.501961) * 2.55 * C.planche.z * pres);
  L *= mix(vec3f(dot(g, vec3f(1.0 / 3.0))), g, C.fini.z) * C.sortie.z; let lu = dot(L, vec3f(0.2126, 0.7152, 0.0722)); return finir(mix(vec3f(lu), L, C.sortie.w), C.teint.z, C.teint.xy);
}`;export const KAME=[!1,!0].map(e=>p(!1,e)),KAME_DEVIE=[!1,!0].map(e=>p(!0,e));const d=e=>c(e)+`
override MOI: i32 = 0; override REFLET: f32 = 0.25;
fn entre(v: f32, a: f32, b: f32, f: f32) -> f32 { return adoucir(a - f, a + f, v) * (1.0 - adoucir(b - f, b + f, v)); }
fn passe(p: vec3f, d: vec3f, courbe: f32) -> f32 {
  if (MOI == 0) { return 1.0; } var a = 0.0; var t = (-54.0 - p.y) / min(d.y, -1e-3); if (d.y < 0.0) { let q = p.xz + d.xz * t; let f = 0.8 + (0.04 + courbe) * t; a = entre(q.x, -57.0, 58.5, f) * entre(q.y, -12.0, 16.0, f) * (1.0 - mix(C.pieces[MOI].motif.w, 0.45, adoucir(-15.0, 15.0, p.y)) * entre(abs(q.x - 0.7), 9.4, 47.7, f) * entre(q.y, -9.1, 12.4, f)) * adoucir(0.0, 0.03, -d.y); }
  let e = select(-1.0, 1.0, MOI == 1); if (d.x * e > 0.02) { t = (54.8 - p.x * e) / (d.x * e); var q = p.yz + d.yz * t; q.y -= 11.0 - 0.45 * max(q.x - 33.0, 0.0); let f = 0.4 + (0.02 + courbe) * t; a = max(a, step(20.0, t) * entre(q.x, -54.0, 60.0, 3.0) * entre(q.y, -3.5, 3.5, f) * min(1.0, 3.5 / f)); } return 1.0 - 0.88 * a;
}
fn paroi(s: f32) -> f32 { return (1.0 - adoucir(-0.015, 0.03, s)) * adoucir(-0.10, -0.045, s); }
fn ouvert(s: S, R: vec3f, courbe: f32) -> f32 { return min(min(clamp(jour(s, R), 0.0, 1.0), passe(s.p, R, courbe)), adoucir(0.0, 0.18, s.mo.y)); }

fn tamis(p: vec3f, d: vec3f) -> vec3f {
  if (MOI != 0 || C.tamis.x > 0.999) { return vec3f(1.0); } let k = select(0, 4, p.x > 0.0); let R = C.vitre[k].w; let o = p - C.vitre[k].xyz; let b = dot(o, d); var h = b * b - dot(o, o) + R * R; if (h <= 0.0) { return vec3f(1.0); } h = sqrt(h); var t = -b - h; if (t < 0.0) { t = -b + h; } if (t < 0.0 || t > 70.0) { return vec3f(1.0); }
  var q = p + d * t; let c = dot(d, q - C.vitre[k].xyz) / R; let e = C.vitre[k + 3].w; q -= C.vitre[k + 3].xyz; let s = abs(vec2f(dot(q, C.vitre[k + 1].xyz) / C.vitre[k + 1].w, dot(q, C.vitre[k + 2].xyz) / C.vitre[k + 2].w)); let l = 0.015 + min(REFLET * t / C.vitre[k + 2].w, 0.6); let w = max(1.0 - abs(c), 0.0); let f = w * w * w * w * w; let rase = 2.0 * f / (1.0 + f); return mix(mix(pow(C.tamis.xyz, vec3f(1.0 / sqrt(1.0 - (1.0 - c * c) / 2.25))), vec3f(1.0), rase), vec3f(1.0), adoucir(1.0 - l, 1.0 + l, pow(pow(s.x, e) + pow(s.y, e), 1.0 / e)));
}
fn brillant(s: S, N: vec3f, V: vec3f, rug: f32, courbe: f32) -> vec3f { let R = reflect(-V, N); return (0.0388 + (fresnel(dot(N, V), N1) - 0.0388) * C.peau.w) * mix(C.reste.rgb * C.peau.z, studio(R, rug) * C.peau.y * C.lueur.rgb * tamis(s.p, R), ouvert(s, R, courbe)); }

fn lire(pos: vec2f) -> vec3f {
  let q = pos * C.taille.xy / C.taille.zw - 0.5; let i = vec2i(floor(q)); let fin = vec2i(C.taille.xy) - 1; let f = q - vec2f(i); var s = vec4f(0.0); let moi = f32(MOI + 1);
  for (var k = 0; k < 4; k++) { let e = vec2i(k & 1, k >> 1); let t = textureLoad(trajets, clamp(i + e, vec2i(0), fin), 0); if (floor(t.a) == moi) { s += vec4f(t.rgb, 1.0) * (abs(1.0 - f32(e.x) - f.x) * abs(1.0 - f32(e.y) - f.y) + 1e-3); } }
  if (s.a < 0.01) { for (var k = 0; k < 16; k++) { let t = textureLoad(trajets, clamp(i + vec2i(k & 3, k >> 2) - 1, vec2i(0), fin), 0); if (floor(t.a) == moi) { s += vec4f(t.rgb, 1.0); } } }
  let c = s.rgb / max(s.a, 1e-4); return c * c * 4.0;
}
@fragment fn point(s: S) -> @location(0) vec4f {
${e?l:""}  var N = vive(normalize(s.n), MOI, s.p.y, 0.97); let V = normalize(C.cam.xyz - s.p); let gx = dpdx(N); let gy = dpdy(N); let pixel = length(fwidth(s.p)) * 0.7; let ecart = 0.5 * (dot(gx, gx) + dot(gy, gy)); let nom = C.pieces[MOI].gl.w > 0.5;

  var encre = 0.0; var creux = 0.0; var ombre = 1.0; var bord = 0.0; var E = vec3f(0.0); let N0 = N; var pli = vec3f(0.0); var a = s.p; let K = C.pieces[MOI].texte; if (nom) { let r = refract(-V, N, 1.0 / N1); a += r * (K.x / max(-dot(r, N), 0.4)); }
  let A = C.pieces[MOI].ga; let B = C.pieces[MOI].gl; let Z = C.pieces[MOI].boutT; var u = a.yz - A.xy; var uv = vec2f(u.x * A.z, B.x - u.y * A.w); var ex = vec3f(0.0, 1.0, 0.0); var ez = vec3f(0.0, 0.0, 1.0); var fin = vec2f(B.z - A.x, B.y); var ici = N.x * select(1.0, -1.0, MOI == 1) <= -0.6 && u.x >= 0.0 && u.y >= 0.0;
  if (Z.z > 0.0 && a.y > B.z) { let o = a - C.pieces[MOI].boutO.xyz; ex = C.pieces[MOI].boutX.xyz; ez = C.pieces[MOI].boutZ.xyz; u = vec2f(dot(o, ex), dot(o, ez)); uv = Z.xy + vec2f(u.x, -u.y) * A.zw; ici = N.x <= -0.6 && u.x >= 0.0 && u.y >= 0.0; fin = Z.zw; }
  ici = ici && u.x <= fin.x && u.y <= fin.y; var t = textureSampleGrad(grav, fin8, uv, dpdx(uv), dpdy(uv)).rgb; if (a.y > C.pieces[MOI].code.x && a.y < C.pieces[MOI].code.y) { t = vec3f(0.0, 0.502, 0.502); } let e = (0.5 - t.r) * K.y; let large = length(vec2f(dpdx(e), dpdy(e)));
  if (MOI > 0) {
    let ou = select(0.0, 1.0, ici); let b = clamp(0.5 - e / max(large, 1e-4), 0.0, 1.0) * ou;
    if (nom) { encre = b; ombre = 1.0 - 0.48 * ou * (1.0 - adoucir(0.07, 0.17, e)); let c = (e + 0.065) / 0.03; E = C.pieces[MOI].encre.rgb * mix(vec3f(1.0), studio(N, 1.0), 0.35) * mix(0.5, 1.0, s.mo.y) * t.g * 2.0 * (1.0 + 0.14 * exp(-c * c)); }
    else { creux = b; bord = e; pli = ((t.g * 2.0 - 1.004) * ex + (t.b * 2.0 - 1.004) * ez) * K.w * ou * (1.0 - adoucir(0.03, 0.1, pixel)); N = normalize(N - pli * paroi(e)); }
  }
  let rug = sqrt(sqrt(min(1.0, pow(mix(C.peau.x, C.pieces[MOI].encre.w, creux), 4.0) + min(ecart, 0.18)))); N = devant(N, V); let F = fresnel(dot(N, V), N1); let courbe = 0.2 * min(sqrt(ecart) / max(pixel, 1e-4), 1.5); var L = vec3f(0.0);
  if (dot(pli, pli) > 1e-5 && bord < 0.03 + large && bord > -0.10 - large) { for (var i = 0; i < 4; i++) { L += 0.25 * brillant(s, devant(normalize(N0 - pli * paroi(bord + (f32(i) - 1.5) * 0.3 * large)), V), V, rug, courbe); } } else { L = brillant(s, N, V, rug, courbe); }
  L += lire(s.q.xy) * ombre + creux * C.pieces[MOI].creux.rgb; if (encre > 0.0) { let R = reflect(-V, N); L = mix(L, (0.0388 + (F - 0.0388) * C.peau.w) * studio(R, rug) * C.peau.y * C.lueur.rgb * ouvert(s, R, courbe) + E, encre); }
  return finir(L, C.fini.y, vec2f(0.0));
}`;export const ACETATE=d(!1),ACETATE_DEVIE=d(!0),VERRE=`
struct Verre { vp: mat4x4f, cam: vec4f, tint: vec4f, tintB: vec4f, F: vec4f, env: vec4f, dos: vec4f, bg: vec4f, lamp: vec4f, k: vec4f }
@group(0) @binding(0) var<uniform> U: Verre; override PASSE: i32 = 0;
struct S { @builtin(position) q: vec4f, @location(0) p: vec3f, @location(1) n: vec3f, @location(2) i: vec2f }
@vertex fn sommet(@location(0) p: vec3f, @location(1) n: vec3f, @location(2) i: vec2f) -> S { return S(U.vp * vec4f(p, 1.0), p, n, i); }
fn doux(a: f32, b: f32, x: f32) -> f32 { let t = clamp((x - a) / (b - a), 0.0, 1.0); return t * t * (3.0 - 2.0 * t); }
fn studio(d: vec3f) -> f32 {
  let ca = cos(U.env.y); let sa = sin(U.env.y); let r = vec3f(ca * d.x + sa * d.z, d.y, -sa * d.x + ca * d.z); let el = asin(clamp(r.y, -1.0, 1.0)); let az = atan2(r.x, r.z); let cote = mix(U.bg.w, 1.0 + U.env.w, pow(abs(sin(az)), 2.5));
  var base = mix(U.env.x * cote, U.env.z, doux(U.tintB.w - 0.07, U.tintB.w + 0.07, el)); base = mix(base, U.env.x, doux(0.5, 1.3, el)); let da = (abs(az) - U.lamp.y) / 0.30; let de = (el - U.lamp.z) / 0.24; return base + U.lamp.x * exp(-0.5 * (da * da + de * de));
}
@fragment fn point(s: S) -> @location(0) vec4f {
  let V = normalize(U.cam.xyz - s.p); var N = normalize(s.n); let nv = dot(N, V); let vers = nv > 0.0; if (!vers) { N = -N; } let c = clamp(abs(nv), 0.0, 1.0); let deFace = s.i.y * nv > 0.0;
  let F = clamp(U.F.x + (U.F.y - U.F.x) * pow(1.0 - c, U.F.z), 0.0, 1.0); let occ = 1.0 - U.dos.w * exp(-s.i.x / max(U.k.x, 0.01)); let chemin = 1.0 / sqrt(1.0 - (1.0 - c * c) / 2.25); let demi = pow(select(U.tintB.rgb, U.tint.rgb, deFace), vec3f(0.5 * U.tint.w * chemin)); var col: vec3f;
  if (PASSE == 0) { col = demi; if (vers) { col *= (1.0 - F) * occ; } col = mix(vec3f(1.0), col, U.k.y); col -= (U.k.z - 1.0) * 0.5 * (1.0 - col); }
  else { var ref_ = vec3f(studio(reflect(-V, N))) * F * U.F.w * occ * occ; if (!deFace) { ref_ *= U.dos.rgb; } ref_ *= U.k.y; if (!vers) { ref_ *= demi * demi * (1.0 - F); } let b = U.bg.rgb * demi * demi * (1.0 - F) * occ; col = (pow(pow(b, vec3f(2.2)) + ref_, vec3f(1.0 / 2.2)) - b) * U.k.z; }
  return vec4f(clamp(col, vec3f(0.0), vec3f(1.0)), 1.0);
}`;const m=`
@group(1) @binding(0) var fin8: sampler; @group(1) @binding(1) var mot: texture_2d<f32>;
fn titre(q: vec2f) -> vec4f { let u = q / C.mot.xy; let m = textureSample(mot, fin8, u * vec2f(0.5, -0.5) + 0.5).r; let d = step(abs(u), vec2f(1.0)); return vec4f(mix(C.fond.rgb, C.motCol.rgb, m * d.x * d.y * C.mot.z), 1.0); }`;export const MOT=t+m+`
struct S { @builtin(position) q: vec4f, @location(0) o: vec2f }
@vertex fn sommet(@builtin(vertex_index) i: u32) -> S { let o = vec2f(select(-1.0, 3.0, i == 1u), select(-1.0, 3.0, i == 2u)); return S(vec4f(o, 0.5, 1.0), o); }
@fragment fn point(s: S) -> @location(0) vec4f { return titre(s.o); }`,TRAVERS=t+i+m+`
struct S { @builtin(position) q: vec4f, @location(0) p: vec3f, @location(1) n: vec3f }
@vertex fn sommet(@location(0) p: vec3f, @location(1) n: vec3f) -> S { return S(C.vp * vec4f(p, 1.0), p, n); }
@fragment fn point(s: S) -> @location(0) vec4f {
  let K = enScene(C.cam.xyz); let d = normalize(s.p - K); let e = select(8, 0, s.p.x <= 0.0); let c = C.lent[e + 1].xyz; let N = C.lent[e].xyz; let E = C.lent[e + 4].xyz; let F = C.lent[e + 5].xyz; let L = K + d * (dot(c - K, N) / dot(d, N)) - c; let l = plier(vec2f(dot(L, E), dot(L, F)), e, 26000.0) * C.lent[e + 7].z;
  let v = normalize(d + E * l.x + F * l.y); let A = enScene(C.vers[0].xyz) * 1000.0; let q = C.vp * vec4f(c + L + v * (dot(A * C.pli.y - L, A) / dot(v, A)), 1.0); let r = titre(q.xy / q.w); if (dot(s.n, d) > 0.0) { discard; } return r;
}`,NUEE=`
struct Nuee { vp: mat4x4f, intro: vec4f, passe: vec4f, op: vec4f, encre: vec4f }
@group(0) @binding(0) var<uniform> U: Nuee; var<private> g: u32;
struct S { @builtin(position) q: vec4f, @location(0) o: vec2f, @location(1) @interpolate(flat) a: f32 }
fn doux(a: f32, b: f32, x: f32) -> f32 { let t = clamp((x - a) / (b - a), 0.0, 1.0); return t * t * (3.0 - 2.0 * t); }
fn onde(p: vec3f, t: f32) -> vec3f { let a = sin(dot(p, vec3f(0.017, 0.006, 0.012)) + t * 1.25); let b = sin(dot(p, vec3f(-0.008, 0.014, 0.015)) + t * 1.05 + 1.7); let c = sin(dot(p, vec3f(0.011, -0.009, 0.018)) + t * 0.85 + 4.1); return vec3f(b - c, a - b, c - a) * 0.5; }
fn hasard() -> f32 { g = g * 747796405u + 2891336453u; let w = ((g >> ((g >> 28u) + 4u)) ^ g) * 277803737u; return f32(((w >> 22u) ^ w) >> 8u) / 16777216.0; }
fn cap(x: vec3f, n: vec3f) -> vec3f { let q = x * 0.02; let f = vec3f(sin(q.y * 1.7 + 1.3) + sin(q.z * 1.3), sin(q.z * 1.5 + 2.1) + sin(q.x * 1.1), sin(q.x * 1.6 + 0.7) + sin(q.y * 1.2)); return normalize(f * 0.8 + n * 0.7 + normalize(x + vec3f(0.001)) * 1.1); }
fn passer(P: vec4f, Q: vec4f) -> vec4f {
  let s = P.w; let h = fract(s * 7.31 + 0.13); let t = U.passe.x; let x = 1.0 - clamp(t / 0.30, 0.0, 1.0); let y = clamp((t - 0.30) / 0.70, 0.0, 1.0); let k = doux(0.12, 0.80, t); let vol = (1.0 - x * x * x) * (1.0 - y * y * y * (y * (y * 6.0 - 15.0) + 10.0)); let a = 1.4 * doux(0.05, 0.80, t); let ca = cos(a); let sa = sin(a);
  let n = normalize(vec3f(sin(s * 91.7), cos(s * 57.3), sin(s * 33.1 + 1.0))); let o = mix(cap(P.xyz, n), cap(Q.xyz, n), k) * 60.0 * (0.5 + h) * vol; var p = mix(P.xyz, Q.xyz, k) + vec3f(o.x * ca - o.y * sa, o.x * sa + o.y * ca, o.z); p += onde(p, U.passe.z + h * 0.35) * 4.0 * vol; return vec4f(vec3f(p.x, p.z, -p.y) * 0.001, mix(0.42, 0.62, vol));
}
fn arriver(P: vec4f) -> vec4f {
  g = bitcast<u32>(P.w); let ax = hasard(); let ay = hasard(); let hh = hasard(); let tm = U.passe.z; let rr = pow(hasard(), 1.0 / 3.0); let th = 6.2831853 * hasard(); let cp = 2.0 * hasard() - 1.0; let sp = sqrt(max(0.0, 1.0 - cp * cp));
  let D = vec3f(sp * cos(th) * 0.42 * rr, -0.06 + cp * 0.12 * rr, sp * sin(th) * 0.30 * rr); let T = vec3f(P.x, P.z, -P.y) * 0.001 / U.intro.w; let d = T - D; let s0 = ax * 0.45; let s1 = 1.0 - hh * 0.12; var e = clamp((U.intro.x - s0) / (s1 - s0), 0.0, 1.0); e = e * e;
  let cote = normalize(cross(d + vec3f(0.0001), vec3f(0.0, 1.0, 0.0)) + vec3f(0.0001)); var w = mix(D, T, e) + cote * length(d) * 0.35 * sin(3.14159 * e) * (ay - 0.5); w += onde(w * 1000.0, tm + ay * 0.35) * mix(0.0075, 0.0012 * U.intro.z, e);
  w += vec3f(sin(tm * (0.7 + 0.5 * ax) + 6.283 * hh), sin(tm * (0.6 + 0.6 * hh) + 6.283 * ay), sin(tm * (0.8 + 0.4 * ay) + 6.283 * ax)) * 0.0006 * mix(1.0, U.intro.z, e); return vec4f(w * U.intro.w, mix(0.62, U.passe.w, e) * doux(ay, ay + 0.12, U.intro.y * 1.12));
}
@vertex fn sommet(@builtin(vertex_index) i: u32, @location(0) P: vec4f, @location(1) Q: vec4f) -> S { var r: vec4f; if (U.passe.y > 0.5) { r = passer(P, Q); } else { r = arriver(P); } var s: S; s.o = vec2f(f32(i & 1u), f32(i >> 1u)) * 2.0 - 1.0; s.q = U.vp * vec4f(r.xyz, 1.0); s.q = vec4f(s.q.xy + s.o * U.op.zw * s.q.w, s.q.zw); s.a = r.w; return s; }
@fragment fn point(s: S) -> @location(0) vec4f { let d = length(s.o); if (d > 1.0) { discard; } let a = min(U.op.x * s.a, 1.0) * U.op.y * (1.0 - doux(0.8, 1.0, d)); return vec4f(U.encre.rgb * a, a); }`;const a=`
@vertex fn sommet(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f { return vec4f(select(-1.0, 3.0, i == 1u), select(-1.0, 3.0, i == 2u), 0.5, 1.0); }`;export const REDUIRE=a+`
@group(0) @binding(0) var image: texture_2d<f32>; @group(0) @binding(1) var lin: sampler; @group(0) @binding(2) var<uniform> K: vec4f;
@fragment fn point(@builtin(position) q: vec4f) -> @location(0) vec4f { let p = q.xy * K.xy; let d = K.z * K.xy; let e = vec2f(d.x, -d.y); return vec4f((textureSampleLevel(image, lin, p + d, 0.0).rgb + textureSampleLevel(image, lin, p - d, 0.0).rgb + textureSampleLevel(image, lin, p + e, 0.0).rgb + textureSampleLevel(image, lin, p - e, 0.0).rgb) * 0.25, 1.0); }`,NET=a+`
@group(0) @binding(0) var image: texture_2d<f32>; @group(0) @binding(2) var<uniform> K: vec4f;
fn lire(p: vec2i) -> vec3f { let c = pow(textureLoad(image, clamp(p, vec2i(0), vec2i(textureDimensions(image)) - 1), 0).rgb, vec3f(2.2)); return c / (1.0 + max(c.r, max(c.g, c.b))); }
@fragment fn point(@builtin(position) q: vec4f) -> @location(0) vec4f {
  let p = vec2i(q.xy); let a = lire(p + vec2i(0, -1)); let b = lire(p + vec2i(-1, 0)); let c = lire(p); let d = lire(p + vec2i(1, 0)); let e = lire(p + vec2i(0, 1)); let bas = min(a.g, min(b.g, min(c.g, min(d.g, e.g)))); let haut = max(a.g, max(b.g, max(c.g, max(d.g, e.g)))); let w = -mix(0.125, 0.2, K.w) * K.z * sqrt(min(1.0 - haut, bas) / max(haut, 0.0001));
  let r = max((w * (a + b + d + e) + c) / (4.0 * w + 1.0), vec3f(0.0)); return vec4f(pow(r / max(1.0 - max(r.r, max(r.g, r.b)), 0.0001), vec3f(1.0 / 2.2)), 1.0);
}`,STUDIO=a+`
struct Studio { taille: vec4f, amb: vec4f, reg: vec4f, PC: array<vec4f, 16>, PU: array<vec4f, 16>, PV: array<vec4f, 16>, PL: array<vec4f, 16> }
@group(0) @binding(0) var<uniform> U: Studio; @group(0) @binding(1) var carte: texture_2d<f32>;
fn doux(a: f32, b: f32, x: f32) -> f32 { let t = clamp((x - a) / (b - a), 0.0, 1.0); return t * t * (3.0 - 2.0 * t); }
fn lireCarte(d: vec3f) -> f32 {
  let n = vec2i(textureDimensions(carte)); let q = vec2f(atan2(d.y, d.x) / 6.2831853 * f32(n.x), (asin(clamp(d.z, -1.0, 1.0)) / 3.14159265 + 0.5) * f32(n.y) - 0.5); let f = fract(q); let g = 1.0 - f; let k = f * f; let h = g * g; let i = vec2i(floor(q)); var s = 0.0;
  let x = array<f32, 4>(h.x * g.x / 6.0, (4.0 - 6.0 * k.x + 3.0 * k.x * f.x) / 6.0, (4.0 - 6.0 * h.x + 3.0 * h.x * g.x) / 6.0, k.x * f.x / 6.0); let y = array<f32, 4>(h.y * g.y / 6.0, (4.0 - 6.0 * k.y + 3.0 * k.y * f.y) / 6.0, (4.0 - 6.0 * h.y + 3.0 * h.y * g.y) / 6.0, k.y * f.y / 6.0);
  for (var b = 0; b < 4; b++) { for (var a = 0; a < 4; a++) { let v = textureLoad(carte, vec2i((i.x + a - 1 + n.x) % n.x, clamp(i.y + b - 1, 0, n.y - 1)), 0).r; s += x[a] * y[b] * v * v * 3.0; } } return s;
}
fn lumiere(d: vec3f) -> vec3f {
  var l = select(mix(U.amb.z, U.amb.w, pow(max(d.z, 0.0), 0.7)), mix(U.amb.y, U.amb.x, pow(max(-d.z, 0.0), 0.7)), d.z < 0.0); l *= mix(U.reg.x, 1.0, doux(-0.6, 0.8, d.y)); if (U.reg.y > 0.0) { l = lireCarte(d) * U.reg.y; }
  for (var i = 0; i < i32(U.reg.z); i++) { let k = dot(d, U.PC[i].xyz); if (k < 0.05) { continue; } let p = abs(vec2f(dot(d, U.PU[i].xyz), dot(d, U.PV[i].xyz))) / k; let e = vec2f(U.PU[i].w, U.PV[i].w); let q = p / e; let r = U.PL[i]; l = mix(l, r.x * mix(1.0, r.z, min(1.0, 0.5 * dot(q, q))), r.w * (1.0 - doux(e.x - r.y, e.x + r.y, p.x)) * (1.0 - doux(e.y - r.y, e.y + r.y, p.y))); } return vec3f(l);
}
@fragment fn point(@builtin(position) o: vec4f) -> @location(0) vec4f {
  let q = o.xy / U.taille.x * 2.0 - 1.0; let F = i32(U.taille.y); let rug = U.taille.z; var n = vec3f(-q.x, -q.y, -1.0); if (F == 0) { n = vec3f(1.0, -q.y, -q.x); } else if (F == 1) { n = vec3f(-1.0, -q.y, q.x); } else if (F == 2) { n = vec3f(q.x, 1.0, q.y); } else if (F == 3) { n = vec3f(q.x, -1.0, -q.y); } else if (F == 4) { n = vec3f(q.x, -q.y, 1.0); } n = normalize(n);
  var s = vec3f(0.0); var p = 0.0; if (rug < 0.01) { s = lumiere(n); p = 1.0; }
  else { let t = normalize(cross(select(vec3f(1.0, 0.0, 0.0), vec3f(0.0, 0.0, 1.0), abs(n.z) < 0.9), n)); let b = cross(n, t); let a = rug * rug; let a2 = a * a; for (var i = 0; i < 192; i++) { let u = (f32(i) + 0.5) / 192.0; let f = f32(i) * 2.3999632; let c = sqrt((1.0 - u) / (1.0 + (a2 - 1.0) * u)); let r = sqrt(max(0.0, 1.0 - c * c)); let h = t * (r * cos(f)) + b * (r * sin(f)) + n * c; let l = 2.0 * dot(n, h) * h - n; let k = dot(n, l); if (k > 0.0) { s += lumiere(l) * k; p += k; } } }
  return vec4f(sqrt(clamp(s / max(p, 1e-4) / 4.0, vec3f(0.0), vec3f(1.0))), 1.0);
}`,MOITIE=a+`
@group(0) @binding(0) var image: texture_2d<f32>; @group(0) @binding(1) var lin: sampler;
@fragment fn point(@builtin(position) q: vec4f) -> @location(0) vec4f { let n = vec2f(textureDimensions(image)); return textureSampleLevel(image, lin, q.xy / max(floor(n * 0.5), vec2f(1.0)), 0.0); }`,NORMALES=t+`
@group(0) @binding(1) var volP: texture_3d<f32>; @group(0) @binding(2) var sortie: texture_storage_3d<rgba16float, write>; override MOI: i32 = 0;
struct Boite { dim: vec4i } @group(0) @binding(3) var<uniform> B: Boite;
@compute @workgroup_size(4, 4, 4) fn main(@builtin(global_invocation_id) g: vec3u) {
  let c = vec3i(g); let D = B.dim.xyz; if (any(c >= D)) { return; } var s = vec3f(0.0);
  for (var k = 0; k < 27; k++) { let e = vec3i(k % 3, (k / 3) % 3, k / 9) - 1; let w = select(vec3f(1.0), vec3f(4.0), e == vec3i(0)) / 6.0; let v = textureLoad(volP, clamp(c + e, vec3i(0), D - 1) + vec3i(0, 0, B.dim.w), 0).r; s += v * vec3f(f32(e.x) * w.y * w.z, w.x * f32(e.y) * w.z, w.x * w.y * f32(e.z)); }
  let P = C.pieces[MOI]; let pas = 1.0 / (P.ech.xyz * vec3f(select(D, D.yxz, MOI > 0) - 1)); var G = s; if (MOI > 0) { G = s.yxz; } G /= pas;
  if (MOI > 0) { let y = P.lo.y + f32(c.x) * pas.y; let u = (y - 6.0) / 60.0; let U = array<f32, 12>(0.0, 1.0, 2.0 * u, 3.0 * pow(u, 2.0) * 1.0, 4.0 * u * u * u, 5.0 * u * u * u * u, 6.0 * u * u * u * u * u, 7.0 * u * u * u * u * u * u, 8.0 * u * u * u * u * u * u * u, 9.0 * u * u * u * u * u * u * u * u, 10.0 * u * u * u * u * u * u * u * u * u, 11.0 * u * u * u * u * u * u * u * u * u * u);
    var ax = 0.0; var az = 0.0; for (var i = 0; i < 12; i++) { if (i < 8) { ax += P.xc[i / 4][i % 4] * U[i]; } az += P.zc[i / 4][i % 4] * U[i]; } G.y -= (ax * G.x + az * G.z) / 60.0; }
  textureStore(sortie, c + vec3i(0, 0, B.dim.w), vec4f(normalize(G + vec3f(1e-9)), 0.0));
}`;
