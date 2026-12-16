# Excel Planning Uploader Pro — SAP Analytics Cloud Custom Widget

> Enterprise-grade Web Component for SAP Analytics Cloud (SAC) **v3.19.0** — Multi-sheet Excel/CSV/TXT consolidation, configurable validation semaphores, Assisted Code Auto-Fix, Full load engine with Replace/Update/Append modes, **direct DIS write-back to SAC planning models**, persistent quick-action bar, drill-down Audit Monitor with multi-format exports, **Joule AI Copilot (Claude Sonnet 5.5 via SAP BTP AI Core, OAuth2 automático)**, and SAP Fiori Horizon UX.

**Vendor:** Jose Enriquez SixSevenGroup

---

## What It Does

**Excel Planning Uploader Pro** lets SAC planning users upload one or more Excel workbooks (or CSV/TXT files), select individual sheets, validate every cell against configurable business rules before the data reaches SAP Analytics Cloud, and produce a full audit trail of every action taken during the load.

---

## Key Features

### ⚡ Quick Action Bar
A persistent strip between the header and nav tabs — always visible regardless of active tab or wizard step:

| Button | Action |
|--------|--------|
| **🔄 Refresh** | Fires the `dataReady` SAC event to refresh `Table_1` without uploading data. Always enabled. |
| **🚀 Sync to SAC** | Runs all pre-flight checks and triggers the DIS upload in one click from anywhere. |
| **📢 Publish** | Fires the `publishRequested` SAC event immediately from any tab. |

The status strip shows row count, live semaphore signal, and active Version + Period target.

### 📑 Multi-File & Multi-Sheet Consolidation
- Drag & drop (or browse) multiple `.xlsx`, `.xls`, `.xlsm`, `.csv`, or `.txt` files simultaneously
- Sheet-level selection per workbook — include or exclude individual tabs
- Business audit comment per file, persisted in the audit trail
- Re-parse with updated settings (delimiter, number format, header row) without re-uploading

### 🛠️ Format & Delimiter Configuration
- Auto-detect format (Excel / Flat file)
- Delimiter: Auto, Tab, Semicolon, Comma, Pipe
- Number format: Standard `1,234.56` or European `1.234,56 → 1234.56`
- Configurable header row offset (1–20)

### 🚦 Validation Rules Engine
Four severity levels, each with a configurable colour semaphore:

| Severity | Semaphore | Behaviour |
|----------|-----------|-----------|
| **Blocking** | 🔴 Red | Prevents synchronisation until resolved |
| **Preventive** | 🟡 Amber | Requires explicit sign-off before sync |
| **Check** | 🟣 Purple | Cell-level verification by the user |
| **Info** | 🔵 Blue | Guidance only, no block |

**Rule types:** `IN_LIST`, `NUMERIC_RANGE`, `STARTS_WITH`, `REGEX`, `UNIQUE`, `ASSISTED_CODE`

**Per-rule options:**
- `scopeFiles`: apply to `ALL` workbooks or specific filenames
- `startDate` / `endDate`: temporal validity window
- `autoFix`: JavaScript expression to repair the cell automatically (`✨`)
- Rule cloning (`📋 Clone`) and inline scope editor — no browser popups

### ✨ Assisted Code Auto-Fix
Write arbitrary JavaScript expressions that receive `value`, `num`, and the full `row` object. Compiled rule functions are **cached per rule ID** — compiled with `new Function()` once per session, reused on every subsequent validation pass.

### 🧱 Dynamic Schema Management
- Add or remove mandatory columns at runtime
- Schema persisted in `localStorage`; new columns backfilled with empty strings on existing rows

### ✏️ Inline Grid Editing
- `contenteditable` cells in Step 3
- Bulk Fill: fill empty cells or overwrite all visible rows in a column
- Add manual row, clone row (`⧉`), delete row — all tracked in the audit log

### 🛡️ Audit Monitor
Every successful synchronisation creates an immutable audit record containing:
- Load ID, strategy, import method, timestamp, SAP user
- Committed row snapshot with per-cell edit history
- User actions log (cell edits, auto-fixes, rule changes, bulk fills, verified checks)
- Applied validation rules snapshot
- Full JSON payload dispatched to SAC

