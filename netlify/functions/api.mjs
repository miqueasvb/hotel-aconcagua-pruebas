import { getStore } from "@netlify/blobs";
import crypto from "node:crypto";

/* ================= utilidades ================= */
const json = (d, s = 200) =>
  new Response(JSON.stringify(d), { status: s, headers: { "content-type": "application/json", "cache-control": "no-store" } });
const firma = (p) => crypto.createHmac("sha256", process.env.SESSION_SECRET || "").update(p).digest("base64url");
const igual = (a, b) => {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};
function autorizado(req) {
  const [p, s] = (req.headers.get("authorization") || "").replace("Bearer ", "").split(".");
  if (!p || !s || !process.env.SESSION_SECRET || !igual(firma(p), s)) return false;
  try { return JSON.parse(Buffer.from(p, "base64url").toString()).exp > Date.now(); } catch { return false; }
}
const txt = (v, n) => String(v ?? "").slice(0, n);

/* ================= GitHub ================= */
const rama = () => process.env.GITHUB_BRANCH || "main";
const repo = () => `/repos/${process.env.GITHUB_REPO}`;
async function gh(ruta, metodo = "GET", cuerpo, suave = false) {
  const r = await fetch("https://api.github.com" + ruta, {
    method: metodo,
    headers: {
      authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      accept: "application/vnd.github+json",
      "x-github-api-version": "2022-11-28",
      "user-agent": "panel-hotel",
      ...(cuerpo ? { "content-type": "application/json" } : {}),
    },
    body: cuerpo ? JSON.stringify(cuerpo) : undefined,
  });
  if (r.status === 404 && suave) return null;
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(d.message || "Error de GitHub"), { gh: r.status });
  return d;
}
async function leer(path) {
  const r = await gh(`${repo()}/contents/${path}?ref=${rama()}`, "GET", null, true);
  return r ? { datos: JSON.parse(Buffer.from(r.content, "base64").toString("utf8")), sha: r.sha } : null;
}
const shaBlob = (t) => crypto.createHash("sha1").update(`blob ${Buffer.byteLength(t)}\0`).update(t).digest("hex");

/* ================= fotos: cada una son 2 archivos, la grande y la miniatura (-m) ================= */
const URL_FOTO = /^\/(uploads\/[a-z0-9]+-[a-f0-9-]{36}\.(?:webp|jpg))$/;
const ARCHIVO = /^uploads\/[a-z0-9]+-[a-f0-9-]{36}(-m)?\.(webp|jpg)$/;
const mini = (p) => p.replace(/(\.\w+)$/, "-m$1");
const rutas = (urls) => new Set(urls.map((u) => URL_FOTO.exec(u || "")?.[1]).filter(Boolean));
const usadas = (r, g) => [
  ...(r || []).flatMap((x) => [x.portada, ...(x.fotos || [])]),
  ...(g || []).flatMap((c) => (c.fotos || []).map((f) => f.src)),
];

function limpiar(rooms) {
  return rooms.slice(0, 100).map((r) => ({
    id: txt(r.id, 40) || crypto.randomUUID(),
    titulo: txt(r.titulo, 120),
    incluye: txt(r.incluye, 600),
    capacidad: txt(r.capacidad, 60),
    personas: Math.min(20, Math.max(1, parseInt(r.personas) || 2)),
    categoria: ["estandar", "ejecutiva", "suite"].includes(r.categoria) ? r.categoria : "estandar",
    oculta: !!r.oculta,
    portada: txt(r.portada, 300),
    fotos: (Array.isArray(r.fotos) ? r.fotos : []).slice(0, 30).map((f) => txt(f, 300)).filter((f) => f && !f.includes("|")),
  }));
}
function limpiarGal(g) {
  return g.slice(0, 12).map((c) => ({
    nombre: txt(c.nombre, 40),
    fotos: (Array.isArray(c.fotos) ? c.fotos : []).slice(0, 100)
      .map((f) => ({ src: txt(f.src, 300), titulo: txt(f.titulo, 120) })).filter((f) => f.src),
  }));
}
const DATA = /^data:image\/(webp|jpeg);base64,(.+)$/;
const aBuf = (d, max) => {
  const m = DATA.exec(d || "");
  if (!m) return null;
  const buf = Buffer.from(m[2], "base64");
  return buf.length > max ? null : { buf, ext: m[1] === "jpeg" ? "jpg" : "webp" };
};

