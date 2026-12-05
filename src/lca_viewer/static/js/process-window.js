// SPDX-FileCopyrightText: 2026 Adrien Burg and LCA Explorer contributors
// SPDX-License-Identifier: AGPL-3.0-or-later
// The process window (glossary 1.3): its panels; `ProcessRow`; the dataset window (the *Information* panel is information.js's).
import { Fragment } from "preact";
import { useContext, useEffect, useRef, useState } from "preact/hooks";
import { html } from "./html.js";
import { exchangesStamp, request } from "./api.js";
import { count, fmtAmount, pct, unit } from "./format.js";
import { dragProcess, EditorContext, PicksContext, TabUseContext, WindowsContext } from "./state.js";
import { methodLabel, processCell, processHeaderLine, processLabel, processTitle } from "./names.js";
import { ProcessIcon } from "./icons.js";
import { EmptyState } from "./overlays.js";
import { Fold, PanelBar, usePanelScroll } from "./controls.js";
import { dblUse, listCell, ListColumnsContext, ListView, NameCell, rowHint } from "./list.js";
import { Window, windowKeys } from "./windows.js";
import { datasetMenu, useWorking } from "./edit.js";
import { ProcessInformation } from "./information.js";
import { NOT_CALCULABLE } from "./rows.js";
import { ProcessExchanges } from "./exchanges.js";
import { DetailRow, InputExchange } from "./exchange-detail.js";

export {
  DatasetWindow, ProcessWindow
};

