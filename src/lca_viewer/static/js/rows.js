// SPDX-FileCopyrightText: 2026 Adrien Burg and LCA Explorer contributors
// SPDX-License-Identifier: AGPL-3.0-or-later
// Rows of the tree as data (glossary 3.3, 3.4): columns, the default view, cut-off, sections, *Section by*, grouping of rows, others, frontier, row labels. No components.
import { count, fmtAmount, unit } from "./format.js";
import { loadSetting } from "./prefs.js";
import { groupColors } from "./colors.js";
import { CLASSIFICATION, fieldLabel, FLOW_FIELD_LABELS } from "./query.js";
import { PRESETS } from "./rules.js";
import { uncertaintyText } from "./uncertainty.js";
import { organizeFlows } from "./model-window.js";

export {
  COLUMNS, columnText, CUTOFF_DEFAULTS, CUTOFF_MODES, cutoffReason, cutoffValue, DEFAULT_COLUMNS, DEFAULT_CUTOFF,
  DEFAULT_RULE_LABELS, DEFAULT_START, DEFAULT_VIEW, defaultRules, defaultStart, defaultView, DISPLAYS, FLOW_TYPES, flowGrouping, flowRulesOf, flowTypeOf, frontier, groupingOf,
  hasDetails, inOthers, isFlowRow, labelKey, movable, NOT_CALCULABLE, oneGrouping, ORGANIZE, ORGANIZE_FLOWS, ORGANIZE_FLOWS_HINTS,
  ORGANIZE_HINTS, organizeLabel, organizing, ownerOf, pick, processGrouping, recordedFields, rowAmount, sectionOf, selectedProcessTotals,
  shareBasisOf, shareOf, shortLabel, splitRows, STEP_OPTIONS, TREE_OPTIONS, withLabels, withOrganize, withoutOthers
};