/* ================= rutas ================= */
export default async (req) => {
  const ruta = new URL(req.url).pathname.replace(/^\/api\//, "");
  try {
    /* ---- login, con bloqueo tras 5 intentos fallidos (15 min) ---- */
    if (ruta === "login" && req.method === "POST") {
      const { ADMIN_USER, ADMIN_PASS, SESSION_SECRET } = process.env;
      if (!ADMIN_USER || !ADMIN_PASS || !SESSION_SECRET) return json({ error: "Faltan variables de entorno en Netlify." }, 500);
      let seg = null; try { seg = getStore("seguridad"); } catch {}
      const ip = crypto.createHash("sha256").update(req.headers.get("x-nf-client-connection-ip") || "?").digest("hex").slice(0, 32);
      const reg = (await seg?.get(ip, { type: "json" }).catch(() => null)) || { n: 0, t: 0 };
      const vigente = Date.now() - reg.t < 15 * 60 * 1000;
      if (vigente && reg.n >= 5) return json({ error: "Demasiados intentos. Probá de nuevo en 15 minutos." }, 429);
      const { user, pass } = await req.json().catch(() => ({}));
      await new Promise((r) => setTimeout(r, 700));
      const a = igual(user ?? "", ADMIN_USER), b = igual(pass ?? "", ADMIN_PASS);
      if (!(a && b)) {
        await seg?.setJSON(ip, { n: (vigente ? reg.n : 0) + 1, t: Date.now() }).catch(() => {});
        return json({ error: "Usuario o contraseña incorrectos." }, 401);
      }
      await seg?.delete(ip).catch(() => {});
      const p = Buffer.from(JSON.stringify({ exp: Date.now() + 12 * 3600 * 1000 })).toString("base64url");
      return json({ token: `${p}.${firma(p)}` });
    }

    if (!autorizado(req)) return json({ error: "Sesión vencida. Volvé a ingresar." }, 401);
    if (!process.env.GITHUB_TOKEN || !process.env.GITHUB_REPO) return json({ error: "Faltan GITHUB_TOKEN o GITHUB_REPO en Netlify." }, 500);

    /* ---- leer lo último que hay en el repositorio ---- */
    if (ruta === "content" && req.method === "GET") {
      const [r, g] = await Promise.all([leer("data/rooms.json"), leer("data/gallery.json")]);
      return json({ rooms: r?.datos ?? null, gallery: g?.datos ?? null, bases: { rooms: r?.sha ?? null, gallery: g?.sha ?? null } });
    }

    /* ---- decoración navideña: se publica apenas se toca el botón ---- */
    if (ruta === "navidad") {
      const actual = await leer("data/navidad.json");
      if (req.method === "GET") return json({ activa: !!actual?.datos.activa });
      if (req.method === "PUT") {
        const activa = (await req.json().catch(() => ({}))).activa === true;
        if (!!actual?.datos.activa !== activa) {
          await gh(`${repo()}/contents/data/navidad.json`, "PUT", {
            message: `Panel: decoración navideña ${activa ? "activada" : "desactivada"}`,
            content: Buffer.from(JSON.stringify({ activa }) + "\n").toString("base64"),
            sha: actual?.sha,
            branch: rama(),
          });
        }
        return json({ activa });
      }
    }

    /* ---- subir foto: ya viene comprimida; se guarda como blob de Git, sin commit todavía ---- */
    if (ruta === "photo" && req.method === "POST") {
      const { data, thumb } = await req.json().catch(() => ({}));
      const g = aBuf(data, 3 * 1024 * 1024), m = aBuf(thumb, 600 * 1024);
      if (!g || !m) return json({ error: "Imagen no válida o demasiado pesada." }, 400);
      const base = `${Date.now().toString(36)}-${crypto.randomUUID()}`;
      const path = `uploads/${base}.${g.ext}`;
      const crear = (b) => gh(`${repo()}/git/blobs`, "POST", { content: b.toString("base64"), encoding: "base64" });
      const [a, c] = await Promise.all([crear(g.buf), crear(m.buf)]);
      return json({ url: "/" + path, path, sha: a.sha, thumbPath: mini(path), thumbSha: c.sha });
    }

    /* ---- guardar: UN solo commit con datos + fotos nuevas, y quita las fotos que ya no se usan ---- */
    if (ruta === "save" && req.method === "PUT") {
      const b = await req.json().catch(() => ({}));
      if ((b.rooms && !Array.isArray(b.rooms)) || (b.gallery && !Array.isArray(b.gallery))) return json({ error: "Datos inválidos." }, 400);
      const head = (await gh(`${repo()}/git/ref/heads/${rama()}`)).object.sha;
      const commit = await gh(`${repo()}/git/commits/${head}`);
      const [r0, g0] = await Promise.all([leer("data/rooms.json"), leer("data/gallery.json")]);
      if (b.rooms && (r0?.sha ?? null) !== (b.bases?.rooms ?? null)) return json({ error: "Las habitaciones se modificaron desde otro lugar. Recargá el panel para ver lo último." }, 409);
      if (b.gallery && (g0?.sha ?? null) !== (b.bases?.gallery ?? null)) return json({ error: "La galería se modificó desde otro lugar. Recargá el panel para ver lo último." }, 409);

      const r1 = b.rooms ? limpiar(b.rooms) : r0?.datos || [];
      const g1 = b.gallery ? limpiarGal(b.gallery) : g0?.datos || [];
      const vivas = rutas(usadas(r1, g1));
      const entradas = [], bases = {};
      const poner = (path, datos) => {
        const content = JSON.stringify(datos, null, 1) + "\n";
        entradas.push({ path, mode: "100644", type: "blob", content });
        return shaBlob(content);
      };
      if (b.rooms) bases.rooms = poner("data/rooms.json", r1);
      if (b.gallery) bases.gallery = poner("data/gallery.json", g1);

      let nuevas = 0;
      for (const f of Array.isArray(b.fotos) ? b.fotos : []) {
        if (!ARCHIVO.test(f.path || "") || !ARCHIVO.test(f.thumbPath || "") || !/^[a-f0-9]{40}$/.test(f.sha) || !/^[a-f0-9]{40}$/.test(f.thumbSha)) continue;
        if (!vivas.has(f.path)) continue; // subida pero no usada: no se guarda
        entradas.push({ path: f.path, mode: "100644", type: "blob", sha: f.sha }, { path: f.thumbPath, mode: "100644", type: "blob", sha: f.thumbSha });
        nuevas++;
      }
      // fotos de uploads/ que ya no usa ninguna habitación ni la galería
      const arbol = await gh(`${repo()}/git/trees/${commit.tree.sha}?recursive=1`);
      let borradas = 0;
      for (const e of arbol.tree) {
        if (e.type !== "blob" || !ARCHIVO.test(e.path)) continue;
        if (vivas.has(e.path.replace(/-m(\.\w+)$/, "$1"))) continue;
        entradas.push({ path: e.path, mode: "100644", type: "blob", sha: null });
        if (!/-m\.\w+$/.test(e.path)) borradas++;
      }
      if (!entradas.length) return json({ ok: true, bases, borradas: 0 });

      const partes = [b.rooms && "habitaciones", b.gallery && "galería", nuevas && `${nuevas} foto${nuevas > 1 ? "s" : ""} nueva${nuevas > 1 ? "s" : ""}`, borradas && `${borradas} foto${borradas > 1 ? "s" : ""} quitada${borradas > 1 ? "s" : ""}`].filter(Boolean);
      const tree = await gh(`${repo()}/git/trees`, "POST", { base_tree: commit.tree.sha, tree: entradas });
      const nuevo = await gh(`${repo()}/git/commits`, "POST", { message: `Panel: ${partes.join(", ") || "sin cambios"}`, tree: tree.sha, parents: [head] });
      try { await gh(`${repo()}/git/refs/heads/${rama()}`, "PATCH", { sha: nuevo.sha }); }
      catch (e) { if (e.gh === 422) return json({ error: "Se publicó otro cambio al mismo tiempo. Probá guardar de nuevo." }, 409); throw e; }
      return json({ ok: true, bases, borradas });
    }

    return json({ error: "No encontrado." }, 404);
  } catch (e) {
    console.error(e);
    if ([401, 403, 404].includes(e.gh)) return json({ error: "No se pudo acceder al repositorio. Revisá GITHUB_TOKEN, GITHUB_REPO y GITHUB_BRANCH en Netlify." }, 502);
    return json({ error: "Ocurrió un error al guardar. Probá de nuevo." }, 500);
  }
};

export const config = { path: "/api/*" };