// A process in a list of a window (used by, alternatives: ``ListView``'s ``renderRow``): a row like those of the main
// list, which expands. ↑/↓ move between the rows (``windowKeys``), → expands it (or goes to its first child), ← collapses
// it (or goes to the row above it), Space, a right-click or its name opens its window, i or its (i) the exchange it
// stands for, Enter makes it the process.
// ``item``: { index, name, reference_product, location, … }; ``above``: the item it hangs from (the window's process
// for a top row); ``ancestors``: indexes above it (a process already there is a loop: shown, not expanded).
// The row is named by the Name display (``processCell``), its tooltip has the product, the name and the location.
// ``panel``: { columns: the list's (the cells after the name: ``listCell(column, item, above, depth)``; those its list
// shows, ``ListColumnsContext``),
// chip?(item, depth), rowClass?(item, depth), load(item, above): Promise of { items, more } (its children, none: it does
// not expand), onOpen(item): right-click, Space, exchange(item, above): the exchange it stands for, { supplier,
// parents }, read under it by i or its (i) (none: no (i)),
// onUse(item, inTab): double-click, Enter (it expands with its ▸ or →), empty }
function ProcessRow({ item, above, depth, ancestors, panel }) {
  const columns = useContext(ListColumnsContext) || panel.columns;  // the columns its list shows
  const [open, setOpen] = useState(false);
  const [kids, setKids] = useState(null);
  const [detail, setDetail] = useState(false);  // its exchange, open under it
  const loop = ancestors.includes(item.index);
  const expandable = !loop && !!panel.load;
  useEffect(() => {
    if (!open || kids || !expandable) return;
    panel.load(item, above).then(setKids).catch(() => setKids({ items: [], more: 0 }));
  }, [open]);
  const exchange = panel.exchange && !(depth === 0 && !above) ? panel.exchange(item, above) : null;
  const keys = (e) => {
    const inTab = (e.ctrlKey || e.metaKey) && !e.altKey && e.key === "Enter";  // Ctrl/⌘+Enter: in a new tab
    if ((e.ctrlKey || e.metaKey || e.altKey) && !inTab) return;
    const row = e.currentTarget;
    const used = () => { e.preventDefault(); e.stopPropagation(); };
    const rows = () => [...row.closest(".info-body").querySelectorAll("[data-nav]")];
    const go = (to) => { to?.focus({ preventScroll: true }); to?.scrollIntoView({ block: "nearest" }); };
    if (e.key === " ") { used(); panel.onOpen(item); }
    else if (e.key === "i") { used(); if (exchange) setDetail(!detail); }
    else if (e.key === "Enter") { used(); panel.onUse(item, inTab); }
    else if (e.key === "ArrowRight" && expandable) {
      if (!open) { used(); setOpen(true); return; }
      const all = rows();
      const next = all[all.indexOf(row) + 1];
      if (next && Number(next.dataset.depth) > depth) { used(); go(next); }
    } else if (e.key === "ArrowLeft") {
      if (open) { used(); setOpen(false); }
      else if (depth > 0) {
        used();
        const all = rows();
        go(all.slice(0, all.indexOf(row)).reverse().find((r) => Number(r.dataset.depth) === depth - 1));
      }
    }
  };
  const span = columns.length;
  return html`<${Fragment}>
    <tr class=${`exchange ${panel.rowClass?.(item, depth) || ""} ${detail ? "unfolded" : ""}`} data-nav data-depth=${depth} tabindex="-1" ...${dragProcess(item.index)} onKeyDown=${keys}
        ...${dblUse(panel.onUse && ((inTab) => panel.onUse(item, inTab)))}
        onContextMenu=${(e) => { e.preventDefault(); e.stopPropagation(); panel.onOpen(item, e); }}>
      <${NameCell} depth=${depth} title=${`${item.reference_product ?? ""} | ${item.name} | ${item.location}`} content=${processCell(item, "loc-chip")}
        hint=${rowHint(true, !!panel.onUse)}
        chip=${panel.chip?.(item, depth) || ""}
        toggle=${loop
          ? html`<span class="toggle muted" title="Already above this process: a loop">↺</span>`
          : expandable
            ? html`<button class="toggle" aria-label=${open ? "Collapse" : "Expand"} onClick=${(e) => { e.stopPropagation(); setOpen(!open); }}>${open ? "▾" : "▸"}</button>`
            : html`<span class="toggle"></span>`}
        onInfo=${exchange ? () => setDetail(!detail) : null} />
      ${columns.slice(1).map((c) => listCell(c, item, above, depth))}
    </tr>
    ${detail && exchange && html`<${DetailRow} onClose=${() => setDetail(false)}>
      <${InputExchange} supplier=${exchange.supplier} parents=${exchange.parents} method=${panel.method} /><//>`}
    ${open && !kids && html`<tr><td colspan=${span} class="muted">…</td></tr>`}
    ${open && kids && kids.items.length === 0 && html`<tr><td colspan=${span} class="muted">${panel.empty || "Nothing below it."}</td></tr>`}
    ${open && kids && kids.items.map((c, i) => html`
      <${ProcessRow} key=${`${c.index}-${i}`} item=${c} above=${item} depth=${depth + 1} ancestors=${[...ancestors, item.index]} panel=${panel} />`)}
    ${open && kids && kids.more > 0 && html`
      <tr class="more"><td colspan=${span} class="muted">+ ${kids.more} more</td></tr>`}
  <//>`;
}

// The pencil of a window of a process (``windowKey``: the window it is of), as ``Window``'s ``edit``
function editButton(ctx, windowKey, { ready = true, locked = false } = {}) {
  if (!windowKey) return null;
  const on = ctx.isEditing(windowKey) && !!ctx.origin;
  const blocked = !ctx.origin ? "Open a Brightway project to edit it" : !on && locked ? "Its database is locked: unlock it in Projects" : null;
  return { on, disabled: !ready || !!blocked, toggle: () => ctx.setEditing(windowKey, !on),
    title: blocked || (on ? "Editing (e): what you type is staged. Click to stop" : "Edit (e): change its exchanges and information") };
}
// e on a window: its edit mode, on or off (a tree takes the key itself, see ``TabTree``)
const editKeys = (button, handler) => (e) => {
  if (e.key === "e" && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey && button && !button.disabled
    && !e.target.closest("input, textarea, select, [contenteditable]")) {
    e.preventDefault();
    button.toggle();
  } else handler?.(e);
};

