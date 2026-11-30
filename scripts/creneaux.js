// Calcule les créneaux libres d'AUJOURD'HUI et écrit creneaux.js, que l'écran du salon charge (JSONP).
// Source : la fonction publique creneaux_pris() de la base de l'appli de réservation (aucune donnée cliente).
// Lancé toutes les 10 minutes par GitHub Actions (voir .github/workflows/creneaux.yml).
const fs = require("fs"), path = require("path");

const SUPA_URL = "https://wutzsohnppggdldaielm.supabase.co";
const SUPA_KEY = "sb_publishable_9Dihfybbph3j4UCx3CFUQw_9cgIWOUE"; // clé publique, faite pour être visible
const PAS = 30;        // un créneau proposé toutes les 30 minutes
const DUREE = 30;      // durée minimale d'une prestation pour qu'un créneau soit « libre »
// Mêmes horaires que l'appli de réservation (jour : 0 = dimanche … 6 = samedi, en minutes depuis minuit).
const STAFF = [
  { id: "soizic",    univers: "Coiffure",   horaires: { 1: [540, 960], 4: [540, 960], 5: [540, 1110], 6: [480, 990] } },
  { id: "angelique", univers: "Esthétique", horaires: { 2: [540, 1080], 3: [540, 1080], 4: [540, 1080], 5: [540, 1080], 6: [540, 960] } },
];

function paris() {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit" })
    .formatToParts(new Date()).map((x) => [x.type, x.value]));
  const date = `${p.year}-${p.month}-${p.day}`;
  return { date, jour: new Date(date + "T12:00:00Z").getUTCDay() };
}
const hm = (m) => String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");

async function main() {
  const { date, jour } = paris();
  const r = await fetch(SUPA_URL + "/rest/v1/rpc/creneaux_pris", { method: "POST", headers: { apikey: SUPA_KEY, "Content-Type": "application/json" }, body: "{}" });
  if (!r.ok) throw new Error("lecture impossible : " + r.status);
  const pris = (await r.json()).filter((b) => b.date === date && b.statut !== "annule");
  const out = [];
  for (const s of STAFF) {
    const h = s.horaires[jour]; if (!h) continue;
    const occ = pris.filter((b) => b.staff === s.id).map((b) => [b.debut, b.debut + b.duree]);
    for (let t = h[0]; t + DUREE <= h[1]; t += PAS) {
      if (!occ.some((o) => t < o[1] && t + DUREE > o[0])) out.push({ m: t, h: hm(t), u: s.univers });
    }
  }
  out.sort((a, b) => a.m - b.m);
  const contenu = "afficherCreneaux(" + JSON.stringify({ date, creneaux: out.map(({ h, u }) => ({ h, u })) }) + ");\n";
  const f = path.join(__dirname, "..", "creneaux.js");
  if (!fs.existsSync(f) || fs.readFileSync(f, "utf8") !== contenu) fs.writeFileSync(f, contenu);
  console.log(date + " : " + out.length + " créneaux libres");
}
main().catch((e) => { console.error(e.message); process.exit(1); });