const movable = (r) => r.depth > 0 && r.kind !== "others";
// Rows with details: a window (processes, direct emissions, flows) or a members panel (bundles)
const hasDetails = (r) => ["others", "merged", "group", "flow"].includes(r.kind) || !!r.meta;
// Key of a row's custom name: a process or a flow is renamed wherever it appears (by
// activity / flow), a merged or group row where it is; null: cannot be renamed
function labelKey(r) {
  if (r.kind === "process" && r.meta) return `p:${r.meta.index}`;
  if (r.kind === "flow") return `f:${r.flow.index}`;
  if (r.kind === "merged" || r.kind === "group") return `r:${r.id}`;
  return null;
}
// Rows with their custom name (``custom``), others rows' members included
function withLabels(rows, labels) {
  if (!Object.keys(labels).length) return rows;
  return rows.map((r) => {
    const custom = labelKey(r) && labels[labelKey(r)];
    const members = r.members && withLabels(r.members, labels);
    return custom || members ? { ...r, custom: custom || undefined, members: members || r.members } : r;
  });
}
// The row whose children a row is: its parent, or for a row shown inside an expanded
// others row, that row's parent (scope of merges and group rules)
const ownerOf = (r) => (r.parent?.endsWith("/rest") ? r.parent.slice(0, -"/rest".length) : r.parent);
// Shown inside an expanded others row: it can be pinned (taken out of others) rather than moved there
const inOthers = (r) => !!r.parent?.endsWith("/rest");
// Share of a row in the tree: of the total score, or of its parent row (the cut-off
// basis switch, "total | parent")
function shareOf(r, byId, rootImpact, basis) {
  const reference = basis === "parent" && r.parent != null ? byId.get(r.parent)?.impacts[0] : rootImpact;
  return reference ? r.impacts[0] / reference : 0;
}
// Cut-off modes (the menu next to the cut-off number). The number is a share in percent,
// except for "top" where it is a count of rows. Shares are shown of the total only for "total".
const CUTOFF_MODES = {
  total: { label: "of total", unit: "%", hint: "Smallest rows, as a share of the total" },
  parent: { label: "of parent", unit: "%", hint: "Smallest rows, as a share of their parent" },
  cumulative: { label: "cumulative", unit: "%", hint: "Largest rows, until this share of the parent" },
  top: { label: "largest", unit: "rows", hint: "This many largest rows" },
};
const CUTOFF_DEFAULTS = { total: 1, parent: 1, cumulative: 90, top: 5 };
const cutoffValue = (value, basis) => (basis === "top" ? value : value / 100);
const shareBasisOf = (basis) => (basis === "total" ? "total" : "parent");
// The reason in the others window, after "N" (N rows are in others because of the cut-off)
const cutoffReason = (value, basis) => ({
  total: `in the bottom ${value} % of the total`,
  parent: `in the bottom ${value} % of their parent`,
  cumulative: `after the largest rows reaching ${value} % of their parent`,
  top: `beyond the ${value} largest`,
})[basis];
// Colour mode "type" (``view.colorBy``): a row is coloured by the kind of exchange it stands for
const FLOW_TYPES = {
  product: { label: "Product", hint: "The process itself: its reference product, an output", color: "hsl(270 45% 58%)" },
  technosphere: { label: "Technosphere input", hint: "Input from another process", color: "hsl(212 65% 52%)" },
  waste: { label: "Waste", hint: "Output to treatment: the waste of the process above, treated by this one", color: "hsl(32 85% 50%)" },
  avoided: { label: "Avoided product", hint: "Negative input from another process: a product the process above replaces (substitution, as in consequential databases)", color: "hsl(320 50% 55%)" },
  resource: { label: "Resource", hint: "Input from nature (biosphere)", color: "hsl(135 45% 42%)" },
  emission: { label: "Emission", hint: "Output to nature (biosphere)", color: "hsl(2 65% 52%)" },
  direct: { label: "Direct", hint: "Direct emissions row: the exchanges with nature of the process above", color: "hsl(178 50% 38%)" },
};
// Columns of the list after the process (right-click the headers to choose); ``exchange``: what the exchange of the row
// says: supplying a process, in the dataset of the process above it; emitting a flow, in the dataset of its emitter
// Why a process has no score: of a database whose technosphere is not square (``calculable`` false in its metadata)
const NOT_CALCULABLE = "Not calculable: its database's technosphere is not square (multi-output processes not allocated, products made by several processes), so it has no supply chain to solve. Its exchanges and its direct impacts are there.";
const COLUMNS = [
  { id: "amount", label: "Amount", width: 130 },
  { id: "impact", label: "Impact", width: 90 },
  { id: "direct", label: "Direct", width: 90, hint: "Direct impact of the process of the row: its own exchanges with nature (one column of B), for the amount of the row, its supply chain left out; also for a process that is not calculable" },
  { id: "share", label: "Share", width: 150 },
  { id: "comment", label: "Comment", width: 260, exchange: true, hint: "Comment on the exchange of the row: supplying a process (in the dataset of the process above it) or emitting a flow (in the dataset of the process emitting it); i: all of it" },
  { id: "uncertainty", label: "Uncertainty", width: 230, exchange: true, hint: "Uncertainty distribution recorded on the exchange (c: with the pedigree and the rest)",
    text: (r) => (r.exchanges || []).map(uncertaintyText).filter(Boolean).join("; ") },
  { id: "pedigree", label: "Pedigree", width: 110, exchange: true, hint: "Pedigree scores of the exchange: reliability, completeness, time, geography, technology",
    text: (r) => (r.exchanges || []).map((e) => e.pedigree && Object.values(e.pedigree).join(",")).filter(Boolean).join("; ") },
  { id: "formula", label: "Formula", width: 160, exchange: true, hint: "Formula of the amount, as recorded",
    text: (r) => (r.exchanges || []).map((e) => e.formula).filter(Boolean).join("; ") },
  { id: "variable", label: "Variable name", width: 130, exchange: true, hint: "Variable name of the exchange, as recorded",
    text: (r) => (r.exchanges || []).map((e) => e["variable name"]).filter(Boolean).join("; ") },
];
const DEFAULT_COLUMNS = ["amount", "impact", "share"];
// First start (nothing kept in the browser yet): the plain reading of a product system, and anything more complex one click
// away for whoever wants it. A tab shows a list with three columns (Comment, Uncertainty… in the columns menu), the rows
// all shown (no cut-off), nothing grouped, full names, no colours, the direct emissions organised by compartment. The page: the left sidebar (processes,
// methods, rules) closed, a tab's window on its Explore panel (see FIRST_PANELS). Once the user
// changes one of them, theirs is kept instead.
const DEFAULT_VIEW_COLUMNS = DEFAULT_COLUMNS;
const DEFAULT_CUTOFF = 0;
// The options of a tab's view, with their defaults: the preferences, the view files and the tabs' kept state follow this
// list (a switch is kept as "1"/"0", a list as JSON, a text as it is)
const DEFAULT_VIEW = {
  naming: "full", organize: "none", organizeFlows: "compartment", hideOthers: false, groupProducts: false, groupByRules: false, groupSubstance: false,
  groupCompartment: false, groupSubcompartment: false, groupFields: [], collapseSingletons: false, groupFlows: true, groupColors: false, colorBy: "group",
  columns: DEFAULT_VIEW_COLUMNS,
};
// The displays of a tab's tree (``display``): [key, label, hint]
const DISPLAYS = [["list", "List", "Table"], ["graph", "Graph", "Boxes"], ["sankey", "Sankey", "Bands"]];
// What a new tab starts with besides its view options: the display and the cut-off
const DEFAULT_START = { display: "list", cutoff: DEFAULT_CUTOFF, cutoffBasis: "parent" };
// The default view of a new tab (Settings › View options): the view options saved there over DEFAULT_VIEW; and its
// display and cut-off (``defaultStart``), over DEFAULT_START. A value that does not read is the built-in one.
function defaultView() {
  const saved = loadSetting("view", {});
  const view = { ...DEFAULT_VIEW, ...pick(saved, Object.keys(DEFAULT_VIEW).filter((k) => k !== "naming")) };
  view.columns = Array.isArray(view.columns) ? COLUMNS.map((c) => c.id).filter((id) => view.columns.includes(id)) : DEFAULT_VIEW_COLUMNS;
  return oneGrouping(view);
}
function defaultStart() {
  const saved = loadSetting("view", {});
  return {
    display: DISPLAYS.some(([k]) => k === saved.display) ? saved.display : DEFAULT_START.display,
    cutoff: Number.isFinite(+saved.cutoff) && +saved.cutoff > 0 ? +saved.cutoff : DEFAULT_START.cutoff,
    cutoffBasis: saved.cutoffBasis in CUTOFF_MODES ? saved.cutoffBasis : DEFAULT_START.cutoffBasis,
  };
}
// The options the rows of a tree depend on (sent to /api/rows): kept with each tab, for the comparison of the tabs' trees
const TREE_OPTIONS = ["groupProducts", "groupByRules", "groupSubstance", "groupCompartment", "groupSubcompartment", "groupFields", "collapseSingletons", "groupFlows"];
// The view options that are steps of a tree (the *Steps* panel): kept with each tab, and never taken from another
const STEP_OPTIONS = [...TREE_OPTIONS, "hideOthers", "organize", "organizeFlows", "groupColors", "colorBy"];
const pick = (object, keys) => Object.fromEntries(keys.filter((k) => k in object).map((k) => [k, object[k]]));
// The rules a workspace starts with (unless Settings › Rules says otherwise: ``defaultRuleSet``)
const DEFAULT_RULE_LABELS = ["Transport", "Electricity", "Heat & fuels", "Infrastructure", "Waste treatment"];
const defaultRules = () => DEFAULT_RULE_LABELS.map((label) => ({ scope: "*", ...PRESETS.find((q) => q.label === label).rule }));
const columnText = (c, r) => (c.text ? c.text(r) : r[c.id]) || "";
// The type of a row (a key of FLOW_TYPES); none for an others row. A group or merged row takes the type of its first member.
function flowTypeOf(r) {
  if (r.kind === "others") return null;
  if (r.kind === "direct") return "direct";
  if (r.kind === "flow") return r.flow.resource ? "resource" : "emission";  // natural resources are inputs, emissions outputs
  if (r.depth === 0) return "product";
  const part = r.parts?.[0];
  if (part?.flow !== undefined) return part.resource ? "resource" : "emission";
  if (r.kind === "process" ? r.waste : part?.waste) return "waste";
  // a negative input of a product (not a waste): an avoided product
  return (r.kind === "process" ? r.amount : part ? part.amount : r.amount) < 0 ? "avoided" : "technosphere";
}
// Section by: below each row, its rows in sections, the list showing a heading for each; nothing is summed or hidden
// (Group by makes rows). One choice for the rows below a process (``view.organize``) and one for the elementary flows of
// a direct emissions row (``view.organizeFlows``), "none" for neither. *Type*: the sections of the form of a new process
// (and the flow type colours), in that order; the others are in the order of their largest row. The others rows come
// last, with no heading.
const ORGANIZE = { type: "Type", location: "Location", activity_type: "Activity type" };
// The fields of the processes that Section by and Color by offer besides the location: those of ``fields`` (the fields
// of the database open: it offers only what its processes record)
const recordedFields = (fields) => (fields || []).filter((f) => ["activity_type", "isic_division", "cpc_section"].includes(f)
  || f.startsWith(CLASSIFICATION));
