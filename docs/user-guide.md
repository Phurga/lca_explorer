# LCA Explorer user guide

What the [README](../README.md) leaves out: how to use the explorer, load and manage databases,
create datasets, add Agribalyse, run it on a shared server, set it up by hand and run the tests.

- [Using the explorer](#using-the-explorer)
- [Loading a database, e.g. from your Brightway projects](#loading-a-database-eg-from-your-brightway-projects),
  [managing projects](#managing-brightway-projects-from-the-app) (BAFU, imports) and
  [creating a dataset](#creating-a-dataset)
- [Adding Agribalyse](#adding-agribalyse-or-another-simapro-csv-database)
- [Shared server (SSH)](#using-the-explorer-on-the-shared-server-ssh)
- [Manual setup, step by step](#manual-setup-step-by-step)
- [Development](#development)

## Using the explorer

- **Windows and tabs**: a process, a flow or an impact model opens in a **window**, floating over the page
  (right-click or Space on a row) or docked in a pane as a **tab** (**+** for a new one, double-click or Enter on a
  row). Drag a tab onto the edge of a pane to compare side by side or one above the other, or use the split buttons
  at the right of the tab bar. A process window has its panels: *Explore* (the tree), *Exchanges*, *Impacts*,
  *Used by*, *Alternatives*, *Information*. The **dock icon** of a floating window's header makes it a tab.
  A long name is cut short on its tab and at the top of its window (point at it to read it whole); a pane with more
  tabs than it holds scrolls them (the mouse wheel over the tab bar). Each window, panel and sidebar panel stays where
  you scrolled it when you switch to another and back.
- **Clicks are the same on every row** of a process, a flow or an impact model, in every panel: a **click** selects
  it, a **right-click** (Space) opens its window, a **double-click** (Enter) shows it in the tab in place of what is
  there (a process, a flow or a model), Ctrl/⌘ + double-click opens it in a new tab. **←** (the tab's header, or the
  title bar) goes back.
- **Compare** processes: the **scales icon** under the panels of the left sidebar opens an empty compare window; the
  one beside the pencil of a process window (or **c**) opens it with the open processes, that one as the baseline.
  Each compare window has its own **comparison list**, which closing process windows does not change. Add to it from
  *Open windows ▾*, from the search beside it, or from the **alternatives** (⇄) of a process of the list; × takes one
  out. Click a process's box in turn: ✓ compared, ★ the baseline, then unticked. A process added from a window follows
  it while it is open; one added by the search or from alternatives has the default view. Under the list, *Compare
  contributions* (one bar per process, split by rule, flow, the tree, or each input), *Cascade* (what makes the
  difference with the baseline, step by step) and *Multi indicator matrix* (every process in every impact model shown
  together). The impact models and rules are those of the left sidebar. The window floats, docks like any other, and is
  kept with the workspace.
- The **title bar**, across the top: **←** and **→** go back and forward through the tabs and floating windows you were
  on, the clock icon lists the **closed tabs** to bring one back, and the search field opens the search.
- **Search** (**Ctrl/⌘ + K**, **s**, or the search field of the title bar): processes, elementary flows and impact models,
  all together or one kind (*Processes*, *Elementary flows*, *Impact models*), which then offers filters on its fields
  (the **(?)** of a filter lists its values and what codes stand for). Enter or a click opens a result in a new tab, a
  right-click in a floating window.
- The **left sidebar** has three panels that search alike: words on top, filters behind the funnel (hidden, they filter
  nothing), and **Name display…** to set how what they list is named. In their lists a click selects a row and shows all
  its text, a double-click (or Enter) opens in a new tab, a right-click (or Space) opens a floating window.
  Right-click the headers to choose columns among the metadata; drag a header's edge to resize a column (as in every
  list, the tree and the result tables).
  - **Processes**: all the processes of the project, by name; search by name, product or location, and filter. Open
    one to read its product system in its *Explore*.
  - **Biosphere**: the elementary flows of the project, the most used first; search by name, compartment or CAS
    number, filter by compartment, subcompartment, unit, biosphere database, the databases that use the flow or the
    impact methods that characterise it. The column *Used by* says where each flow comes from; *Biosphere* and
    *Methods* are two more to choose.
  - **Methods**: the **impact models**, grouped by impact method; click a model's box in turn: ✓ shown together, ★ the
    main model, then unticked.
- The group rules are in the *Rules* panel (rule sets shared by all tabs; one is the default). The **cut-off** and the other **view options** (the display, headings, colours, *Group flows*…) are the strip
  above a tree; **v** takes you there. **Ctrl/⌘ + ←** hides or shows the left sidebar's panel. The tabs closed are behind
  the clock of the title bar, at the top.
- The **display** of the tree (view options) is **List** (a table), **Graph** (nodes and links) or **Sankey**.
  Expand with ▸ or ±.
  The list's columns are under *Display* too (*Columns ▾*). Settings › *View options* chooses what a new tab starts with,
  its columns included, and the columns of the *Exchanges* panel, *Used by*, *Alternatives* and *Uncharacterised flows*.
- **Group / Merge**: Ctrl/⌘-click sibling rows, then *Group* (bundle them
  under one row) or *Merge* (one process with their inventories added,
  common inputs summed). The new row opens with a name chosen for it, ready to change: Enter keeps what you typed,
  Esc the name proposed; that is one step, *Group: name* or *Merge: name*. Or use the *Rules* panel (quick rules, group by
  location or any field your database records, or your own filter). The quick
  rules other than *Waste treatment* rely on ecoinvent's names and CPC classes:
  one that matches no process of your database is marked ⚠.
- **Right-click** a process for its window: its exchanges, impacts, information, and *Used by*: which processes
  use its product, and how much each takes in this product system.
- **Exchanges** (a panel of a process, in its tab or its window): its exchanges as the dataset records them, in
  sections: *Technosphere* (products, inputs, waste, avoided products) and *Elementary* (inputs; outputs by
  compartment), or those of the process form (Settings › *View options*), with their location or compartment, amount, unit and comment (hover a comment to read
  all of it). Right-click the column headers to show or hide columns, uncertainty, pedigree and formula among them.
  The arrows move between the rows; Space opens a row's process or flow, **i** (or the **(i)** after the name)
  its exchange, under the row (Esc closes it), Enter makes a process the process of the tab (Ctrl/⌘ + Enter: of a new tab).
- **×** on a row (hover) moves it to *others*, out of the tree and the chart;
  click an *others* row to see what it contains and bring processes back
  (also the way to show processes hidden by the cut-off; at 0, nothing is hidden but what you moved). Changing the
  cut-off clears these choices; **Reset view** clears them, removes every
  group and merge (and *Group by product*) and collapses the tree. Both can be
  undone from the notice that appears.
- **Steps**: each change of the tree (merge, group, *others*, pin, cut-off, rename, a grouping, reset…) is a step in
  the *Steps* panel, at the right of the tree or below it. Click a step to go back to the tree right after it; the steps
  after it stay greyed and a click brings them back, until you change the tree again. Drag a step to change the order
  they apply in, × removes it. Folded, the panel shows the steps as icons, which work the same. Each window has its own
  steps, and lists all that applies to its tree; another process in the window keeps the view options and takes the
  place of the first line (← goes back). A switch turned back removes its step; another grouping or cut-off takes the place of the
  one before. Ctrl/⌘ + Z undoes the last change.
- **Group by product** (view options) applies to the tree and the chart. How processes and flows are
  named (*Name display*: **Name display…** in *Processes*, *Biosphere* and *Methods*, or *Settings › Name display*; a main part and a grey part for
  processes and for flows, built from tokens such as `{product}`, `{name}`, `{location}`, `{substance}`; by default it names a process by
  its reference product, the location in grey, and a flow by its substance, the compartments in grey) is one setting
  for every database, tab, window and chart.
- **Header line**: also in **Name display…** (*Processes*, *Biosphere*), what the line under the name shows at the top of process and flow
  windows. By default the activity type, reference product and unit of a process, and *Flow*, resource or emission, and
  unit of a flow. Every field the database records has a token (classifications, comment, production volume, CAS number,
  synonyms…), offered while the *Header line* field is the one last clicked. Separate the parts with ·: a part whose
  fields are empty is not shown, with its words (`CAS {CAS number}`).
- **Save ▾**: download the view as a file; the arrow menu loads a saved view
  back (or copies it as JSON), or copies the view options of another process window.
- The export (↓) at the foot of *Explore* saves the rows visible in the tree as CSV, or
  their chart (main model) as PNG: expand, collapse or group to change them.
- *Impacts* has five sub-panels: *Multi indicator* (the process's total in each model shown together, the unit in
  the model's name, and the tree's rows as 100 % bars, with their table and export), *By process* (what each process
  adds by its own emissions), *By flow*, *By rule* and *Uncharacterised* (the flows no factor covers). Each shows its
  table first and its chart below, in sections that fold.
- **Lists**: the box above a list searches its rows. Beside it, **Filter** builds conditions on the columns, in
  groups that match all, any or none of them; **Sort** orders by one column, then others; **Columns** (or a
  right-click on the headers) chooses the columns. **Default ▾** › *Save as default* keeps the filter and sort (in *By
  process* and *By flow*, the cut-off and grouping too) for the next time; *Restore the app's default* removes it.
- **Group and Merge** (*By process* and *By flow*): filter the list (the box, or **Filter**), then **Group** or
  **Merge** makes one row of the rows matching, named after the filter, with their impact and share summed (and their
  amount, when they have one unit). A **group** row unfolds to its rows (click it, or → and ←), which work as any row.
  A **merged** row does not unfold: click it for what it is made of (the flows of its processes, or the processes
  emitting its flows). **✎** renames the row, **Ungroup** or **Unmerge** takes it apart (also on a right-click or
  Space). You can make several; a row is in one at most. Only the rows listed are taken, not those in *others*: raise
  the cut-off first to take more. The chart and the CSV file show the same rows (in the CSV file, the rows of an
  unfolded group are marked *in group*: do not add them to their group's row). The tree and the rules do not change.
  The rows stay while the window shows that process with that impact model (in *By flow*, that *Group by*, which
  returns to its default when you leave the sub-panel); they are not saved.
- **Tabs**: drag a tab to another tab bar, or to a pane's edge to split; dropped inside its pane it floats.
- *By flow* splits the score by elementary flow (substance, or
  substance and compartment) over the whole product system; click one to list
  the processes emitting it.
- *By rule* (of *Impacts*) answers "how much electricity / transport / … anywhere
  upstream?" using the named groups, and "how much N2O outside them?" with
  flow groups (*Add as a group* on a substance in *By flow*). Click a group (e.g. *other*) to list
  the processes it is made of; right-click one for its window, double-click it to make it the tab's process, or ⌖ to open
  the tree where it sits (along its largest supply path). *Export CSV* saves
  the table of groups, and the list of a group's processes (all of them, not
  only those shown).

## Opening a project, e.g. one of your Brightway projects

The app opens whole projects: all the databases of a Brightway project together, searched together. It starts with
none open. **Projects** (the start page; later, **Browse projects…** in the project selector at the foot of the left
sidebar) lists:

- **Brightway projects**: the projects of Brightway's data folder, the one
  Brightway 2.5 and Activity Browser use: `BRIGHTWAY2_DIR` if it is set,
  otherwise Brightway's default folder. The first time the app starts, it
  creates this folder with an empty `default` project if Brightway has never
  run on this computer, as Brightway itself would. *Other folder…* takes any
  other Brightway data folder (the one with a `projects.db` file). Click **Build and open** next to a project, and choose
  its impact methods: the app builds the matrices it reads from each of its databases (about 15 s for ecoinvent or
  Agribalyse before it opens) and keeps them in `data/cache/`, so that it opens in a few seconds from then on. The
  project opens as soon as its impacts are computed; the comments and uncertainty of its exchanges come a few seconds
  later (*Reading exchanges…* in the status bar until then). A project changed in Brightway since then (a database added,
  changed or removed, or the impact methods) is offered as *Rebuild and open*: only what changed is read again. The app
  does not watch the projects: an open project stays as it was built until it is rebuilt.

Unfold a project to list what it holds, by type:

- **Processes**: its databases with processes (the technosphere), each with its number of processes.
- **Flows**: its biosphere databases (elementary flows), each with its number of flows.
- **Impact methods**: its impact models by impact method, each with its unit. Right-click or double-click a model to
  open its impact model window. If the project is not the one shown, a notice under the row says so and offers to open,
  switch to or build it, and then shows the window. A model the project was not built with is added in the *Methods*
  panel of the open project (*Manage methods…*, where they are also renamed, edited and removed). The ⋯ of an impact
  method or model here renames or removes it too (the project closed first). This changes the Brightway project, for
  Activity Browser too, and a removal cannot be undone. Factors are not edited there.

Databases, technosphere or biosphere, have their lock and ⋯ (*Rename…*, *Remove…*). **+** on *Processes* adds a
database; on *Flows* and *Impact methods*, the biosphere and impact methods of the Brightway repository. A folded
project shows how many technosphere databases, biosphere databases and impact methods it holds.

*Databases graph…* (a project's ⋯) shows which database uses which, and the project's impact methods on the biosphere
databases their factors are on, with their **linked** (a factor, exchanged by processes), **unlinked** (a factor, no
process exchanges them) and **uncharacterised** flows (exchanged, no factor). Click an impact method to unfold its
models. The table under the graph counts them by impact model: its filter chooses what the graph draws, and a number of
*No factor* lists those flows.

The funnel beside the *Projects* heading shows or hides a box that filters the list by project, database and the impact
models listed (those of the projects whose *Impact methods* are unfolded); hidden, it filters nothing. The circle arrow
on the *Folder* line reads the projects again, after changes made outside the app.

Several projects can be open at once: switch with the project selector (each keeps its own tabs); it also lists the
projects not open yet, which it opens, or builds first. **Close** (in the ⋯ menu of a project) the ones you no longer
need, to free their memory.

**Search results** show each process as its *Name display* names it, its secondary part on a second line. Processes of
several databases can read the same: hover a result for its product, process, unit, activity type, location and
database.

- **Databases that are not calculable** open too: those whose technosphere is not square, such as an "undefined"
  EcoSpold database (multi-output processes not allocated, products made by several processes, process and product
  nodes apart). Their processes and their products are listed and opened like any process: a process lists its inputs
  (products), a product the processes making it (the operation of each that makes one unit of it), and *Used by* the
  processes taking it in. They have no scores (*–*, and a *not calculable* chip in their window), but their **direct
  impacts** are there: the *Direct emissions* row of the tree, the *Direct* column of the tree (columns menu: right-click
  its header) and the *Direct* column beside *Total* in the *Characterisation* panel, in every impact model. The other
  databases of the project are calculated as usual.
- Opening a project only reads it. Projects made with Brightway 2
  (bw2data 3) are listed but can't be opened: upgrade them in Activity
  Browser 3 or Brightway 2.5 first.
- The impact methods are those of the project, and those of your methods
  library (see below). Foreground databases work as they are: they open with the
  background databases of their project.

### Managing Brightway projects from the app

The Brightway projects section also changes projects. These are the same
projects Brightway and Activity Browser use, so changes show there too:

- **+ New project** in the folder: an empty project (its *Add database* then
  opens), or one from a Brightway backup: a ready project from
  [files.brightway.dev](https://files.brightway.dev) (**BAFU 2025**, the
  Swiss LCI database of BAFU/UVEK, 60 MB, with the Ecological Scarcity 2021
  methods; USEEIO, forwast, the ecoinvent biospheres), or a backup file
  (`.tar.gz`) you downloaded or made with `bw2io.backup_project_directory`.
- **+ Add database** on a project, from one of these sources:
  - **ecoSpold2**: an ecoSpold2 release (the ecoinvent `.7z` archive or the
    folder it was unpacked to; about 10 minutes for ecoinvent).
  - **SimaPro CSV**: a SimaPro CSV export (e.g. Agribalyse), linked to the
    background databases you tick (e.g. ecoinvent) through the *adapters* of
    Départ de Sentier's randonneur_data: PRé's SimaPro ↔ ecoinvent name
    correspondences and flow mappings. Those for the ticked databases are
    chosen for you; *Your own adapter* adds a correspondence file of your
    own (a JSON file in randonneur's format). If some inputs or flows can't
    be linked, nothing is written and they are listed, unless you chose
    *Import without them*.
  - **BAFU**: the Swiss LCI database of BAFU/UVEK, downloaded from
    [files.brightway.dev](https://files.brightway.dev) (60 MB) into the project,
    with its 21 Ecological Scarcity 2021 methods, named `BAFU-2025-v2, …`. It
    has its own elementary flows, so the project's other methods score nothing
    on it, and its methods score nothing on the other databases.
  - **ecoinvent**: a release downloaded with your ecoinvent account (log in
    once; kept in the system's credential store if you tick *Remember*).

  The form opens under the project's row. As in Activity Browser, tick
  **Add the default biosphere and impact methods** for a project without
  them, and pick their ecoinvent version: for ecoSpold2 it is read from the
  file name (`ecoinvent 3.10.1_cutoff…` → 3.10), for SimaPro CSV from the
  ecoinvent database ticked as background; otherwise choose it. Versions 3.8
  to 3.12 come from [files.brightway.dev](https://files.brightway.dev)
  (ecoinvent's elementary flows and impact methods of that version, about
  20 MB and 3 minutes, once per project; the methods are named
  `ecoinvent-<version>, …`); *ecoinvent 3.9, bundled with Brightway* is
  `biosphere3` and the 3.9 methods that come with bw2io, without download.
  For ecoinvent, they are the release's own biosphere and methods.
  Unticked, the elementary flows link to a biosphere database the project
  already has, and no methods are added.
- **Delete** a project and its folder (type its name to confirm). Models
  already built from it stay in the app.

Files can be given as a path on the computer running the app, or with
*Choose file…*, which copies the file into `data/uploads` for the import (handy
on the shared server). Each of these runs in the background like a build,
with its progress in the dialog.

### Your own impact methods: the methods library

**Settings › Methods library** (the cog at the foot of the left sidebar, or
*Settings* in the status bar when no project is open) keeps impact models of your
own, with the names you give them, in the app's `data/methods` folder rather than
in a Brightway project, so one model serves the databases of all your projects.

Its **Library** panel shows them in folders made of the parts of their names
(impact method and source, category, indicator). Click a folder to open it; its
⋯ menu moves or renames it, which renames all its models. **In projects** shows,
in the same folders, every impact model of your Brightway projects: which projects
have it, whether it is in the library, and a *Copy* button for a model or a whole
folder.

*Add models* in the *Library* panel adds some:

- **Copy models of a project**: pick the project and tick the models (an impact
  method at once, or *All*); each copy keeps its name, and its factors can then
  be edited. Copying all the models of an ecoinvent release (some 600) takes
  about 20 seconds: a bar shows the progress, and *Stop* keeps those copied so
  far.
- **New empty model**: give its name (family, category, indicator: as many
  parts as you need) and unit, then add factors in the editor.
- **Import CSV files** of factors, one per row: flow name, compartment,
  subcompartment, unit, factor (a header row with these names may give them in
  another order; comma, semicolon or tab separated). The rows are matched to the
  elementary flows of the project you choose; those that match no flow (another
  name, compartment or unit) are listed and left out.

**Edit** opens a method: rename it, change its unit or description (*Save*),
filter its factors, change a factor (it is saved when you leave the field),
remove one with ×, or add one by searching the emissions or resources of a
project, with the factor typed next to the search. Factors on flows the chosen
project does not have are greyed out. *Import CSV…* sets factors from a file,
*Export CSV* saves them (with each flow's database and code, which an import
reads back), *Duplicate…* and *Delete…* do what they say.

**How much a model maps to a database.** Choose a database in *Coverage on*,
above the folders. *Coverage* is the share of a model's factors that find an
elementary flow of its project; *Flows used* counts the flows the database (and
the databases it uses) exchanges that get a factor, the only ones that change a
result. A folder adds up its models. Click a coverage to list the factors that
find no flow; you can export them as a mapping file to fill. The same panel
lists, the other way round, the flows the database exchanges that the model has
**no factor** for, with their number of exchanges, and exports them as CSV. Most
are expected (a climate model only has greenhouse gases); those marked *Likely
gap* are of a substance the model characterises in another compartment. Flows
dropped when the database was imported are not in it and cannot show up: read
the import's report of unlinked exchanges.

**How much of a database an impact method captures.** In the *Database flows*
panel, choose a database in *Coverage on*, any mapping files, and an impact method
from the library or your projects. All its models count together: a flow is
captured when at least one has a factor for it. You get the share of the flows and
exchanges captured, in total and for each biosphere database, what each model
captures, and the list of missed flows, which you can export as CSV. Many misses
are normal; check those marked *Likely gap* first.

**Mapping files** say which elementary flows are the same substance written two
ways (a flow renamed between two ecoinvent releases, a name from another
software). In the *Mapping files* panel, import a CSV file or a randonneur JSON
file, or take one of randonneur_data's correspondences between biospheres. Then
choose them in the *Mapping files* menu when you build a database, add impact
methods, import CSV factors or look at coverage. They only fill gaps: a flow that
has a factor of its own keeps it. They cannot find substances a database's
biosphere does not have.

When you **build** a database (*Build and open*, *Rebuild and open*), the list
of methods shows the library's after the project's, under the family name
followed by *· library*; in an open database, *Manage methods…* in the Methods panel adds them to the
Brightway project. In a database built with one, the method is named with *library* as
its source. A factor applies to the flow of the same database and code in the
project, else of the same code (ecoinvent's flows keep their codes from one
version to the next), else of the same name and compartments, else through the
mapping files chosen. The project remembers them for its next builds. After you
edit a model or delete a mapping file, the databases built with it are shown as
to rebuild in *Projects*.

**Methods of another ecoinvent release.** A characterisation factor belongs to
one elementary flow (one row of the biosphere database, keyed by its code, the
UUID ecoinvent gives it). ecoinvent publishes its methods for each release, on
that release's list of elementary flows, and the list changes between
releases: flows are added, and some are renamed, split or removed. A library
method copied from one release and used to build a database of another keeps
the factors whose flow it finds there (by code, else by name and compartments)
and drops the others. The build form says so for the library methods you tick:
how many factors find a flow of the project, how many are dropped, and which
methods lose some (each such method also shows *matched/total factors* in the
list).

- A dropped factor of a flow the older biosphere does not have changes nothing:
  no exchange of the database can use that flow. This is most of what an older
  database drops (e.g. ecoinvent 3.12's methods on a 3.9.1 project: about 60% of
  the factors are dropped, almost all for substances added since).
- A flow that the older release has under another name or compartment loses its
  factor, and its impact with it. Measured on these projects: from 3.11 to 3.12
  no flow changed, from 3.10.1 to 3.12 two; but 3.10 removed the *lower
  stratosphere + upper troposphere* air compartment and renamed the ore-grade
  resource flows (*Copper, 0.52% in sulfide…*), so a 3.12 method on a 3.9.1 (or
  3.8) database misses about 10% of the factors that release's own method has
  there (aircraft emissions at altitude, metal resources).
- Factor values change between releases too (a few hundred of 600 methods
  between 3.11 and 3.12).

So a recent method bundle on an older database is fine for neighbouring
releases (3.10 to 3.12), and loses impacts on 3.9 and older. For an older
database, prefer the methods of its own release (those of its project, or
copied from a project of that release); copy a newer method to compare, or for
a method the older release lacks.

## Editing processes

**Edit mode** belongs to a window: the **pencil** at the top right of a process window (a tab, or a floating window;
**e**) turns it on and off, for the project open. The window being edited turns plum; the
rest of the page stays as it is. The left sidebar's *Changes* panel only tracks what is staged.


- **Exchanges and Information only.** While a window is edited it shows these two panels; the others come back when
  edit mode is turned off. Their rows and columns are those they have outside edit mode, and what can be changed is changed where it
  is:
  - *Exchanges*: the amount and the comment of every row are fields, and every row shows **⇄** and **×** after its name. **⇄** (or a
    double-click, or Enter, on the row) swaps the exchange: a search opens in the place of its name, filtered to start
    with on the processes whose *product* contains the current one (a flow: the flows of its name); change the filters,
    type words or pick a value with **?**, then pick one. The amount and the rest of the exchange stay. **×** removes it
    (it stays in its place, struck, with ↺ to put it back). **Right-click** a row (or Space) opens the window of its
    process or flow; no row is used in the tab while the window is edited. A product is not swapped: double-click it to
    type its name (its unit and, for co-products, allocation percentage are fields).
  - **(i)**, before them (or **i**), opens all the fields of an exchange under its row, in a frame
    around both, and closes them: the type of uncertainty and its parameters (a lognormal one by its SD², as in
    SimaPro), the pedigree scores, the formula, the variable name and the comment. The *Uncertainty*, *Pedigree*
    and *Formula* columns (right-click the headers to show them) show them too. The line under the list adds an
    exchange: choose its section, then search a process or a flow of the project (all its databases).
  - **From the keyboard**: ↑/↓ move between the rows; **→** enters the fields of a row, where ↑/↓ (and Enter, but in a
    comment) keep to the same column, ← and → move to the field before or after once the caret is at the end of the
    text (or all of it selected), and Esc goes back to the row. On a row, **i** goes into its details (Esc comes back; Esc on the row closes them),
    Enter edits its name and Space opens its menu.
  - *Information*: product, unit, name, location, and **whatever fields the dataset records**, under their own names
    (the app expects none of any particular database): short ones as rows, nested ones folded under their name, long
    texts under *Description*. All are typed in place; emptying one takes it away, and *+ Field* or *+ Text* adds one
    of any name (those the project uses are suggested). A number stays a number. The same for the other fields of the
    reference product's exchange. Database and code say what the dataset is and stay.
  - Units, locations and the values of fields are **suggested** from those the project already uses, units by their
    short form (kg, kWh) and grouped by what they measure; any other text can be typed.
  - The exchange under a row of the tree of an edited tab (**i**): the amount in the dataset of the process above (Enter).
- **A database built before this version** shows, outside edit mode, only the fields it kept: build it again to see
  all of them.
- **Descriptions are Markdown**: headings, lists, tables, quotes, code, **bold**, *italic* and links show formatted. In
  edit mode a click on a text turns it into its source. A line break stays one, `*` or `_` inside a word or a formula
  stay as typed, and any HTML shows as text.
- **Nothing is computed from a pedigree** or a **formula**: how scores add to an uncertainty is a database's own
  convention, so the SD² (and the one before the pedigree, where the database records it), the scores and the amount
  are each typed as recorded.
- **A description nested by name** (texts under names, as some imports store it) shows as headings and stays so in a
  database without a search index; Brightway's search takes one text, so in the others it is written as Markdown
  headings.
- **e** on the row of another process in a tree opens its window in edit mode.
- **Staged as you type.** Nothing is written to Brightway at once: each change is *staged*, and listed in the *Changes*
  panel as git shows changes, the lines removed (−) and added (+) of each process. What cannot be staged yet (an
  amount missing, percentages not adding up to 100) says why, at the foot of the panel and in the list. A change undone
  by hand (an amount typed back) leaves the list; **×** discards one, *Discard all* all of them. A click on a name opens
  its window. The staged changes are kept by the server (`data/staged`), so they survive a reload; the icon of the
  panel counts them, and while the panel is hidden the status bar says how many there are.
- **Preview** (the *Changes* panel) shows the results with the changed amounts, **in the app only**: nothing is written
  to Brightway, so notebooks and Activity Browser do not see it. It takes a few seconds, ecoinvent included. While it
  shows, a banner under the title bar says how many changes are not in Brightway, the results that changed are marked
  ◆, and *Discard preview* goes back (the changes stay staged). Edited a change since? *Preview again*.
  - Previewed: amounts of exchanges, amounts of products and allocation percentages of existing datasets.
  - Left out, and named in the banner: new and deleted datasets; added, removed and replaced exchanges; added and
    removed co-products; elementary flows and impact models. So is a dataset whose stored exchanges no longer give the
    built results (rebuild first).
  - Changes of names, comments and other fields do not change results: the preview does not show them.
- **Update Brightway** writes the staged changes in one transaction, processes the databases and builds the project
  again (it keeps being served until the new one is ready). This **can take several minutes on large databases**. A
  failed update makes nothing: the error says which change, and they stay staged. After a preview, the banner then says
  whether the rebuilt results match it, and for which processes they differ.
- **Changed elsewhere?** A dataset or flow that another program wrote since you staged a change of it is not written
  over: neither previewed nor updated. Discard that change and edit it again. (Changes of impact models, and changes
  staged by an earlier version, are not checked.)
- **⋯** of a process window being edited: *Delete* (staged like any change; *Undo delete* takes it back, and the changes staged before on that process are gone). A process another one uses cannot be
  deleted (unless that one is staged for deletion, earlier in the list).
- **New process** and **New from template…** (the buttons of the *Changes* panel): a name, a location and a database of
  the project, or a new one. The first starts empty; the second asks for a **template**, any process of the project
  (ecoinvent included), and the new one starts as a copy of it, with its products, exchanges, uncertainties, fields; the
  template is not changed. (Negative technosphere inputs of a template are read as waste to treatment when what
  supplies them treats waste, else as avoided products.) *Waste to treatment* is an output: its search offers the
  processes that treat a waste, those whose product is made in a negative quantity. A treatment sold as a service (a
  positive product) is an *input from technosphere*. *Create* stages the new process and opens its window in edit mode,
  where it is filled in. A process with co-products goes into a database with Brightway's `multifunctional` backend
  (such as a new one made here): it is split into one allocated process per product, as for an imported SimaPro CSV,
  each product taking its percentage of every input and emission. A staged process cannot yet be used as an input by
  another staged one.
- **Any process can be edited**, ecoinvent's included (lock the databases you want to keep as they are). Only what you
  change is written: exchanges are changed one by one, and the rest stays as it was. Edited processes keep their
  products' identity, so the datasets using them stay linked and their results follow. A product another dataset uses
  cannot be removed. A tab finds its process by name and location: after one of them is changed and written, choose
  the process again.
- **Impacts that may be wrong are greyed out**: in a window being edited once staged changes affect its database
  (theirs, and the databases using them), and everywhere when the project changed since it was built. The status
  bar then shows **Rebuild required**, and *Projects* marks the project *outdated*.
  The tree and the impacts are those of the last build, unless a preview is shown.
- **Lock a database** (*Projects*, the padlock of its row): nothing in it can be edited, deleted or added to,
  whichever database is open when one of its processes is reached.
  The lock is kept by the server (`data/locks.json`) and enforced when changes are staged and again when they are
  applied. Copying from a locked database is fine.

## Adding Agribalyse (or another SimaPro CSV database)

Agribalyse is imported into the same Brightway project as ecoinvent (it
uses ecoinvent processes), then loaded in the app next to ecoinvent. This needs ecoinvent 3.9.1
imported first, in a project of your Brightway folder (**+ Add database** in **Projects**). The commands
below use the project `lca_viewer_ei391` and the database `ecoinvent-3.9.1-cutoff`: replace them with yours.
Details and caveats:
[docs/data-import.md](data-import.md).

**1. Get the Agribalyse 3.2 SimaPro CSV.** There is no ready-made Brightway
download. Fill in the form on the
[SimaPro Agribalyse page](https://simapro.com/products/agribalyse-agricultural-database/)
(an ecoinvent licence is required). Unzip the export into `data/agribalyse/`,
e.g. `data/agribalyse/AGB32_final.CSV`.

**2. Import it**, linked to ecoinvent. Run this in the `lca_viewer`
environment (manual setup, step 2, and step 4 if you set `BRIGHTWAY2_DIR`). It
takes a few minutes and needs internet access (unit definitions are fetched
online).

```bash
lca-viewer import simapro-csv data/agribalyse/AGB32_final.CSV --project lca_viewer_ei391 --database agribalyse-3.2 --link-to ecoinvent-3.9.1-cutoff
```

When some inputs or emissions can't be linked, nothing is written and they
are listed in `data/import-agribalyse-3.2-unlinked.csv`. Check the list, then
re-run with `--unlinked drop` to import without them. In the app, choose this
before importing (*Import without them, and list them*), so that the export
is read only once.

The SimaPro export of Agribalyse carries the ecoinvent processes it uses as
aggregated copies (`…| Cut-off, S - Copied from Ecoinvent`, about 1,800 of
them, with 96 % of the file's elementary flows). With ecoinvent ticked as a
background database, they are replaced by links to the real ecoinvent
processes of the project, so the tree shows ecoinvent's product systems.
Elementary flows are linked with Flowmapper's and ecoinvent's
correspondences; with Agribalyse 3.1 and ecoinvent 3.8, about 1,500 flows
that ecoinvent 3.8 lacks remain (pesticides in forest soil, "Biological pest
controls", "Water, green water", 9 % of Agribalyse's own emission exchanges):
the project's impact methods could not characterise them, as they only cover
flows of its biosphere. Details:
[docs/data-import.md](data-import.md).

**3. Open it** in the app: **Projects**, folder *lca_viewer*, project
`lca_viewer_ei391`, then **Build and open** next to the project: ecoinvent and Agribalyse open together. Without the
app, `lca-viewer build --project lca_viewer_ei391 --database agribalyse-3.2
--output data/cache/agb32` builds Agribalyse with the ecoinvent processes it uses into a model of its own, and
`lca-viewer serve --model data/cache/agb32` serves it.

Each open project takes its own memory: close those you do not use.

## Using the explorer on the shared server (SSH)

For people with access to the team server, where the app already runs with
ecoinvent 3.9.1 cut-off. It is only reachable from the server itself
(`127.0.0.1:8765`), so you view it in your own browser through an SSH tunnel.
Nothing needs to be installed on your computer besides an SSH client
(built into macOS, Linux and Windows 10+ PowerShell).

Replace `<user>`, `<host>` and `<ssh-port>` with the values you normally use
to log in to the server.

If the server runs a version changed from a release (local fixes, extra
features), the AGPL asks that its users can get that source: commit the
changes to a public branch or fork and point `SOURCE_URL` at the top of
`src/lca_viewer/static/js/api.js` to it, so the **Source** icon (`</>`) of the
status bar leads there.

**1. Open a tunnel** from your computer and keep this terminal open:

```bash
ssh -L 8765:127.0.0.1:8765 -p <ssh-port> <user>@<host>
```

**2. In that SSH session, check whether the explorer is already running**:

```bash
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:8765/
```

`200` means it is running: go to step 4. Anything else: start it (step 3).

**3. Start it** (takes ~5 s; it keeps running after you log out):

```bash
nohup /home/user1/fileshare/adrienburg/lca_viewer/scripts/serve.sh > /tmp/lca_viewer.log 2>&1 &
```

**4. Open http://localhost:8765** in your browser on your computer.

Several people can use the same running server at the same time: each
browser keeps its own tree, groups and charts.

- **Port 8765 already used on your computer?** Pick another local port, e.g.
  `ssh -L 8800:127.0.0.1:8765 …` and open http://localhost:8800.
- **Stop the server** (from an SSH session):
  `pkill -f "lca-viewer serve"` — this stops it for everyone.
- **Logs**: `/tmp/lca_viewer.log`.
- **Account**: log in as `user1` (the only account on this server). The
  script uses files under `/home/user1` (code and its `.venv`, uv, the cached
  ecoinvent database), which other accounts cannot read.
- **After an update of the code**, restart the server: the script first brings
  `.venv` to the new `uv.lock` (this needs uv installed for `user1`, and the
  internet when packages changed).

## Manual setup, step by step

What `lca_explorer.cmd` does, one command at a time. Run every command from the repository folder.

### 1. Install uv

[uv](https://docs.astral.sh/uv/getting-started/installation/) installs Python and the packages. It needs no admin
rights:

```powershell
powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
```

```bash
curl -LsSf https://astral.sh/uv/install.sh | sh
```

Then open a new terminal.

### 2. Install the app

```bash
uv sync --no-dev --extra brightway --extra fast
```

uv downloads Python 3.12 if needed and installs the packages in `.venv`, in the folder, at the versions of `uv.lock`
(the ones the tests pass with). The fast solver (`fast`) needs an Intel or AMD processor: elsewhere, as on a Mac with
an Apple chip, it is left out by itself. There is no environment to activate: `uv run` uses this folder's.

**An environment of your own instead** (one with your own Brightway, say; Python 3.10 or later), with whatever
versions fit there:

```bash
uv pip install --python <path of its python> -e ".[brightway,fast]"
```

Then, in that environment activated, step 4 is `lca-viewer serve --open`. Its packages are yours to update: after an
update of the app, run this command (or `lca_explorer setup --python …`) again.

### 3. Choose where Brightway keeps its data (optional)

The app uses Brightway's data folder, the one Brightway and Activity Browser use: `BRIGHTWAY2_DIR` if you set
it, otherwise Brightway's default folder. To keep these projects apart, e.g. in `data/brightway`, set
`BRIGHTWAY2_DIR` in **every new terminal** before `lca-viewer serve`.

```powershell
New-Item -ItemType Directory -Force data\brightway; $env:BRIGHTWAY2_DIR = "$PWD\data\brightway"
```

```bash
mkdir -p data/brightway && export BRIGHTWAY2_DIR=$PWD/data/brightway
```

### 4. Start the app

```bash
uv run --no-dev --extra brightway --extra fast lca-viewer serve --open
```

The app opens in your browser at **http://localhost:8765** (or 8766, 8767… if another program already
uses that port: the terminal says which). It stops with its browser tab: closing the last tab of the app
asks first (the browser's own "Leave site?"), and once it is closed the app stops a few seconds later, after
an import or a build under way finishes (a reload does not stop it). A browser that quits, crashes or closes the
tab without a word is noticed too: a tab not heard of for 30 s counts as closed (2½ minutes for a tab hidden in the
background, which browsers slow down), so the app stops within about 40 s then. Closing the tab is how the app is shut down (the page has no
button for it); Ctrl+C in the terminal stops it too. The terminal shows the app's port and process id (PID).
`lca_explorer.cmd` runs it in the background instead, with its output in `data/server.log`: its terminal only shows
the port and PID, and closes by itself when the app stops (closing it, or Ctrl+C there, leaves the app running). It starts with no database:
load one from **Projects**, or import one with **+ Add database** (see above). Next time, only this step is
needed.

### If something goes wrong

- **`lca-viewer` is not recognised**: put `uv run` before it, from the repository folder.
- **`uv` is not recognised**: open a new terminal after installing it, or give its full path (installed by
  `lca_explorer`: `.local\bin\uv.exe` in your user folder, `~/.local/bin/uv` on macOS and Linux).
- **Start again from scratch**: delete the `.venv` folder (not `data`) and start the app. uv keeps the Pythons and
  packages it downloaded in the folders that `uv python dir` and `uv cache dir` show.

## Development

Install [uv](https://docs.astral.sh/uv/getting-started/installation/), then, in the folder of a clone or of a git
worktree:

```bash
uv run pytest tests -q
```

`uv run` first creates or updates the folder's `.venv` (the app with Brightway and the fast solver, editable, and the
test tools of the `dev` group of `pyproject.toml`), so each folder runs its own code with nothing to activate and no
`PYTHONPATH`. The page's tests also need [Node.js](https://nodejs.org/) (skipped without it).

The slow tests, the page's flows through the API (each job an `lca-viewer` process),
are skipped unless you add `--slow`.

Code contributed to LCA Explorer is under its licence, the GNU AGPL 3.0 or
later ([README](../README.md#licence)). A new source file starts with the
two lines of the others:

```python
# SPDX-FileCopyrightText: 2026 Adrien Burg and LCA Explorer contributors
# SPDX-License-Identifier: AGPL-3.0-or-later
```

`uv run lca-viewer serve --reload` serves the app and restarts it when Python code changes;
front-end files (`src/lca_viewer/static/`) only need a browser reload
(Ctrl+Shift+R). After changing the dependencies or the version in
`pyproject.toml`, run `uv lock` and commit `uv.lock`; `uv lock --upgrade-package <name>` takes a newer version of a
package. More in [environment.md](environment.md) and
[README.md](README.md).
