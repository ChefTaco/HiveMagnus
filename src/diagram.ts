import { projects, type ProjectId } from "./content";
import { icon, iconPaths } from "./icons";

// The architecture, drawn twice from the same labels: an SVG diagram for wide screens and a stacked
// map of buttons for narrow ones. CSS shows one of them; both select a product for the detail panel.
// The page's CSP allows no inline styles, so the SVG is styled by classes in style.css.

const label: Record<ProjectId, string> = {
  hive: "signed releases · upgrades · backups",
  hivexui: "the browser UI · no backend",
  oathweave: "sign-in · scoped tokens",
  hivemem: "long-term memory",
  hiveskills: "reviewed skills",
  emberfold: "context fitting",
  emberpath: "one model endpoint",
  magnus: "fleet · hosts",
  ardentstudio: "team projects",
  embermend: "remediation",
  cindertrace: "security cases",
  chattermost: "chat",
  ardent: "runtime · tasks · tools",
  lucent: "cognition",
};
// Ardent Project Studio is "Studio" where space is short, as in HiveXUI's own navigation.
const shortName = (id: ProjectId) => (id === "ardentstudio" ? "Studio" : projects[id].name);

const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

function node(id: ProjectId, x: number, y: number, width: number, height = 56) {
  return `<g class="dg-node atlas-node project-${id}" data-project="${id}" role="button" tabindex="0" aria-pressed="false" aria-label="${escape(`${projects[id].name}: ${projects[id].job}`)}">
    <rect class="dg-box" x="${x}" y="${y}" width="${width}" height="${height}" rx="7"/>
    <rect class="dg-accent" x="${x}" y="${y + 10}" width="3" height="${height - 20}" rx="1.5"/>
    <svg class="dg-icon" x="${x + 13}" y="${y + height / 2 - 9}" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">${iconPaths(id)}</svg>
    <text class="dg-name" x="${x + 40}" y="${y + height / 2 - 3}">${shortName(id)}</text>
    <text class="dg-sub" x="${x + 40}" y="${y + height / 2 + 14}">${label[id]}</text>
  </g>`;
}
function fixed(name: string, sub: string, x: number, y: number, width: number, height = 56) {
  return `<g class="dg-fixed"><rect class="dg-box" x="${x}" y="${y}" width="${width}" height="${height}" rx="7"/><text class="dg-name" x="${x + 14}" y="${y + height / 2 - 3}">${name}</text><text class="dg-sub" x="${x + 14}" y="${y + height / 2 + 14}">${sub}</text></g>`;
}
const pill = (text: string, x: number, y: number, width: number) =>
  `<g class="dg-pill"><rect x="${x}" y="${y}" width="${width}" height="32" rx="16"/><text x="${x + width / 2}" y="${y + 20}" text-anchor="middle">${text}</text></g>`;
const edge = (d: string) => `<path class="dg-edge" d="${d}" marker-end="url(#dg-arrow)"/>`;