#### Export formats
| Format | Output |
|--------|--------|
| `.xlsx` | Multi-sheet Excel: Data Snapshot, Workbooks & Comments, Audit Activity Log |
| `.csv` | Comma-separated flat file |
| `.txt` | Tab-delimited text file |
| `.json` | Full audit certificate (single record) |

Custom export configurator: select exact column count, toggle business comments, toggle full audit trail.

### ❓ Interactive Help Guide & What's New
Built-in overlays in the header — **? Help** shows step-by-step documentation; **★ What's New** shows version history with roadmap. Both open inline without leaving the widget.

---

## Technical Notes

| Item | Detail |
|------|--------|
| **Custom element tag** | `<custom-excel-uploader-pro>` |
| **Shadow DOM** | `mode: 'open'` |
| **XLSX library** | SheetJS `0.18.5`, loaded from CDN automatically if not already present |
| **Persistence** | `localStorage` keys: `sac_required_cols`, `sac_validation_rules_v9`, `sac_audit_history_v9`, `sac_dis_model_id`, `sac_dis_guid`, `sac_dis_model_desc` |
| **SAC integration** | Dispatches `propertiesChanged` custom event with `validatedDataJson` property |
| **DIS write-back** | GUID resolution → CSRF → POST CSV to model endpoint → auto-poll until `SUCCESSFUL` |
| **CDN** | jsDelivr pinned to commit hash — immutable, no surprise cache |

---

## SAC DIS Write-Back

The widget writes directly to a native SAC planning model using the **Data Import Service (DIS) REST API**:

1. **GUID resolution** — the technical name (e.g. `PLAN_CAPEX_PLANNING`) is resolved automatically to the internal DIS GUID by calling `GET /api/v1/dataimport/models`. Cached in `localStorage`.
2. **CSRF token** — fetched from the model-specific endpoint: `GET /models/{GUID}/{importType}` with `x-csrf-token: fetch`.
3. **Create job + upload CSV** — `POST /models/{GUID}/privateFactData` with `Content-Type: text/csv`. Single HTTP call; returns `{ jobID }`.
4. **Run** (optional) — `POST /jobs/{jobId}/run`. If the endpoint returns 405 (auto-execute tenant), skipped silently.
5. **Poll** — `GET /jobs/{jobId}` polled every 3 s until status is `SUCCESSFUL`.

**Authentication:** SAC session cookies (`credentials: 'include'`). No OAuth Bearer token required.

### SAC Load Target — MODEL ID & MODEL NAME

- **MODEL ID** — enter the technical name of the planning model (e.g. `PLAN_CAPEX_PLANNING`). GUID resolved automatically.
- **MODEL NAME** — read-only display field. Shows the model's friendly description once connected. Persists via `localStorage`.

### Model Picker (🔍 SAC button)
Click **🔍 SAC** to browse available models:
- Technical name shown as primary label (blue, bold); description as subtitle; GUID in monospace
- Grouped: **📋 Planning** (privateFactData) first · **📊 Actual / Others** (factData)
- Real-time search filtering by technical name, description, or GUID
- Active model marked with ✓ and blue background
- Full keyboard navigation: ↑↓ move rows, Enter selects, Escape closes

---

## SAC Story Wiring

### Refresh button
In the SAC story, connect `ExcelUploaderPro_1 → onDataReady` to:
```javascript
Table_1.getDataSource().refreshData();
```

### Publish button
Connect `ExcelUploaderPro_1 → onPublishRequested` to your data action:
```javascript
var ver = ExcelUploaderPro_1.targetVersion;
var dat = ExcelUploaderPro_1.targetDate;
Table_1.getDataSource().triggerDataAction("DataAction_1");
```

### Client-side accumulation (Update mode)
Add this to `Table_1 → onResultChanged` to enable per-row accumulation:
```javascript
var data = Table_1.getDataBinding().getData();
var rows = [];
var i;
for (i = 0; i < data.rows.length; i++) {
  var r = data.rows[i];
  rows.push({
    CAPEX_ITEM:  r["CAPEX_ITEM"],
    AMOUNT:      parseFloat(r["AMOUNT"] || r["H1"] || 0),
    COMPANY:     r["COMPANY"],
    COSTCENTER:  r["COSTCENTER"],
    ASSET_CLASS: r["ASSET_CLASS"],
    CAPITALIZED: r["CAPITALIZED"]
  });
}
ExcelUploaderPro_1.existingDataInfo = JSON.stringify({
  rowCount: rows.length,
  hasData:  rows.length > 0,
  rows:     rows
});
```