// The window of a dataset that has no tree: a new process, or a change opened from the Changes panel (its database may
// not be the one open): *Exchanges* and *Information*, as a process window's. ``target``: { dataset: { id } |
// { database, code } }
function DatasetWindow({ target, windowKey, win, onClose, onBack }) {
  const ctx = useContext(EditorContext);
  const working = useWorking(ctx, target.dataset);
  const [tab, setTab] = useState("exchanges");
  const body = useRef(null);
  const button = editButton(ctx, windowKey, { ready: !!working?.form, locked: working?.locked });
  const form = working?.form;
  const create = !!target.dataset.id;
  const edit = form && { ...working, readOnly: !button.on };
  const info = form && { name: form.process.name, location: form.process.location, reference_product: form.products[0].name,
    unit: form.products[0].unit, database: working.entry.database, code: working.entry.code };
  const menu = !form ? [] : create ? [{ label: "Discard", title: "Take this new process back: it is not written", run: () => { working.discard(); onClose(); } }]
    : datasetMenu(ctx, { database: working.entry.database, code: working.entry.code }, { editing: button.on, deleted: working.deleted, locked: working.locked });
  const panels = [{ id: "exchanges", label: "Exchanges", icon: "exchanges", count: form ? form.products.length + form.exchanges.length : null },
    { id: "information", label: "Information", icon: "information" }];
  return html`
    <${Window} target=${target} win=${win} label="Process" className=${`process-window dataset-window ${button.on ? "editing" : ""}`} edit=${button}
      menu=${menu} onClose=${onClose} onBack=${onBack} onKeyDown=${editKeys(button, windowKeys({ tabs: panels, shown: tab, setTab, body, onClose }))}
      head=${{ mark: html`<${ProcessIcon} size=${13} />`, name: form ? form.process.name : "…",
        chips: form && html`<span class="loc-chip">${form.process.location}</span>`,
        subtitle: form && `${create ? "New process" : "Dataset"} · ${working.entry.database}` }}>
      <${PanelBar} panels=${panels} current=${tab} setCurrent=${setTab} label="Panels of the process" />
      <div class="info-body" ref=${body}>
        ${working?.gone ? html`<p class="muted">This new process is not staged any more: it was written to Brightway or discarded.</p>`
          : working?.error ? html`<div class="error">${working.error}</div>`
          : !form ? html`<${EmptyState} busy>Reading the dataset…<//>`
          : tab === "exchanges" ? html`<section><${ProcessExchanges} info=${info} edit=${edit} windowKey=${windowKey} /></section>`
          : html`<${ProcessInformation} info=${info} details=${{}} edit=${edit} />`}
      </div>
    <//>`;
}

