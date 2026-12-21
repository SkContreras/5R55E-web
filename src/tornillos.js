import { boltColors, boltPlanURL, boltPositions, valveOutline } from "./datos.js";

let boltElement = (i) => document.getElementById(i),
  boltColor = (i) => "#" + boltColors[i].toString(16).padStart(6, "0");
function initBoltPlan(i, e, t) {
  let n = (h) => i.find((u) => u.mapIndex === h),
    s = boltPositions
      .map(
        (h) =>
          '<g role="button" tabindex="0" aria-label="Tornillo ' +
          h.index +
          " de " +
          h.mm +
          ' mm" data-index="' +
          h.index +
          '" transform="translate(' +
          h.u +
          " " +
          h.v +
          ')"><circle r="13.3" fill="' +
          boltColor(h.mm) +
          '"/><text y="4.4">' +
          h.index +
          "</text></g>",
      )
      .join(""),
    r = valveOutline.map(([h, u]) => h / 0.01218 + 384 + "," + (402 - u / 0.01145)).join(" ");
  ((boltElement("drawing").innerHTML =
    '<polygon points="' +
    r +
    '" stroke="#8b9fb2" fill="#2b3b4a" stroke-width="2"/><rect x="511" y="411" width="122" height="122" rx="11" stroke="#91a8bd" fill="#314456"/><circle cx="572" cy="472" r="46" fill="#172534" stroke="#75899a" stroke-width="5"/><path d="M139 318H448V301H605V391H494V448H448V493H272V514H143M142 390H312V360H178M167 428H312V408H415V391H467M170 460H221V485H344V518H430V466H398M518 335H603V369H528Z" fill="none" stroke="#52677a" stroke-width="5" stroke-linejoin="round"/>' +
    [184, 226, 287, 334, 436, 477]
      .map(
        (h, u) =>
          '<rect x="' +
          (h - 15) +
          '" y="' +
          (u < 4 ? 235 : 521) +
          '" width="31" height="43" rx="5" fill="#65788b"/><text x="' +
          h +
          '" y="' +
          (u < 4 ? 225 : 579) +
          '" class="terminal">' +
          ["TCC", "SSD", "SSB", "EPC", "SSC", "SSA"][u] +
          "</text>",
      )
      .join("") +
    '<text x="570" y="469" class="terminal">Baja y</text><text x="570" y="484" class="terminal">reversa</text>' +
    s),
    (boltElement("boltKey").innerHTML = Object.keys(boltColors)
      .map(
        (h) =>
          '<button data-mm="' +
          h +
          '"><b style="color:' +
          boltColor(h) +
          '">\u25CF</b> ' +
          h +
          " mm <small>× " +
          boltPositions.filter((u) => u.mm === +h).length +
          "</small></button>",
      )
      .join("")));
  let a = 1,
    o = 0;
  function l() {
    let h = boltPositions[a - 1],
      u = n(a);
    boltElement("chosen").innerHTML =
      '<b style="color:' +
      boltColor(h.mm) +
      '">#' +
      a +
      " · M6 × " +
      h.mm +
      " mm</b>\u3000" +
      u.ref +
      "<br>" +
      u.n.split(" · ")[0];
    for (let d of boltElement("drawing").querySelectorAll("g")) {
      let f = +d.dataset.index;
      (d.classList.toggle("focused", f === a),
        (d.style.opacity = !o || o === boltPositions[f - 1].mm ? "1" : ".14"));
    }
    for (let d of boltElement("boltKey").children) d.classList.toggle("selected", +d.dataset.mm === o);
  }
  function c(h) {
    let u = h.target.closest("g[data-index]");
    u && ((a = Number(u.dataset.index)), o !== boltPositions[a - 1].mm && (o = 0), l());
  }
  ((boltElement("drawing").onclick = c),
    (boltElement("drawing").onkeydown = (h) => {
      ["Enter", " "].includes(h.key) && (h.preventDefault(), c(h));
    }),
    (boltElement("boltKey").onclick = (h) => {
      let u = +h.target.closest("button")?.dataset.mm;
      u && ((o = o === u ? 0 : u), (a = boltPositions.find((d) => d.mm === u).index), l());
    }),
    (boltElement("plot").onclick = () => {
      ((a = t()?.mapIndex || 1), (o = 0), l(), boltElement("boltDialog").showModal());
    }),
    (boltElement("goToBolt").onclick = () => {
      (boltElement("boltDialog").close(), e(n(a)));
    }),
    (boltElement("original").href = boltPlanURL),
    (boltElement("closePlot").onclick = () => boltElement("boltDialog").close()));
}

export { initBoltPlan };