---

## Installation

1. Copy `excel-uploader.js` to your SAC custom widget project.
2. Upload `webcomponent.json` to your SAC tenant (Administration → Custom Widgets).
3. Add `<custom-excel-uploader-pro>` to your SAC story or application.
4. Do **Cmd+Shift+R** (Mac) or **Ctrl+Shift+R** (Windows) in the browser to bypass the jsDelivr CDN cache after updating the manifest.

SheetJS is fetched from CDN on first load. If your SAC tenant blocks external CDN requests, bundle `xlsx.full.min.js` locally and load it before this widget.

---

## Changelog

See [CHANGELOG.md](CHANGELOG.md) for the full version history.

### Recent releases

| Version | Date | Summary |
|---------|------|---------|
| **3.19.0** | 2026-12-16 | Joule: Claude Sonnet 5.5 via SAP AI Core — formato Anthropic nativo (/invoke, bedrock-2023-05-31) |
| **3.18.0** | 2026-12-16 | Joule: SAP BTP AI Core — 2 propiedades (aiServiceKey + aiDeploymentId), OAuth2 automático, elimina Groq |
| **3.17.1** | 2026-12-15 | Patch: tool orphaning en Joule (HTTP 400 permanente tras slice de historial), appendNoData falso positivo en Append mode |
| **3.17.0** | 2026-12-14 | Bug fix CORS: Joule migra a Groq (Qwen3.8 27B) — NVIDIA NIM no enviaba Access-Control-Allow-Origin |
| **3.16.0** | 2026-12-14 | Joule: migración a NVIDIA NIM (Mistral Large, OpenAI-compatible), aiGeminiKey → aiApiKey |
| **3.15.1** | 2026-12-14 | Joule patch: apply_autofixes stats reales, history trimming (20 msgs), chips siempre visibles, roadmap corregido |
| **3.15.0** | 2026-12-13 | Joule: botón en cabecera + Gemini 2.0 Flash gratuito (1 API key), eliminado SAP BTP AI Core |
| **3.14.0** | 2026-12-13 | Joule como panel flotante activo: tool use Anthropic, 10 herramientas, action cards, chips contextuales por pestaña, 2 bugs críticos corregidos |
| **3.13.1** | 2026-12-12 | Bug fix: 3 errores en _jouBuildContext — _requiredCols→_requiredColumns, _fileQueue→_filesQueue, _computeStats→_validateRows(); roadmap actualizado |
| **3.13.0** | 2026-12-03 | 3 nuevas features: persistencia por historia SAC, Append seguro, Joule AI Copilot (5ª pestaña) |
| **3.12.6** | 2026-12-03 | Code cleanup: removed remaining diagnostic console calls in _resolveDISModelId and _pollJobStatus |
| **3.12.5** | 2026-12-02 | Code cleanup: removed all diagnostic console.log noise (19 calls) |
| **3.12.4** | 2026-12-02 | Dead code removal: stale header comment, 8 dead CSS rules, dead event listener |
| **3.12.3** | 2026-11-30 | 5 product bug fixes + header/topSyncBtn polish |
| **3.12.2** | 2026-11-26 | 🔄 Refresh button in quick-action bar |
| **3.12.1** | 2026-11-26 | Shadow DOM keyboard nav fix + topSyncBtn guard |
| **3.12.0** | 2026-11-26 | Quick action bar: 🚀 Sync, 📢 Publish, status strip |
| **3.11.11** | 2026-11-26 | Dead code removal, localStorage audit trimming, `new Function` safety |
| **3.11.10** | 2026-11-26 | Model browser Shadow DOM close bug fix + keyboard nav |
| **3.11.9** | 2026-11-26 | `targetVersion` / `targetDate` exposed as SAC properties |
| **3.11.8** | 2026-11-26 | 🔍 SAC model browser button fix |
| **3.11.7** | 2026-11-26 | Confirm dialog SAP Fiori light theme |
| **3.11.1** | 2026-11-25 | Update vs Append fix, Version/Date accumulation filter, Roadmap tab |
| **3.11.0** | 2026-11-25 | 3 bug fixes + client-side accumulation for Update mode |
| **3.10.0** | 2026-11-25 | Auto-reload SAC page after LOAD COMPLETE |