/** Wide screens: who talks to whom, and what is yours rather than Hive's. */
function architectureSvg() {
  return `<svg class="dg" viewBox="0 0 960 690" role="group" aria-labelledby="dg-title dg-desc">
    <title id="dg-title">How the stack fits together</title>
    <desc id="dg-desc">People and API clients reach one HTTPS ingress. Behind it, HiveXUI signs in through Oathweave and calls each product's own API. Magnus manages fleet hosts, where Ardent agents run with the optional Lucent extension. Emberpath routes model requests to inference you run outside Hive.</desc>
    <defs><marker id="dg-arrow" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="dg-arrowhead" d="M1 1 9 5 1 9z"/></marker></defs>

    <g class="dg-actor"><rect x="330" y="14" width="200" height="48" rx="24"/><text class="dg-name" x="430" y="35" text-anchor="middle">You, in a browser</text><text class="dg-sub" x="430" y="51" text-anchor="middle">one address, one sign-in</text></g>
    <g class="dg-actor"><rect x="600" y="14" width="200" height="48" rx="24"/><text class="dg-name" x="700" y="35" text-anchor="middle">Agents and apps</text><text class="dg-sub" x="700" y="51" text-anchor="middle">OpenAI-compatible clients</text></g>

    <rect class="dg-boundary" x="20" y="96" width="920" height="366" rx="12"/>
    ${edge("M430 62V134")}${edge("M700 62V134")}
    ${node("hive", 36, 73, 262, 46)}

    <g class="dg-ingress"><rect x="40" y="136" width="860" height="28" rx="5"/><text x="470" y="155" text-anchor="middle">HTTPS INGRESS · ONE ENTRY POINT</text></g>
    ${edge("M165 164V184")}
    ${node("hivexui", 40, 186, 250)}
    ${edge("M290 214H328")}
    ${node("oathweave", 330, 186, 250)}
    ${fixed("Hive Registry", "what this installation runs", 620, 186, 280)}

    ${edge("M165 242V290")}
    <text class="dg-flow" x="180" y="270">EVERY CALL GOES TO THE OWNING PRODUCT'S API, WITH YOUR TOKEN</text>
    <text class="dg-layer" x="900" y="282" text-anchor="end">WHAT AN AGENT NEEDS</text>
    ${node("hivemem", 40, 292, 207.5)}${node("hiveskills", 257.5, 292, 207.5)}${node("emberfold", 475, 292, 207.5)}${node("emberpath", 692.5, 292, 207.5)}

    <text class="dg-layer" x="900" y="376" text-anchor="end">RUN IT AND KEEP IT SAFE</text>
    ${node("magnus", 40, 386, 164)}${node("ardentstudio", 214, 386, 164)}${node("embermend", 388, 386, 164)}${node("cindertrace", 562, 386, 164)}${node("chattermost", 736, 386, 164)}

    <rect class="dg-yours" x="20" y="500" width="600" height="170" rx="12"/>
    <text class="dg-layer" x="600" y="526" text-anchor="end">YOUR FLEET HOSTS</text>
    ${edge("M124 442V558")}
    <text class="dg-flow" x="136" y="485">ENROLLS · JOBS · ROLLOUTS</text>
    ${edge("M335 560V464")}
    <text class="dg-flow" x="347" y="485">MODELS · MEMORY · SKILLS · CHAT</text>
    ${fixed("Magnus host agent", "enrolls once, keeps its key", 40, 560, 170)}
    ${edge("M210 588H248")}
    ${node("ardent", 250, 560, 170)}
    ${edge("M460 588H422")}
    ${node("lucent", 460, 560, 140)}
    <text class="dg-note" x="250" y="642">bundles the Emberfold library</text>
    <text class="dg-note" x="460" y="642">optional · starts off</text>

    <rect class="dg-yours" x="660" y="500" width="280" height="170" rx="12"/>
    <text class="dg-layer" x="680" y="526">YOUR MODELS · OUTSIDE HIVE</text>
    ${edge("M900 320H920V498")}
    <text class="dg-flow" x="908" y="485" text-anchor="end">ROUTES /V1 REQUESTS</text>
    ${pill("Hosted APIs", 680, 544, 116)}${pill("Ollama", 806, 544, 114)}${pill("llama.cpp", 680, 586, 116)}${pill("vLLM", 806, 586, 114)}
    <text class="dg-note" x="680" y="648">Verified by Hive, never installed by it</text>
  </svg>`;
}

const button = (id: ProjectId, text: string) =>
  `<button type="button" class="atlas-node project-${id}" data-project="${id}" aria-pressed="false">${icon(id)}<span><strong>${projects[id].name}</strong><small>${text}</small></span></button>`;

/** Narrow screens: the same layers, top to bottom. */
function architectureMap() {
  return `<div class="atlas-map">
    <div class="architecture-layer"><span class="layer-label">INSTALL &amp; RECOVER</span>${button("hive", "Signed releases · upgrades · backups")}</div>
    <div class="architecture-flow" aria-hidden="true">↓ <span>ONE HTTPS ENTRY POINT</span></div>
    <div class="architecture-layer"><span class="layer-label">BROWSER UI &amp; IDENTITY</span><div class="node-grid">${button("hivexui", "The browser UI")}${button("oathweave", "Sign-in &amp; scoped tokens")}</div></div>
    <div class="architecture-flow" aria-hidden="true">↓ <span>EACH PRODUCT’S OWN API</span></div>
    <div class="architecture-layer"><span class="layer-label">WHAT AN AGENT NEEDS</span><div class="node-grid">${button("emberpath", "One model endpoint")}${button("hivemem", "Long-term memory")}${button("hiveskills", "Reviewed skills")}${button("emberfold", "Context fitting")}</div></div>
    <div class="architecture-layer"><span class="layer-label">RUN IT AND KEEP IT SAFE</span><div class="node-grid">${button("magnus", "Fleet &amp; hosts")}${button("ardentstudio", "Team projects")}${button("embermend", "Remediation")}${button("cindertrace", "Security cases")}${button("chattermost", "Chat")}</div></div>
    <div class="architecture-flow" aria-hidden="true">↓ <span>MAGNUS ENROLLS HOSTS AND MANAGES AGENTS</span></div>
    <div class="architecture-layer is-yours"><span class="layer-label">YOUR FLEET HOSTS</span><div class="node-grid">${button("ardent", "Runtime · bundles Emberfold")}${button("lucent", "Optional cognition extension")}</div></div>
    <div class="architecture-layer is-yours"><span class="layer-label">YOUR MODELS · OUTSIDE HIVE</span><p>Emberpath routes to hosted APIs, Ollama, llama.cpp or vLLM. Hive verifies the endpoints and never installs a model.</p></div>
  </div>`;
}

export const architecture = () =>
  `<div class="atlas-figure"><div class="atlas-diagram">${architectureSvg()}</div>${architectureMap()}<p class="atlas-legend">Solid boxes are installed by Hive. Dashed areas are yours: the hosts Magnus manages and the models you run. Select a product to see what it does and what it connects to.</p></div>`;