const capitalized = (text) => `${text.charAt(0).toUpperCase()}${text.slice(1)}`;
const organizeLabel = (f) => ORGANIZE[f] || capitalized(fieldLabel(f, false));
const ORGANIZE_HINTS = { type: "Sections by exchange type: inputs from technosphere, direct emissions, waste…", location: "Sections by location",
  activity_type: "Sections by activity type (market, production…)" };
const ORGANIZE_FLOWS = { compartment: "Compartment", subcompartment: "Subcompartment", type: "Type" };
const ORGANIZE_FLOWS_HINTS = { compartment: "Direct emissions in sections by compartment: air, water, soil, natural resource",
  subcompartment: "Direct emissions in sections by compartment and subcompartment", type: "Direct emissions in sections: inputs from nature, emissions" };
const SPLIT_SECTIONS = [
  ["technosphere", "Inputs from technosphere"], ["resource", "Inputs from nature"], ["emission", "Emissions"],
  ["direct", "Direct emissions"], ["waste", "Waste to treatment"], ["avoided", "Avoided products"],
];
const SECTION_LABELS = Object.fromEntries(SPLIT_SECTIONS);
const SECTION_RANK = { ...Object.fromEntries(SPLIT_SECTIONS.map(([key], i) => [key, i])), rest: SPLIT_SECTIONS.length };  // the others rows last, with no heading of their own
// A row of elementary flows: a flow, or a group of them (below a direct emissions row)
const isFlowRow = (r) => r.kind === "flow" || r.parts?.[0]?.flow !== undefined;
// The section of a row, as the options organise it: { key, label } (key "others": an others row), none when not organised
function sectionOf(r, view) {
  if (r.kind === "others") return { key: "others", label: null };
  const flows = isFlowRow(r);
  const by = flows ? view.organizeFlows : view.organize;
  if (!by || by === "none" || r.depth === 0) return null;
  if (by === groupingOf(view)[flows ? "flows" : "processes"]) return null;  // grouped by it already: a heading per group row says nothing more
  if (by === "type") { const type = flowTypeOf(r); return { key: type, label: SECTION_LABELS[type] }; }
  if (!flows && r.kind === "direct") return { key: "direct", label: SECTION_LABELS.direct };
  const first = flows ? r.flow || r.parts[0] : r.meta || r.parts?.[0] || r.metas?.[0] || {};
  const value = by === "subcompartment" ? [first.compartment, first.subcompartment || "unspecified"].filter(Boolean).join(" · ")
    : (by === "location" && r.kind === "process" ? r.location : null) ?? first[by];
  const text = value || `no ${flows ? FLOW_FIELD_LABELS[by] || by : fieldLabel(by, false)}`;
  return { key: `${by}:${text}`, label: text };
}
const organizing = (view) => (view.organize && view.organize !== "none") || (view.organizeFlows && view.organizeFlows !== "none");
// The groups of the flows of a direct emissions row asked for by the options of the view (Group by substance, by
// compartment): rules on the elementary flows, applied after the others
const flowRulesOf = (view) => [
  ...(view.groupSubstance ? [{ by: "name", target: "flows", scope: "*", plain: true }] : []),
  ...(view.groupCompartment ? [{ by: "compartment", target: "flows", scope: "*", plain: true }] : []),
  ...(view.groupSubcompartment ? [{ by: "subcompartment", target: "flows", scope: "*", plain: true }] : []),
  // the fields of the By... menu: groups of processes by their location, activity type...
  ...(view.groupFields || []).map((by) => ({ by, scope: "*", plain: true })),
];
// Group by: the one grouping of the processes ("product", a field of the By… menu, or null) and of the flows ("name",
// "compartment", "subcompartment", or null) a view applies. A view saved when several could be chosen applies the first
// the server tries (the fields before the product; substance, compartment, subcompartment): ``oneGrouping`` keeps it.
function groupingOf(view) {
  const fields = view.groupFields || [];
  return {
    processes: fields[0] ?? (view.groupProducts ? "product" : null),
    flows: view.groupSubstance ? "name" : view.groupCompartment ? "compartment" : view.groupSubcompartment ? "subcompartment" : null,
  };
}
const processGrouping = (k) => ({ groupProducts: k === "product", groupFields: k && k !== "product" ? [k] : [] });
const flowGrouping = (k) => ({ groupSubstance: k === "name", groupCompartment: k === "compartment", groupSubcompartment: k === "subcompartment" });
const oneGrouping = (view) => { const g = groupingOf(view); return { ...view, ...processGrouping(g.processes), ...flowGrouping(g.flows) }; };
// Views kept before Section by: *Split by type* organised the rows by type
const withOrganize = (view, kept) => (kept.splitByType && !("organize" in kept) ? { ...view, organize: "type", organizeFlows: "type" } : view);
// Hide others: the others rows and what an expanded one shows below it (its members, and their own rows). The rows are
// in display order, so what is below a row is what follows it, deeper.
function withoutOthers(rows) {
  const out = [];
  let below = null;  // depth of the others row whose rows are being skipped
  for (const r of rows) {
    if (below !== null && r.depth > below) continue;
    below = r.kind === "others" ? r.depth : null;
    if (below === null) out.push(r);
  }
  return out;
}
// The rows with the rows below each row ordered by section (the order inside a section is kept): the sections of a type
// in their order, the others in the order of their first row (the rows come largest first)
function splitRows(rows, view) {
  const below = new Map();
  for (const r of rows) {
    if (!below.has(r.parent)) below.set(r.parent, []);
    below.get(r.parent).push(r);
  }
  const out = [];
  const place = (r) => {
    out.push(r);
    const first = new Map();
    const rank = (c) => {
      const section = sectionOf(c, view);
      if (!section) return 0;
      if (section.key === "others") return 2e9;
      if (section.key === "direct" && view.organize !== "type") return 1e9;  // by location…: the direct emissions after the processes
      if (section.key in SECTION_RANK) return SECTION_RANK[section.key];
      if (!first.has(section.key)) first.set(section.key, SPLIT_SECTIONS.length + first.size);
      return first.get(section.key);
    };
    (below.get(r.id) || []).map((c) => [rank(c), c]).sort((a, b) => a[0] - b[0]).forEach(([, c]) => place(c));
  };
  rows.filter((r) => r.parent == null || !rows.some((q) => q.id === r.parent)).forEach(place);
  return out;
}
// Amount column of a row: product supplied, waste treated, or elementary flow emitted
function rowAmount(r) {
  if (r.kind === "merged" || r.kind === "group" || r.kind === "flow") return r.unit ? `${fmtAmount(r.amount)} ${unit(r.unit)}` : "";
  if (r.kind !== "process") return "";
  return r.waste ? `${fmtAmount(-r.amount)} ${unit(r.unit)} treated` : `${fmtAmount(r.amount)} ${unit(r.unit)}`;
}
// Rows made of processes: a process, a merged process, a group of processes (not of flows)
const ofProcesses = (r) => r.kind === "process" || r.kind === "merged" || (r.kind === "group" && !!r.products);
// Status bar totals of the selected processes, merged processes and groups of processes
// included (a group or merged row counts its member processes): amounts per unit (waste as
// treated, as in the Amount column; units are not added together) and the summed impact. A row
// inside another selected row is left out: its impact is already in that row's cumulative one.
function selectedProcessTotals(byId, selection) {
  const inSelectedRow = (r) => {
    for (let p = byId.get(r.parent); p; p = byId.get(p.parent)) if (ofProcesses(p) && selection.has(p.id)) return true;
    return false;
  };
  const counted = [...selection].map((id) => byId.get(id))
    .filter((r) => r && ofProcesses(r) && !inSelectedRow(r));
  const amounts = new Map();
  let count = 0;
  for (const r of counted) {
    for (const p of r.parts || [r]) {
      const key = p.waste ? `${unit(p.unit)} treated` : unit(p.unit);
      amounts.set(key, (amounts.get(key) || 0) + (p.waste ? -p.amount : p.amount));
      count++;
    }
  }
  return {
    count,
    amounts: [...amounts].map(([u, n]) => `${fmtAmount(n)} ${u}`).join(" + "),
    // none when one has none (a process that is not calculable)
    impact: counted.some((r) => r.impacts[0] == null) ? null : counted.reduce((sum, r) => sum + r.impacts[0], 0),
  };
}

function shortLabel(row, byId) {
  if (row.custom) return row.custom;
  if (row.kind === "direct") {
    const parent = byId.get(row.parent);
    return `direct: ${parent ? shortLabel(parent, byId) : ""}`;
  }
  if (row.kind === "process") {
    const [, name, location] = row.label.split(" | ");
    return `${name} (${location})`;
  }
  if (row.kind === "others") {
    const parent = byId.get(row.parent);
    return `others under ${parent ? shortLabel(parent, byId) : ""}`;
  }
  return row.label;
}

function frontier(rows) {
  return rows.filter((r) => !(r.expandable && r.expanded));
}