// The **process window** (Space, right-click): its tree, exchanges, impacts, users, alternatives, information. The
// exchange of a row (its (i), or i) is read under that row, not in a window. ``onFollow(target)`` opens another in
// place. ``windowKey``: the window it is of, for its edit mode (its pencil): a tab's id, or a floating window's key
// ``docked``: the process window of a process tab (``TabTree``), the same panels with the tab's own: the tree (``tree``)
// is its first panel, *Explore*; ``active``: the tab is the one shown (a hidden tab loads nothing); ``treePanels``: what
// the tab's tree adds: { characterisation: the multi indicator chart and table under the totals, contribution(node,
// label): the Impacts panel, its first sub-panel *Multi indicator* the window's own (``node``), contributionTab: the
// sub-panel shown }; ``onDown``: ↓ on the panel bar while *Explore* is shown (into the tree); ``explore``: a count that
// shows *Explore* each time it changes (the tab's view options strip asked for: key v).
function ProcessWindow({ target, windowKey, win, model, method, methodInfo, rowsById, onClose, onUseAsRoot, onOpenTab, root, amount, onFollow, onGoTo, onBack, docked, active, tree, onDown, treePanels, onDock, explore }) {
  // ``tree``: the window of a process with its tree (a tab, or a floating window of the workspace): the same panels
  // floating or docked
  const full = !!tree;
  const idle = full && !active;
  const use = useContext(TabUseContext);  // a double-click (Enter) on a flow or a model of its lists
  const windows = useContext(WindowsContext);  // its compare window
  const [info, setInfo] = useState(null);
  const [error, setError] = useState(null);
  const [users, setUsers] = useState(null);
  const [allUsers, setAllUsers] = useState(false);
  // Alternative suppliers: the other activities producing the same product, per unit
  const [alternatives, setAlternatives] = useState(null);
  // Open tab, back to the default on each right-click (following a link inside keeps it)
  const [tab, setTab] = useState(null);
  const body = useRef(null);
  // ``target.panel``: the panel to show first (a row's e: Exchanges)
  useEffect(() => setTab(target.panel || null), [target.x, target.y, target.panel]);
  useEffect(() => { if (explore) setTab("explore"); }, [explore]);
  useEffect(() => {
    if (idle) return;
    setInfo(null);
    request(`/api/activity/${target.index}?method=${method}`).then(setInfo).catch((e) => setError(e.message));
  }, [target.index, method, idle]);
  useEffect(() => { setAllUsers(false); }, [target.index]);
  // Exchanges as in the dataset
  const [exchanges, setExchanges] = useState(null);
  useEffect(() => {
    setExchanges(null);
    if (idle) return;
    request(`/api/activity/${target.index}/exchanges?method=${method}`).then(setExchanges).catch(() => setExchanges(null));
  }, [target.index, method, idle, exchangesStamp]);
  useEffect(() => {
    setUsers(null);
    if (idle) return;
    const fu = root ? `&root=${root.index}&amount=${amount}` : "";
    request(`/api/activity/${target.index}/users?method=${method}&limit=${allUsers ? 1000 : 15}${fu}`)
      .then(setUsers).catch((e) => setError(e.message));
  }, [target.index, method, root, amount, allUsers, idle]);
  useEffect(() => {
    setAlternatives(null);
    if (target.direct || idle) return;
    request(`/api/activity/${target.index}/alternatives?method=${method}`)
      .then(setAlternatives).catch(() => setAlternatives(null));
  }, [target.index, method, idle]);
  // Edit mode (its pencil): the dataset of the process as it is edited, in its Exchanges and Information panels
  const ctx = useContext(EditorContext);
  const editing = !!ctx.origin && !!windowKey && ctx.isEditing(windowKey);
  const working = useWorking(ctx, editing && !idle && info ? { database: info.database, code: info.code } : null);
  const edited = editing && working?.form ? working : null;  // until it is read, the panels show the built database's
  const dataset = info && { database: working?.entry?.database ?? info.database, code: working?.entry?.code ?? info.code };
  const staged = !!info && ctx.staged.some((c) => c.kind !== "create" && c.database === dataset.database && c.code === dataset.code);
  const locked = !!info && (ctx.locked.includes(info.database) || !!working?.locked);
  const button = editButton(ctx, windowKey, { ready: !!info, locked });
  // the changes staged affect these results, and no preview of all of them shows what they give
  const shownByPreview = !!ctx.preview && !ctx.preview.stale && !ctx.preview.left_out.length;
  const stale = editing && !!info && ctx.affected.includes(info.database) && !shownByPreview;
  const row = target.row;
  const renamed = target.direct ? rowsById?.get(row?.parent)?.custom : row?.custom;  // a name given to its row (✎)
  const d = info?.details || {};
  const production = exchanges?.production;
  const asMeta = (a) => ({ index: a.index, name: a.name, location: a.location });
  // Following a row replaces the panel, and the row that had the focus: the window takes it, to keep the keys
  // (``e``: the click, where a docked panel opens the window; a window keeps its place)
  const follow = (next, e) => {
    body.current?.closest(".floating-window")?.focus({ preventScroll: true });
    onFollow(e?.clientX !== undefined ? { ...next, x: e.clientX, y: e.clientY } : next);
  };
  const openActivity = (index, e) => follow({ index, row: null }, e);
  // Enter on a process: it becomes the process of the tab (Ctrl/⌘+Enter: of a new tab)
  const useAsRoot = (item, inTab) => request(`/api/activity/${item.index}?method=${method}`)
    .then((found) => { if (inTab || !onUseAsRoot) onOpenTab(found); else onUseAsRoot(found); onClose(); })
    .catch((e) => setError(e.message));
  // The panels of processes (exchanges, used by, alternatives) are lists like the main one: see ProcessRow
  const base = info && { index: target.index, name: info.name, location: info.location, unit: info.unit, database: info.database, code: info.code };
  const inputsOf = (item) => Promise.all([
    request(`/api/activity/${item.index}/exchanges?method=${method}`), request(`/api/activity/${item.index}?method=${method}`)])
    .then(([found, of]) => {
      const inputs = found.inputs.filter((e) => e.amount >= 0 && !["production", "substitution", "generic production"].includes(e.type));
      return { items: inputs.slice(0, 15).map((e) => ({ ...e, of: of.cumulative_per_unit })), more: Math.max(0, inputs.length - 15) };
    });
  const usersOf = (item) => request(`/api/activity/${item.index}/users?method=${method}&limit=15${root ? `&root=${root.index}&amount=${amount}` : ""}`)
    // Below a process, all its users, as on the first level (the server lists those of the tab's product system first,
    // largest flow first; *In chain* tells them apart): keeping only those would say "No process uses it." of a
    // process outside the chain, which its own window shows used
    .then((found) => ({ items: found.users, more: found.count - found.users.length }));
  // The lists of processes (used by, alternatives) are ListViews whose rows expand (ProcessRow), with the same columns
  // (the process of the tab itself has no users in its own product system, but for loops and solver noise)
  const inChain = !!root && root.index !== target.index;
  const usersPanel = {
    load: usersOf, empty: "No process uses it.", method,
    onOpen: (u, e) => openActivity(u.index, e), exchange: (u, above) => ({ supplier: above.index, parents: [asMeta(u)] }), onUse: useAsRoot,
    columns: [
      { key: "name", label: "Process", value: processLabel },
      { key: "per_unit", label: "Per unit", kind: "num", format: fmtAmount, title: `${unit(info?.unit)} ${users?.waste ? "of waste " : ""}per unit of the process's product`,
        value: (u) => Math.abs(u.per_unit) },
      { key: "unit", label: "Unit", kind: "unit", value: (u, above = base) => `${unit(above?.unit)}/${unit(u.unit)}` },
      ...(inChain ? [
        { key: "flow", label: "In chain", kind: "num", format: fmtAmount, title: `Amount it takes in the product system of ${root.name}`, value: (u) => (Math.abs(u.flow) > 1e-12 ? Math.abs(u.flow) : null) },
        { key: "chain_unit", label: "Unit", kind: "unit", width: 56, value: (u, above = base) => (Math.abs(u.flow) > 1e-12 ? unit(above?.unit) : "") },
        { key: "share", label: "Share", kind: "share", title: "Share of what the product system makes of it", value: (u) => u.share || null },
      ] : []),
    ],
  };
  const alternativesPanel = {
    load: inputsOf, empty: "No input from the technosphere.", method,
    chip: (a, depth) => (a.current && depth === 0 ? html` <span class="muted">current</span>` : ""), rowClass: (a, depth) => (a.current && depth === 0 ? "current" : ""),
    onOpen: (a, e) => openActivity(a.index, e), exchange: (a, above) => ({ supplier: a.index, parents: [asMeta(above)] }), onUse: useAsRoot,
    columns: [
      { key: "name", label: `Processing ${alternatives?.product ?? info?.reference_product ?? "the product"}`, value: processLabel,
        title: "The processes making the same product, in the same unit (below an expanded one: its inputs)" },
      { key: "per_unit", label: "Impact", kind: "num", title: `Cumulative impact per unit of ${alternatives?.product ?? "the product"} (below an expanded one: of each input)`,
        value: (a, above, depth) => (depth ? a.impact || null : a.per_unit) },
      { key: "unit", label: "Unit", kind: "unit", width: 130, value: (a, above, depth) => `${methodInfo.unit} / ${unit(depth ? above?.unit : a.unit ?? alternatives?.unit)}` },
      { key: "relative", label: "vs. current", kind: "num", title: "Its impact over the current supplier's (below an expanded one: the share of each input in it)",
        value: (a, above, depth) => (depth ? (a.impact && a.of ? a.impact / a.of : null) : a.relative),
        cell: (a, above, depth) => (depth ? html`<span class="muted">${a.impact && a.of ? `${pct(a.impact / a.of)} of it` : ""}</span>`
          : a.relative === null || a.relative === undefined ? "" : `${a.relative > 0 ? "+" : ""}${pct(a.relative)}`) },
    ],
  };
  // Characterisation: its total impacts per unit of its product (cumulative, G, and direct, U: nothing solved) in the
  // method of the tab and in the models shown together (the Methods panel)
  const [characterisation, setCharacterisation] = useState(null);
  const chartMethods = useContext(PicksContext)?.chartMethods || [];
  const totalMethods = [method, ...chartMethods.filter((k) => k !== method)].filter((k) => model.methods[k]);
  // The count of its exchanges: those of the dataset as edited, else those the built database records
  const editedCount = edited && edited.form.products.length + edited.form.exchanges.length;
  const builtCount = exchanges?.available ? (production ? 1 : 0) + exchanges.inputs.length + exchanges.flows.length : null;
  // Its panels: Explore first (the tree of a tab; the explorer of a window: a
  // direct emissions row opens on its emissions), then its exchanges as the dataset records them, its impacts, what
  // makes its score (a tab's window only: the Impacts panel, of the tab's process and amount), users, alternatives,
  // information (what the process is, and its description). In edit mode: the two that are edited, Exchanges and
  // Information
  const tabs = info || full ? [
    full && { id: "explore", label: "Explore", icon: "explore" },
    info && (exchanges || edited) && { id: "exchanges", label: "Exchanges", count: edited ? editedCount : builtCount, icon: "exchanges" },
    info && !treePanels?.contribution && { id: "characterisation", label: "Impacts", count: totalMethods.length, icon: "impacts" },
    treePanels?.contribution && { id: "contribution", label: "Impacts", icon: "impacts" },
    info && { id: "users", label: users?.waste ? "Treats" : "Used by", count: users?.count, icon: "users" },
    alternatives && !target.direct && { id: "alternatives", label: "Alternatives", count: alternatives.count, icon: "alternatives" },
    info && { id: "information", label: "Information", icon: "information" },
  ].filter((t) => t && (!editing || t.id === "exchanges" || t.id === "information")) : [];
  const shown = tabs.some((t) => t.id === tab) ? tab : tabs[0]?.id;
  usePanelScroll(body, shown, target.index);  // each panel where it was left; another process: from the top
  // Docked (a tab): the keys of the windows in the rows of its panels (↑ on the first row: back to its active panel in
  // the panel bar); the tree has its own keys, and the panel bar ``tabKeys``
  const tabsBar = useRef(null);
  const dockedKeys = (e) => {
    if (!body.current?.contains(e.target)) return;
    windowKeys({ tabs, shown, setTab, body, onClose, toTabs: () => tabsBar.current?.querySelector("button.active")?.focus() })(e);
  };
  useEffect(() => {
    if (!(shown === "characterisation" || (shown === "contribution" && treePanels?.contributionTab === "characterisation")) || idle) return;
    let live = true;
    request(`/api/activity/${target.index}/characterisation?method=${method}`)
      .then((c) => live && setCharacterisation({ ...c, index: target.index })).catch((e) => live && setError(e.message));
    return () => { live = false; };
  }, [shown, treePanels?.contributionTab, target.index, method, idle]);
  const characterised = characterisation?.index === target.index && characterisation.method === method ? characterisation : null;
  const totals = characterised && totalMethods.filter((k) => k < characterised.totals.cumulative.length)
    .map((k) => ({ method: k, cumulative: characterised.totals.cumulative[k], direct: characterised.totals.direct[k] }));
  // Its total impacts in the methods (in a tab's window, the first sub-panel of Contribution; with, there, the multi
  // indicator chart and table of the tab's tree)
  const characterisationNode = info && html`
            <section>
              ${!characterised ? html`<${EmptyState} busy>Reading its impacts…<//>` : html`
                <${Fold} id="impacts.multi.totals" title="Totals">
                <${ListView} key=${`totals-${target.index}`} noun="model" rows=${totals} rowKey=${(t) => t.method} columnsKey="multiIndicatorColumns"
                  rowClass=${(t) => (t.method === method ? "current" : "")}
                  onOpen=${(t, e) => follow({ category: t.method }, e)} onUse=${use && ((t, inTab) => use.model(t.method, inTab))}
                  columns=${[
                    { key: "method", label: "Impact model", title: "The main model and the models shown together (Methods panel), per unit of the product: open one for its window",
                      value: (t) => `${methodLabel(model.methods[t.method])} [${model.methods[t.method].unit} / ${unit(info.unit)}]`,
                      tip: (t) => `${model.methods[t.method].name.join(" | ")} [${model.methods[t.method].unit}]: its impact model window`,
                      chip: (t) => (t.method === method ? html`<span class="muted">main</span>` : "") },
                    { key: "cumulative", label: "Total", kind: "num", title: info.calculable === false ? NOT_CALCULABLE : "Per unit of the product, its whole product system included", value: (t) => t.cumulative },
                    { key: "direct", label: "Direct", kind: "num", title: "Per unit of the product, its own exchanges with nature alone (its supply chain left out)", value: (t) => t.direct },
                  ]} />
                <//>`}
            </section>
            ${!idle && treePanels?.characterisation}`;
  return html`
    <${Window} docked=${docked} target=${target} win=${win} label="Process"
      className=${`process-window ${editing ? "editing" : ""} ${stale ? "stale" : ""}`} edit=${button}
      compare=${full && info && windowKey ? { run: () => windows.compare(windowKey),
        title: "Compare (c): this process beside the other open ones, in a compare window" } : null}
      onClose=${onClose} onBack=${onBack} onDock=${onDock}
      menu=${info ? datasetMenu(ctx, dataset, { editing, deleted: working?.deleted, locked }) : []}
      onKeyDown=${editKeys(full && shown === "explore" ? null : button, full ? dockedKeys : windowKeys({ tabs, shown, setTab, body, onClose }))}
      head=${{
        mark: html`<${ProcessIcon} size=${13} />`,
        name: `${target.direct ? "Direct emissions of " : ""}${renamed || (info ? processTitle(info) : "…")}`,
        chips: html`${info && html`<span class="loc-chip">${info.location}</span>`}
          ${info?.calculable === false && html`<span class="chip" title=${NOT_CALCULABLE}>not calculable${info.node_type === "product" ? " · product" : ""}</span>`}
          ${staged && html`<span class="chip staged" title=${ctx.preview ? "A change of this process is staged: not in Brightway" : "A change of this process is staged: the tree and the impacts are those of the last build"}>changes staged</span>`}
          ${ctx.preview && info?.previewed && html`<span class="chip previewed" title="These results are those of a preview of the staged changes, not of Brightway">◆ preview</span>`}
          ${editing && locked && html`<span class="chip" title="Its database is locked">🔒 locked</span>`}`,
        // the header line (the name display, *Names*)
        subtitle: info && processHeaderLine(info, production),
        extra: info && renamed && html`<div class="window-subtitle muted clamped" title=${info.name}>renamed in this view · ${info.name}</div>` }}>
      ${error && html`<div class="error">${error}</div>`}
      ${(info || docked) && html`
        <${PanelBar} panels=${tabs} current=${shown} setCurrent=${setTab} barRef=${tabsBar} label="Panels of the process"
          onKeyDown=${full ? ((e) => {
            if (e.key !== "ArrowDown") return;
            // ↓: into the panel, on its first row (the tree: ``onDown``)
            e.preventDefault(); e.stopPropagation();
            if (shown === "explore") { onDown?.(); return; }
            const first = body.current?.querySelector("[data-nav]");
            if (first) { first.focus({ preventScroll: true }); first.scrollIntoView({ block: "nearest" }); } else body.current?.scrollBy(0, 48);
          }) : undefined} />
        ${full && html`<div class="docked-tree" style=${{ display: shown === "explore" ? "" : "none" }}>${tree}</div>`}
        <div class="info-body" ref=${body} style=${full && shown === "explore" ? { display: "none" } : null}>
          ${shown === "exchanges" && info && (exchanges || edited) && html`
            <section>
              <${ProcessExchanges} index=${target.index} info=${info} exchanges=${exchanges} edit=${edited} windowKey=${windowKey} method=${method}
                onOpen=${(r, e) => (r.kind === "flow" ? follow({ flow: r.index }, e) : openActivity(r.index, e))}
                onUse=${(r, inTab) => (r.kind === "flow" ? use?.flow({ flow: r.index }, inTab) : useAsRoot(r, inTab))} />
              ${editing && working?.error && html`<p class="edit-state warn">Not editable: ${working.error}</p>`}
            </section>`}
          ${shown === "characterisation" && characterisationNode}
          ${shown === "contribution" && !idle && treePanels?.contribution(characterisationNode, totalMethods.length)}
          ${shown === "users" && users && info && html`
            <section>
              <${ListView} key=${`users-${target.index}`} columnsKey="usedByColumns" noun="process" rows=${users.users} rowKey=${(u) => u.index} columns=${usersPanel.columns}
                empty=${users.waste ? "No process in the project generates this waste." : "No process in the project uses this product."}
                renderRow=${(u) => html`<${ProcessRow} key=${u.index} item=${u} above=${base} depth=${0} ancestors=${[target.index]} panel=${usersPanel} />`}
                more=${users.count > users.users.length && html`<button class="link" onClick=${() => setAllUsers(true)}>Show all ${users.count}</button>`} />
            </section>`}
          ${shown === "alternatives" && alternatives && html`
            <section>
              <${ListView} key=${`alternatives-${target.index}`} columnsKey="alternativesColumns" noun="process" columns=${alternativesPanel.columns}
                rows=${[{ ...alternatives.current, current: true, relative: null }, ...alternatives.alternatives]} rowKey=${(a) => a.index} pinned=${(a) => a.current}
                renderRow=${(a) => html`<${ProcessRow} key=${a.index} item=${a} above=${null} depth=${0} ancestors=${a.current ? [] : [target.index]} panel=${alternativesPanel} />`}
                more=${alternatives.count > alternatives.alternatives.length && `+ ${alternatives.count - alternatives.alternatives.length} more, not listed`} />
            </section>`}
          ${shown === "information" && info && html`
            <${ProcessInformation} key=${target.index} info=${info} details=${d} edit=${edited} production=${production} />`}
        </div>`}
    <//>`;
}
