/**
 * ExcelUploaderPro — SAP Analytics Cloud Custom Widget
 * Version: 3.19.2
 * Requires: SheetJS (loaded via CDN automatically if not present)
 * Tag:      <custom-excel-uploader-pro>
 */
if (typeof ExcelUploaderPro === 'undefined') {

const _EPM_VERSION = '3.19.3';

const _EPM_CHANGELOG = [
  { v: '3.19.3', date: '2026-12-17', title: 'Bug fixes & improvements: builder panel, Joule context, EU numbers, DIS CSRF, OAuth2',
    items: [
      'Fix B1: webcomponent.json ahora incluye entrada "builder" para custom-excel-uploader-builder — el panel de configuración de SAC Application Builder ya se carga correctamente.',
      'Fix B2: Añadidos setters en el widget principal (requiredColumns, targetVersion, targetDate, pageSize, expectedSheetName, strictColumns, strictOrder, allowPartialUpload, allowUserRules) — el builder panel ahora está plenamente conectado con el widget.',
      'Fix B3: _jouBuildContext() usaba m.prefix/suffix/uppercase etc. para detectar transformaciones, pero _transformMap solo tiene {fixed, source}. Corregido al mismo criterio que _renderTransformConvertTab() — Joule ahora ve correctamente las transformaciones configuradas.',
      'Fix B4: _normalizeCellValue() no convertía enteros en formato EU con separador de miles (p.ej. "1.234"). El regex ahora acepta parte decimal opcional.',
      'Fix B5: _callDISApi() no comprobaba csrfResp.ok antes de leer el token. Se lanza error descriptivo si el fetch CSRF devuelve 4xx/5xx.',
      'Fix B6: _aiGetToken() tenía resp.json() sin try/catch — si XSUAA devolvía HTML el panel Joule quedaba bloqueado en "pensando…". Ahora captura el error con mensaje claro.',
      'Mejora M1: _jouBuildContext() ya no llama _validateRows() como efecto lateral; usa _getAlertStats() sobre los alerts ya calculados.',
      'Mejora M2: max_tokens en _jouSend() subido de 1500 a 4096 — evita respuestas truncadas en tool use con múltiples acciones.',
      'Mejora M3: _callDISApi() re-hace el fetch CSRF si el data upload devuelve 403 en tenants de 2 pasos con tokens de un solo uso.',
      'Mejora M5: set aiServiceKey() valida que el valor sea JSON válido e informa al usuario inmediatamente en el panel Joule en lugar de esperar al primer mensaje.',
      'Mejora M6: set targetVersion() y set targetDate() añadidos como setters reales — las historias SAC pueden ahora establecer la versión y periodo objetivo por script.',
    ] },
  { v: '3.19.2', date: '2026-12-16', title: 'UX: ayudas y roadmap actualizados — Joule en Help + Q4 2026 actualizado',
    items: [
      'Roadmap Q4 2026: item de Joule actualizado de "Groq / Llama 3.3" a "Claude Sonnet 5.5 via SAP BTP AI Core" (v3.14.0–v3.19.1).',
      'Help modal: añadido Step 5 — Joule AI Copilot. Explica las 2 propiedades en SAC Builder (aiServiceKey + aiDeploymentId) y qué puede hacer Joule.',
      'Help modal: subtitle actualizado para incluir "Joule AI".',
    ] },
  { v: '3.19.1', date: '2026-12-16', title: 'Patch: 3 bug fixes en Joule Anthropic — tool_result strip, texto mixto, array vacío',
    items: [
      'Fix crítico: doPost() ahora recibe el array de mensajes como parámetro (apiMsgs) en vez de llamar a buildApiMessages() internamente. Esto evita que el segundo doPost() (tras tool execution) vuelva a recortar _jouMessages y pierda los tool_result blocks → HTTP 400 permanente.',
      'Fix: Rendering de mensajes con content array mixto (text + tool_use). Antes Array.isArray() devolvía vacío incluso si había texto visible. Ahora extrae y renderiza los text blocks del array.',
      'Fix: buildApiMessages() devuelve [{role:"user", content: message}] si el recorte de historial deja el array vacío, evitando HTTP 400 por messages:[].',
    ] },
  { v: '3.19.0', date: '2026-12-16', title: 'Joule: Claude Sonnet 5.5 via SAP AI Core — formato Anthropic nativo',
    items: [
      'Deployment d91e28ad2955c3aa usa Claude Sonnet 5.5 con formato Anthropic (bedrock-2023-05-31), no OpenAI-compatible.',
      'Endpoint cambiado a /invoke; header AI-Resource-Group: default requerido.',
      '_jouTools() ahora usa formato Anthropic: {name, description, input_schema} en vez del wrapper OpenAI {type:"function", function:{...}}.',
      'Mensajes de herramientas ahora en formato Anthropic: tool_use en content del assistant, tool_result en content del user.',
      'getApiMessages() actualizado: descarta hasta encontrar el primer user con content de texto (string).',
      'Rendering actualizado: salta mensajes con content array (tool_use/tool_result internos).',
    ] },
  { v: '3.18.0', date: '2026-12-16', title: 'Joule: SAP BTP AI Core — 2 propiedades, OAuth2 automático',
    items: [
      'Joule migra de Groq a SAP BTP AI Core con solo 2 propiedades en SAC Builder: aiServiceKey (pega el JSON completo de la Service Key) y aiDeploymentId (el Deployment ID).',
      'El widget parsea automáticamente el JSON de la Service Key para extraer clientId, clientSecret, tokenUrl y AI_API_URL.',
      'OAuth2 token (client_credentials) se obtiene y cachea automáticamente; se renueva antes de que expire.',
      'Endpoint: {AI_API_URL}/v2/inference/deployments/{deploymentId}/chat/completions (formato OpenAI-compatible).',
      'Eliminada la propiedad aiApiKey (Groq). Panel actualizado: "Powered by SAP BTP AI Core".',
    ] },
  { v: '3.17.1', date: '2026-12-15', title: 'Patch: 2 bug fixes — tool orphaning + appendNoData false positive',
    items: [
      'Fix: getApiMessages() en _jouSend() ahora descarta mensajes role:"tool" huérfanos al inicio del slice(-20). Un corte de historial a mitad de un par assistant(tool_calls)→tool causaba HTTP 400 permanente en Groq/OpenAI.',
      'Fix: appendNoData ahora compara con null en vez de !rows?.length. Con existingDataInfo configurado pero rows=[] (modelo SAC vacío para ese filtro) ya no se muestra el banner de advertencia Append sin datos.',
    ] },
  { v: '3.17.0', date: '2026-12-14', title: 'Joule: migración a Groq (Llama 3.3 70B) — CORS fix',
    items: [
      'Bug crítico: NVIDIA NIM (integrate.api.nvidia.com) no envía cabeceras CORS, bloqueando todas las llamadas desde el navegador SAC.',
      'Joule migra a Groq (api.groq.com) con el modelo qwen/qwen3.8-27b (Qwen3), que soporta CORS nativo desde el navegador y tool calling completo.',
      'Groq es completamente gratuito (console.groq.com) y mantiene el mismo formato OpenAI-compatible, sin cambios en la UX.',
      'Config banner actualizado: muestra instrucciones para obtener clave gratuita en console.groq.com.',
      'Panel Joule: "Powered by Groq".',
    ] },
  { v: '3.16.0', date: '2026-12-14', title: 'Joule: migración a NVIDIA NIM (Mistral Large, OpenAI-compatible)',
    items: [
      'Joule migra de Google Gemini a NVIDIA NIM (integrate.api.nvidia.com) usando el modelo mistralai/mistral-large-4-1t-a52b.',
      'Formato de API cambiado de Gemini nativo ({role,parts}) a OpenAI-compatible ({role,content}) — funciona con cualquier proveedor OpenAI-compatible.',
      'Tool use ahora usa el formato OpenAI: tools=[{type:"function",function:{...}}], tool_calls en assistant, role:"tool" para resultados.',
      'Propiedad renombrada: aiGeminiKey → aiApiKey en el widget y en webcomponent.json.',
      'Config banner actualizado: muestra aiApiKey y enlace a build.nvidia.com.',
      'Panel Joule: "Powered by NVIDIA NIM".',
    ] },
  { v: '3.15.1', date: '2026-12-14', title: 'Joule patch: apply_autofixes stats reales, history trimming (20 msgs), chips siempre visibles',
    items: [
      'apply_autofixes ahora reporta cuántas celdas corrigió realmente (fixableCells antes/después); antes devolvía siempre "Auto-correcciones aplicadas." sin datos.',
      'History trimming: _jouSend() envía a Gemini como máximo los últimos 20 mensajes para prevenir token overflow en conversaciones largas. El historial completo sigue visible en el panel.',
      'Chips contextuales siempre visibles en la barra inferior del panel (antes desaparecían tras el primer mensaje).',
      'Roadmap entry de Joule en Q4 2026 actualizado a v3.14.0–v3.15.0 con mención a Gemini y botón en header.',
    ] },
  { v: '3.15.0', date: '2026-12-13', title: 'Joule: botón en header + Gemini 2.0 Flash gratuito (1 sola API key)',
    items: [
      'Joule migra de SAP BTP AI Core (5 propiedades OAuth2) a Google Gemini 2.0 Flash — solo requiere una API key gratuita de Google AI Studio (aiGeminiKey).',
      'Botón Joule en la cabecera del widget con el logo SAP sun-rays, estilo consistente con los otros botones del header. El FAB flotante de la esquina inferior derecha ha sido eliminado.',
      'El panel deslizante de Joule sigue funcionando igual (overlay desde la derecha, 360px).',
      'Formato de mensajes actualizado al formato nativo de Gemini: {role, parts:[{text}|{functionCall}|{functionResponse}]}.',
      'Tool use adaptado a Gemini: input_schema → parameters; function_declarations wrapper; funcCall/functionResponse en vez de tool_use/tool_result.',
      'Herramientas run_validation y apply_autofixes ahora usan un parámetro dummy (Gemini no admite properties: {} vacío).',
      'Eliminada la capa de autenticación OAuth2 (_aiGetToken); eliminadas las 5 propiedades SAP BTP del manifest.',
    ] },
  { v: '3.14.0', date: '2026-12-13', title: 'Joule AI — panel flotante activo con tool use (Anthropic)',
    items: [
      'Joule deja de ser una 5ª pestaña y se convierte en un panel deslizante desde la derecha, disponible en todas las pestañas del widget.',
      'Nuevo botón flotante ✨ (posición absoluta bottom-right del main-card, z-index 100) que abre/cierra el panel sin salir de ninguna pestaña.',
      'Integración completa de Anthropic tool use: Joule puede ejecutar acciones reales — añadir/eliminar reglas de validación, establecer columnas requeridas, cambiar método de importación, configurar versión y periodo, navegar entre pestañas, lanzar validación y aplicar auto-correcciones.',
      'Nuevo método _jouTools(): 10 herramientas (navigate_to_tab, add_validation_rule, delete_validation_rule, set_required_columns, set_import_method, set_target_version, set_target_date, run_validation, apply_autofixes, add_conversion_rule).',
      'Nuevo método _jouExecuteTool(name, input): ejecutor de acciones sobre el estado del widget con retorno {ok, summary}.',
      '_jouSend() implementa el loop de tool use completo: primera respuesta → herramientas → tool_results → segunda respuesta con texto final.',
      'Action confirmation cards: tras cada acción, el último mensaje de Joule muestra tarjetas verdes/ámbar con el resumen de lo ejecutado.',
      'Chips contextuales por pestaña activa: cada pestaña muestra sugerencias relevantes cuando no hay mensajes.',
      '_jouBuildContext() enriquecido: pestaña activa, reglas activas (máx 15), columnas de transformación, conversión y columnas excluidas del DIS.',
      'Bugs críticos corregidos: _jouBuildContext() y run_validation usaban el valor de retorno de _validateRows() (undefined) en vez de _getAlertStats(); ahora separados correctamente.',
      '_jouTools() ahora usa columnas reales del fichero cargado (this._rows) como sugerencia al modelo, en vez de solo las requeridas.',
    ] },
  { v: '3.12.3', date: '2026-11-30', title: 'Fix: 5 product bugs — compiled rules sentinel, picker sort, shadow blur, history trim, picker error close',
    items: [
      'Fix Bug 1: _evalAssistedCode null sentinel — replaced !this._compiledRules[key] with !(key in this._compiledRules) and === null check so a rule compiled to null (error result) is never recompiled on every call.',
      'Fix Bug 2: Model picker active-model sort — comparison now uses a.id === curId instead of (a.name || a.id) === curId; the name is a human-readable label that never matched the technical ID stored in _sacModelId.',
      'Fix Bug 3: Shadow DOM blur — model picker close now calls this._shadow.activeElement.blur() first; falls back to document.activeElement only if shadow has nothing focused, avoiding blur on the shadow host.',
      'Fix Bug 4: _saveHistory() memory leak — this._history is now trimmed in memory (this._history = this._history.slice(0,30)) before serialising, so the in-memory array cannot grow unboundedly between saves.',
      'Fix Bug 5: Model picker stays open on fetch error — catch block of _fetchSacModels now sets this._showModelPicker = false so the picker closes instead of remaining open with an empty list.',
    ] },
  { v: '3.12.2', date: '2026-11-26', title: '🔄 Refresh button in top bar · Roadmap updated',
    items: [
      'Added 🔄 Refresh button to the quick-action bar — always enabled, fires dataReady event to refresh the SAC table without uploading new data.',
      'Roadmap updated: Q4 2026 marked complete (localStorage trimming, top bar, shadow DOM keyboard fix added). Q1 2027 refreshed with new items (Append safe mode, config persistence). Q2 2027 adds dry-run simulation mode.',
    ] },
  { v: '3.12.1', date: '2026-11-26', title: 'Fix: model picker keyboard nav + topSyncBtn guard',
    items: [
      'Fix: model picker ↑↓ / Enter keyboard navigation was broken in Shadow DOM. document.activeElement always returns the shadow host, not the focused row. Changed to shadow.activeElement so ArrowDown, ArrowUp and Enter correctly detect the focused .sac-model-pick-row.',
      'Fix: topSyncBtn deferred click now checks this._isLoading before firing finishBtn.click() — prevents double-trigger if a previous upload is still in progress when the 60 ms timeout fires.',
    ] },
  { v: '3.12.0', date: '2026-11-26', title: 'Quick action bar: Sync and Publish buttons now visible at the top',
    items: [
      'Added a persistent quick-action bar between the header and nav tabs — always accessible regardless of active tab or wizard step.',
      '"🚀 Sync to SAC" button: runs all pre-flight checks (version, period, blocking alerts, row count) and triggers DIS upload. Disabled when no rows are loaded; reduced opacity when blocking errors exist.',
      '"📢 Publish" button: fires the publishRequested SAC event immediately from any tab — no need to scroll to Audit Monitor.',
      'Status strip shows current row count, global semaphore signal, and active Version + Period target.',
      'Semaphore dot (green/amber/red/purple) in the status strip updates live as validation rules run.',
    ] },
  { v: '3.11.11', date: '2026-11-26', title: 'Dead code removed · localStorage audit trimming · new Function safety',
    items: [
      'Removed dead methods: _fetchDeltaPreview, _fetchExistingDataOData (replaced by existingDataInfo bridge in v3.9.6+), _renderPublishModal / _showPublishModal (modal was never triggered).',
      'Removed dead state: this._dspArtifactSync, this._deltaPreview, loadDeltaPreviewBtn binding — reduces constructor size and _bindEvents() noise.',
      'Fixed file header comment (was stuck at Version: 2.6.0, now 3.11.11).',
      '_saveHistory(): full snapshot (snapshotRows + payloadJson) kept only for the 5 most recent loads; older records stored as metadata-only. Prevents QuotaExceededError on localStorage ~5MB limit.',
      '_evalAssistedCode(): new Function() compilation now wrapped in try/catch — a syntax error in a rule expression logs a warning and returns null instead of throwing and breaking the render cycle.',
      'No behavior change for any existing feature.',
    ] },
  { v: '3.11.10', date: '2026-11-26', title: 'Model browser: fix Shadow DOM close bug + UX improvements',
    items: [
      'Root cause: document-level click handler used to close the model picker was receiving e.target = shadow host for all inner clicks (search input, model rows) were closing it immediately. In Shadow DOM, document click handler receives e.target = widget host — picker.contains(host) is always false. Fix: stopPropagation on the entire picker container.',
      'Keyboard navigation: ↑↓ arrows move between model rows, Enter selects, Escape closes.',
      'Auto-focus search input when picker opens and after models load — no manual click needed.',
      'Refresh button (↺) reloads model list without closing the picker.',
      'Planning model detection improved: checks importType, modelType, type, and falls back to keyword inference (plan/budget/forecast in name or description).',
      'Models sorted: active model first, then Planning, then Actual/Other — alphabetical within groups.',
      'Picker wider (480px) with stronger shadow, larger search box with blue focus border.',
      'Keyboard hint footer: "↑↓ navigate · Enter select · Esc close".',
    ] },
  { v: '3.11.9', date: '2026-11-26', title: 'targetVersion + targetDate exposed as readable SAC properties',
    items: [
      'get targetVersion and get targetDate read-only properties added — the SAC story onPublishRequested handler can now read ExcelUploaderPro_1.targetVersion and ExcelUploaderPro_1.targetDate directly.',
      'Both properties declared in webcomponent.json manifest so SAC Application Builder recognises them in the script editor autocomplete.',
      'SAC onPublishRequested usage: var ver = ExcelUploaderPro_1.targetVersion; var dat = ExcelUploaderPro_1.targetDate; then pass to Table_1.getDataSource().triggerDataAction("DataAction_1").',
    ] },
  { v: '3.11.8', date: '2026-11-26', title: 'Fix: SAC model browser button (🔍 SAC) now opens picker correctly',
    items: [
      'Root cause: the Shadow DOM retargets click events so document click handler (model picker close) saw e.target = widget host, not the inner button — picker opened and immediately closed.',
      'Fix: added e.stopPropagation() to the browseModelsBtn click listener so the document handler never fires for inner-shadow clicks.',
      'Model picker now stays open after clicking 🔍 SAC, correctly listing available SAC models.',
    ] },
  { v: '3.11.7', date: '2026-11-26', title: 'Confirm dialog redesigned to SAP Fiori light theme',
    items: [
      'Background changed from dark navy to SAP Fiori white (#FFFFFF / #FAFAFA) with standard SAP border and shadow.',
      'Header: #FAFAFA background, SAP 72 font, dark geometric logo mark.',
      'Info box uses SAP light blue (#EEF5FE) instead of dark panel.',
      'Upload button uses SAP primary blue (#0070F2); Cancel button uses white/grey outline.',
      'Accumulation increment values highlighted in #0070F2 for readability.',
    ] },
  { v: '3.11.1', date: '2026-11-25', title: 'Fix: Update vs Append behavior, Version/Date filter in accumulation, user detection',
    items: [
      'Fix: Update mode now correctly replaces matching row values with the uploaded value. Accumulation (_accumulateWithExisting) now only runs for Append mode, not Update.',
      'Fix: _accumulateWithExisting now filters existingRows by this._targetVersion and this._targetDate before matching, preventing cross-period accumulation when Table_1 shows multiple months or versions.',
      'Fix: user auto-detection in _fetchModelInfo now always retries after DIS auth, regardless of the current _currentUser value. Removes leftover DEFAULT_USER guard.',
      'feat: Roadmap tab added to What\'s New panel (Q4 2026 / Q1-Q2 2027 items).',
      'feat: Append button enabled for privateFactData with client-side accumulation. Description updated in Spanish.',
      'fix: audit always shows the real runtime SAC user, not the Story Builder configured value.',
    ] },
  { v: '3.11.0', date: '2026-11-25', title: '3 bug fixes + client-side accumulation for Update mode',
    items: [
      'Fix: auto page reload (v3.10.0) was too fast (1.8+2.2 s). Now 3+4 s = 7 s total. Any click or keydown inside the widget cancels the reload — user sees "Recarga cancelada" toast and can review the Audit Monitor without being interrupted.',
      'Fix: CSV/TXT audit export was missing IMPORT_METHOD column in the Audit Activity Log section (logHeaders had 10 columns but data rows had 11). Now aligned with the XLSX export.',
      'Fix: Append button description for privateFactData incorrectly said "Accumulates measure values". Corrected to: "SAC DIS with privateFactData REPLACES matching rows — does NOT accumulate."',
      'Feature — client-side accumulation: when Update mode is used AND the SAC story script passes existingDataInfo with a "rows" array (actual current values, not just rowCount), the widget adds the uploaded increments to the existing SAC values before sending to DIS. The confirm dialog shows a per-row preview: existing + increment → final. DIS receives the final accumulated totals.',
      'SAC story script update required to enable accumulation: replace the existing existingDataInfo assignment with the extended version (see CHANGELOG.md for the script template).',
    ] },
  { v: '3.10.0', date: '2026-11-25', title: 'Auto-reload SAC page after LOAD COMPLETE',
    items: [
      'After a successful DIS upload (🟢 LOAD COMPLETE), the widget automatically reloads the SAC story page so the updated data is visible immediately — no manual refresh needed.',
      'Sequence: success toast shown for ~1.8 s, then a brief "Recargando página SAC…" notice, then window.location.reload().',
      'Reload only triggers when a SAC model is connected and DIS status is OK. Partial loads do not auto-reload.',
      'Reload timer stored in _reloadTimer and cancelled in disconnectedCallback.',
    ] },
  { v: '3.9.9', date: '2026-11-25', title: '3 fixes: confirm dialog DIS note, listener cleanup, XLSX export method column',
    items: [
      'Confirmation dialog for Update/Append now explains clearly that DIS replaces matching rows — it does NOT accumulate values. For Update, the note reads "Upload the FINAL value you want (e.g. 160,000), not the increment (e.g. 60,000)".',
      'Memory leak fixed: document click listener (model picker close) is now stored as _docClickHandler and removed in disconnectedCallback when the widget is destroyed.',
      'XLSX/CSV/TXT audit export now includes IMPORT_METHOD column in both the main data sheet and the Audit_Activity_Log sheet.',
    ] },
  { v: '3.9.8', date: '2026-11-25', title: 'Audit Monitor: strategy+method column, SAP user detection, SAC Help link',
    items: [
      'Audit Monitor Strategy column now shows import method badge alongside load strategy: "FULL 🗑️ Replace", "FULL ✏️ Update", "FULL ➕ Append". Audit detail panel also updated.',
      'SAP user auto-detection enhanced: added SAC-specific global paths (sap.sac.app.accessControl, sap.sac.app.context) and additional REST endpoints. User discovery is retried after DIS auth succeeds to improve detection rate.',
      'SAP Analytics Cloud header badge is now a clickable link to help.sap.com/docs/SAP_ANALYTICS_CLOUD.',
    ] },
  { v: '3.9.7', date: '2026-11-25', title: '4 bug fixes + import method warnings per data type',
    items: [
      'Fix Bug 1: document.addEventListener("click") in _bindEvents() was added on every _render(), accumulating duplicate listeners. Now guarded by _docClickBound flag — registered once per widget instance. Clicking outside the model picker now also sets _showModelPicker = false (state was desynced before).',
      'Fix Bug 2: Delta Preview card in the render template was conditioned on _loadStrategy === "DELTA", which is always "FULL" after the Full/Delta toggle was removed in v3.9.5. The entire dead block and the unused DELTA branch in _callDISApi are removed.',
      'Fix Bug 3: _mergePlanningData() method (orphaned since v3.9.5 when client-side merge was removed) deleted. _mergeWarningMsg check in the success handler also removed.',
      'Fix Bug 4: Audit record was added to history and propertiesChanged was dispatched BEFORE _callDISApi was called. If the user cancelled the confirm dialog, a phantom record appeared in the audit log with no actual upload. Now _callDISApi returns { cancelled: true } on cancel, and the phantom record is immediately removed before returning.',
      'Feature: Import method buttons now show contextual warnings. Append button is visually disabled (grey, cursor:not-allowed, tooltip) when _sacImportType is "privateFactData". An amber warning banner explains that Append is only available for public fact data (factData); for private planning versions SAC DIS replaces matching rows regardless. Descriptions for all three methods updated with clearer language.',
    ] },
  { v: '3.9.6', date: '2026-11-24', title: 'SAC story bridge: data check via existingDataInfo property',
    items: [
      'New property existingDataInfo — a SAC Application script can inject the row count from any table widget (e.g. Table_1) into the uploader before an Upload/Append operation. The widget reads this value in priority over the OData Export endpoint.',
      'Confirmation dialog enhanced — if existingDataInfo carries {rowCount: N, hasData: true/false}, the dialog shows "N existing row(s) found in model (via story table)" or "No existing data found" before asking the user to confirm or cancel.',
      'OData fallback kept — if existingDataInfo is not set, the widget still tries the OData Export endpoint as before.',
    ] },
  { v: '3.9.5', date: '2026-11-24', title: 'Update/Append: data existence check with confirmation dialog',
    items: [
      'For Update and Append modes, the widget now checks whether data already exists for the selected Version+Date before uploading.',
      'If existing rows are found, a confirmation dialog shows the row count and asks the user to proceed or cancel.',
      'If no existing rows are found, the upload proceeds directly without interruption.',
      'OData export endpoint now tried without $filter first (SAC rejects $filter with 400 on some tenants); client-side filtering handles Version+Date matching.',
      'Removed client-side merge logic (DIS v1 always replaces matching dimension-key rows; merge was unreliable when OData endpoints returned 400).',
    ] },
  { v: '3.9.4', date: '2026-11-24', title: '9 bug fixes: merge safety, double upload, regex errors, ID column, Audit colspan, blur-before-sync',
    items: [
      'Fix: step 4 data re-upload removed — no longer fires unless job status is explicitly READY_FOR_DATA (single-step CSV POST in step 3 already uploads data).',
      'Fix: _mergePlanningData — Append mode uses case-insensitive column lookup for measure accumulation; early exit if no model dimensions loaded.',
      'Fix: _mergeWarningMsg now shown as a warning toast 3.5s after the success toast when OData fetch fails.',
      'Fix: _fetchModelDimensions() now called automatically after model state becomes ok (both 404 and success branches of _fetchModelInfo).',
      'Fix: ID column can now be deleted; _columnMapping and _disExcludedCols cleaned up on column removal.',
      'Fix: Audit Monitor empty-state colspan corrected from 9 to 11.',
      'Fix: active cell blur() added before Synchronize reads rows — last edit is always captured.',
      'Fix: Model Picker dropdown closes when user clicks outside it.',
      'Fix: REGEX validation reports invalid regex syntax in the cell instead of silently passing.'
    ] },
  { v: '3.9.3', date: '2026-11-24', title: 'Fix: Update/Append — client-side merge (DIS v1 always Replaces)',
    items: ['Root cause confirmed: DIS v1 ignores writeBackMode/importMode/writeBack JSON body params — always replaces data for the uploaded Version+Period.',
            'Fix: for Update/Append modes, the widget now fetches existing data via OData export before uploading, merges the datasets in memory, then does a single Replace with the merged complete dataset.',
            'Update merge: existing rows not in the uploaded file are preserved; uploaded rows replace matching ones.',
            'Append merge: measure values are accumulated for matching dimension keys; new keys are inserted; all other existing rows are kept.',
            'If existing data cannot be fetched (OData endpoint unavailable), a warning is logged and Replace proceeds as fallback.',
            'All modes now use the same proven single-step CSV POST flow — the JSON job creation branch has been removed.',
            'New methods: _fetchExistingDataOData(version, date) and _mergePlanningData(uploadedRows, existingRows, mode, dimensions).'] },
  { v: '3.9.2', date: '2026-11-24', title: 'Fix: 5 bugs from code review',
    items: ['Version constant 3.9.0 → 3.9.2 (was not bumped).',
            'Critical: CSV upload was skipped if job initial status was not exactly READY_FOR_DATA — fixed with isNonReplace guard.',
            'Spanish timeout message translated to English.',
            'Hardcoded model name "PLAN_CAPEX_PLANNING" in _fetchDeltaPreview replaced with this._sacModelId.',
            'README version updated to 3.9.2.'] },
  { v: '3.9.1', date: '2026-11-24', title: 'All UI messages in English + Full load badge shows method',
    items: ['Translated all remaining Spanish strings: console logs, toasts, loading text, UI badges.',
            'Full load strategy badge now shows the active import method (Replace / Update / Append).',
            'Strategy bar badge for Full load: "📦 Full · 🗑️ Replace" / "📦 Full · ✏️ Update" / "📦 Full · ➕ Append".'] },
  { v: '3.9.0', date: '2026-11-24', title: 'Auto-load model dimensions via FPA REST · Real SAP user in Audit',
    items: ['_fetchModelDimensions() now first tries POST /sap/fpa/services/rest/fpa/model — the confirmed working endpoint on this tenant. Payload: {"action":"getDesignTime","data":{"resourceId":"{GUID}","metadata":{},"includeDatasphereInfos":true}}.',
            'New _discoverTenantUUID(): tries SAC global variables (window.__sap_umi_config), then GET /sap/fpa/services/rest/session. Calls the FPA endpoint both with and without ?tenant= param so it works across tenants.',
            'New _parseDimensionsFromFPA(): parses the DIMENSION array returned by FPA REST (metadata.id.name + data.type + data.dimensionId). VersionDim → isAuto, TimeHANA → isAuto.',
            'DIS GET endpoints kept as fallback (10 variants) in case the FPA REST endpoint is unavailable.',
            'Real SAP user auto-populated in Audit Monitor: session endpoint also returns the logged-in loginName / userName; replaces the placeholder "SAP User (Planning)" automatically without requiring manual configuration.',
            '_discoverTenantUUID() called at _fetchModelInfo() startup (non-blocking) so user and tenant are ready before the first sync.'] },
  { v: '3.8.0', date: '2026-11-24', title: 'Import Method selector + Delta data preview',
    items: ['New ⚙️ Import Method selector in the strategy bar: Replace / Update / Append. Full load offers all 3; Delta load offers Update (default) and Append.',
            'Method stored in localStorage and saved in the audit record per load.',
            'Method passed as ?method= query parameter to DIS job creation (honored by DIS versions that support it).',
            'Replace: clears the entire Version+Period region before writing. Update: updates matching keys, inserts new, preserves rest. Append: accumulates measure values for matching keys.',
            'New 🔍 Delta Preview card — appears when DELTA is selected. Click "Load Preview" to fetch existing data for the target Version+Period from SAC DIS and display it in a table.',
            'Preview gracefully degrades: if the DIS endpoint returns no data or is not supported, shows a helpful fallback message.',
            'Switching strategy auto-resets the method (DELTA → Update, FULL → keeps current unless was replaced) and clears any loaded preview.'] },
  { v: '3.7.0', date: '2026-11-24', title: 'VERSION + PERIOD in Audit Monitor · Delta behavior corrected',
    items: ['Audit Monitor list now shows VERSION and PERIOD columns for every load record.',
            'Audit Monitor detail view metrics bar expanded (5 → 7 KPI boxes) to include VERSION and PERIOD.',
            'VERSION and PERIOD are saved in the audit record at sync time, so they are always accurate even if the config changes later.',
            'Delta load description corrected: DIS Update mode updates matching dimension-key records, inserts new ones, and preserves all other existing data — it does not delete non-matching rows.',
            'Delta warning badge updated to: "Updates matching records, inserts new ones — existing data for other keys is preserved".'] },
  { v: '3.6.0', date: '2026-11-24', title: 'Publish-ready banner in Audit Monitor',
    items: ['After a successful DIS load (🟢 LOAD COMPLETE), the Audit Monitor detail view now shows a persistent green banner: "Data loaded — review the snapshot below, then publish when ready".',
            '"📢 How to Publish" button opens a step-by-step guide for publishing planning data in SAP Analytics Cloud.',
            'Publish modal covers permissions, Full vs Delta behaviour, and the SAC publish flow.'] },
  { v: '3.5.0', date: '2026-11-24', title: 'All UI messages in English + Delta load warning',
    items: ['All user-visible messages translated to English (toasts, audit status, model picker, DIS block).',
            'Delta load strategy now shows ⚠️ warning badge: "replaces matching records, does not sum amounts".',
            'Fixed misleading Delta description ("Appends / incremental update" → "Replaces matching key records").',
            'Delta console.log warning added in _callDISApi to surface the replace-not-sum behavior in devtools.'] },
  { v: '3.4.0', date: '2026-11-23', title: 'Detection of rows rejected by SAC DIS (invalidrecords)',
    items: ['After COMPLETED, the widget queries GET /jobs/{jobId}/invalidrecords.',
            'If rows are rejected: status changes to "⚠️ PARTIAL LOAD", toast shows the reason.',
            'Audit detail shows the DIS error message in a monospace block.',
            'Detects cases like "invalid dimension member" (e.g. CC_FIN_02) that SAC DIS rejects silently.'] },
  { v: '3.3.1', date: '2026-11-23', title: 'Fix: 3 bugs — double render DIS error, double render addConvRule, duplicate targetDate assignment',
    items: ['Removed redundant this._render() after this._notify() in DIS error catch (already re-rendered).',
            'Removed redundant this._render() after this._notify() in addConvRuleBtn handler.',
            'Removed duplicate assignment of this._targetDate in PERIOD field listener.'] },
  { v: '3.3.0', date: '2026-11-23', title: 'MODEL NAME always visible + audit messages with semaphore colours',
    items: ['MODEL NAME always shows the description without similarity filtering against the ID.',
            '_updateModelDesc() and template remove the "show" logic — always rendered.',
            'Load status in audit: "🟢 FULL LOAD", "⚠️ PARTIAL LOAD", "❌ DIS ERROR".',
            'Success toast: "🟢 FULL LOAD — LOAD-XXXXX · FULL — N rows written → SAC".',
            'DIS block in audit detail redesigned with semaphore signals (colour dot + thick border).'] },
  { v: '3.2.0', date: '2026-11-23', title: 'Version and Date visible in Column Mapping',
    items: ['Version and Date appear in the Column Mapping table with green background and "← SAC Load Target" label.',
            'Locked rows (🔒) — their values always come from the VERSION and PERIOD fields.',
            'Only shown when VERSION or PERIOD fields are filled.'] },
  { v: '3.1.1', date: '2026-11-23', title: 'Use SAP jobURL for data upload',
    items: ['Extracts jobURL from the job creation response body.',
            'Attempts POST to jobURL first (the canonical URL SAP returns).',
            'Fallback: /jobs/{id} and /jobs/{id}/data if jobURL fails with 404/405.'] },
  { v: '3.1.0', date: '2026-11-23', title: 'Fix DIS two-step: correct endpoint + abort if no data',
    items: ['Changes upload endpoint from /jobs/{id}/data to /jobs/{id} (canonical SAP DIS SDK endpoint).',
            'Fallback: if /jobs/{id} returns 405, automatically tries /jobs/{id}/data.',
            'Poll aborts after 15 s if job stays in READY_FOR_DATA (prevents infinite UI block).',
            'Improved log: "[DIS] data upload jobId HTTP: X" and "[DIS] data upload jobId/data HTTP: X".'] },
  { v: '3.0.1', date: '2026-11-23', title: 'Bug fixes: double render, poll match, clear button',
    items: ['Fix double _render() after Transform & Convert — _notify() already re-renders.',
            'Fix DIS poll failure detection — uses startsWith instead of strict equality (catches UPLOAD_FAILED variants).',
            '✕ Clear button now visible in mapping rows — removes custom name or exclusion for that column.'] },
  { v: '3.0.0', date: '2026-11-23', title: 'Mapping feedback + toast confirmations',
    items: ['💾 Apply Mapping shows toast: "✅ Mapping saved — X/N columns mapped" and scrolls to Step 1 if no rows loaded.',
            '⚡ Defaults shows toast: "⚡ Default mapping applied" after auto-mapping.',
            'No visible changes if 0 columns are loaded yet — toast shows how many columns were mapped.'] },
  { v: '2.9.0', date: '2026-11-23', title: 'Column Mapping simple + fix DIS two-step upload',
    items: ['New 🔗 Column Mapping panel: text inputs per file column, no model properties loaded.',
            'Fix DIS upload: detect READY_FOR_DATA after job creation → POST CSV to /jobs/{jobId}/data.',
            '⚡ Defaults: ID→CAPEX_ITEM, H1→AMOUNT, DESCRIPTION→excluded.',
            '⊘ Excl. button per row to exclude a column from DIS upload.'] },
  { v: '2.8.0', date: '2026-11-23', title: 'Expanded dimension probe: OData, FPA REST, Planning API',
    items: ['6 new endpoint variants added to dimension probe: OData $metadata (XML), SAC FPA REST, Planning REST API.',
            'XML OData $metadata parsed to extract EntityType Properties as dimensions.',
            'Total of 12 endpoint variants tried on connect — higher chance of auto-detecting model structure.'] },
  { v: '2.7.9', date: '2026-11-23', title: 'Fix: 412 on /run step handled silently',
    items: ['POST /jobs/{jobId}/run returning 412 (Precondition Failed) now skipped silently — same behaviour as 405.',
            'Job was already auto-executing on creation; widget proceeds directly to polling.'] },
  { v: '2.7.8', date: '2026-11-23', title: 'MODEL NAME editable + auto-populated from models list',
    items: ['MODEL NAME field is now editable — type the name and it is saved to localStorage.',
            'When DIS metadata endpoint returns 404, widget automatically searches the models list to find the model description.',
            'MODEL NAME auto-populated without needing to use the picker.'] },
  { v: '2.7.7', date: '2026-11-23', title: 'Fix: DESCRIPTION excluded from DIS + restored as default column',
    items: ['DESCRIPTION column now shows in the grid (useful to identify items) but is excluded from the CSV sent to DIS.',
            'Default Required Columns restored to match the Excel template: ID, DESCRIPTION, H1, COMPANY, COSTCENTER, ASSET_CLASS, CAPITALIZED.',
            'Column mapping ID→CAPEX_ITEM and H1→AMOUNT applied only to the CSV header — DIS always receives correct SAC dimension names.'] },
  { v: '2.7.6', date: '2026-11-23', title: 'Column Mapping — Excel names → SAC dimension names',
    items: ['New _columnMapping state: maps Excel column names to SAC dimension names in the CSV header.',
            'Default mapping pre-configured: ID → CAPEX_ITEM, H1 → AMOUNT.',
            'Data lookup uses both SAC name and Excel alias — values are always found regardless of Excel column names.',
            'Required Columns keep Excel names (what appears in the file); DIS always receives the correct SAC names.'] },
  { v: '2.7.5', date: '2026-11-23', title: 'Fix: auto-migrate old column names from localStorage',
    items: ['On startup, ID → CAPEX_ITEM and H1 → AMOUNT automatically in any saved schema.',
            'DESCRIPTION removed automatically if present. No manual localStorage reset needed.'] },
  { v: '2.7.4', date: '2026-11-23', title: 'Fix: default columns match PLAN_CAPEX_PLANNING model',
    items: ['Default Required Columns updated to match the actual SAC model dimensions: CAPEX_ITEM, COMPANY, COSTCENTER, ASSET_CLASS, CAPITALIZED, AMOUNT.',
            'ID → CAPEX_ITEM (dimension key). H1 → AMOUNT (measure). DESCRIPTION removed (not a DIS upload column).'] },
  { v: '2.7.3', date: '2026-11-23', title: 'What\'s New panel + single version constant',
    items: ['Added "What\'s New" button in header — shows version history inline without leaving the widget.',
            'Version string now defined as a single constant (_EPM_VERSION) so subtitle, header and modal always stay in sync.',
            'ID column can now be removed from Required Columns (✕ button was incorrectly disabled).'] },
  { v: '2.7.2', date: '2026-11-23', title: 'Fix: ID column removal + dimension probe logging',
    items: ['Removed guard that prevented deleting the "ID" column from the grid schema.',
            'Added per-endpoint diagnostic logging ([DIS] dim probe) to identify DIS API response format.'] },
  { v: '2.7.1', date: '2026-11-23', title: 'Fix: dimension fetch — CSRF endpoint chain + columnID parser',
    items: ['_fetchModelDimensions now tries 6 endpoint variants (CSRF, /dimensions, metadata) with GUID and technical name.',
            '_parseDimensions now handles SAC DIS "columns" array with "columnID" and "columnType" fields.',
            'Added SIGNEDDATA to measure types. Better fallback message when no dimensions returned.'] },
  { v: '2.7.0', date: '2026-11-23', title: 'Model Structure Validation panel',
    items: ['Inline collapsible panel showing model dimensions with mapping status (✅ auto / ✅ mapped / ❌ missing).',
            'Synchronize blocked when any ❌ missing dimension detected. "⚡ Add missing" button.',
            'Dimension data fetched automatically from SAC DIS after model connects.'] },
  { v: '2.6.1', date: '2026-11-23', title: 'Fix: 405 on /run step + MODEL NAME always visible',
    items: ['POST /jobs/{jobId}/run returning 405 now skipped silently — job auto-executes on this tenant.',
            'MODEL NAME field always rendered (placeholder "—" until description available).',
            'MODEL NAME auto-populated from DIS metadata on connect.'] },
  { v: '2.6.0', date: '2026-11-23', title: 'DIS single-step CSV + MODEL ID/NAME fields + redesigned picker',
    items: ['DIS upload now single-step: POST CSV directly to /models/{GUID}/{importType}.',
            'SAC Load Target: MODEL ID (editable) and MODEL NAME (readonly) shown side by side.',
            'Model picker: technical name as primary label, description as subtitle, GUID in monospace.',
            'Real-time search across name, description and GUID. Planning models listed first.'] },
  { v: '2.5.0', date: '2026-11-22', title: 'Critical DIS fixes — GUID resolution + CSRF',
    items: ['Automatic GUID resolution via _resolveDISModelId() — DIS requires internal GUID, not technical name.',
            'Models list called without ?importType= parameter (caused 404 on this tenant).',
            'CSRF token now fetched from model-specific endpoint. Double-load guard added.'] },
];

class ExcelUploaderPro extends HTMLElement {
  constructor() {
    super();
    this._shadow = this.attachShadow({ mode: 'open' });
    this._step = 1;
    this._activeTab = 'uploaderTab';
    this._filesQueue = [];
    this._rows = [];
    this._headers = [];
    this._currentUser = 'SAP User (Planning)';
    this._configuredUser = null; // value set via Story Builder property — used only as fallback
    this._isLoading = false;
    this._loadingText = 'Processing files...';
    this._xlsxReady = typeof XLSX !== 'undefined';
    this._showHelpModal = false;
    this._showChangelog = false;
    this._changelogTab = 'changelog'; // 'changelog' | 'roadmap'

    this._loadStrategy  = 'FULL';
    this._targetVersion = this._storageGet('sac_target_version') || '';
    this._targetDate    = this._storageGet('sac_target_date')    || '';
    this._parseConfig = { format: 'AUTO', delimiter: 'AUTO', numberFormat: 'STD', headerRow: 1 };

    const defaultCols = ['ID', 'DESCRIPTION', 'H1', 'COMPANY', 'COSTCENTER', 'ASSET_CLASS', 'CAPITALIZED'];
    const savedCols = this._storageGet('sac_required_cols');
    this._requiredColumns = Array.isArray(savedCols) && savedCols.length > 0 ? savedCols : defaultCols;

    // Column mapping: Excel column name → SAC dimension name (applied to CSV header)
    const defaultMapping = { 'ID': 'CAPEX_ITEM', 'H1': 'AMOUNT' };
    const savedMapping = this._storageGet('sac_column_mapping');
    this._columnMapping = (savedMapping && typeof savedMapping === 'object') ? savedMapping : defaultMapping;

    // Columns excluded from DIS upload (shown in grid but not sent to SAC)
    const savedExcluded = this._storageGet('sac_dis_excluded_cols');
    this._disExcludedCols = Array.isArray(savedExcluded) ? savedExcluded : ['DESCRIPTION'];

    this._auditExportConfig = {
      open: false,
      numCols: this._requiredColumns.length,
      selectedCols: [...this._requiredColumns],
      includeComments: true,
      includeAuditDetail: true,
      format: 'XLSX'
    };

    const savedRules = this._storageGet('sac_validation_rules_v9');
    this._validationRules = Array.isArray(savedRules) ? savedRules : this._getDefaultRules();

    this._newRuleForm = {
      col: this._requiredColumns[0] || 'ID',
      severity: 'BLOCKING',
      semaphore: 'RED',
      type: 'IN_LIST',
      param: '',
      min: '',
      max: '',
      autoFix: '',
      scopeFiles: 'ALL',
      startDate: '',
      endDate: '',
      desc: ''
    };

    const savedHistory = this._storageGet('sac_audit_history_v9');
    this._history = Array.isArray(savedHistory) ? savedHistory : [];

    this._currentSessionLogs = [];
    this._selectedAuditId = null;
    this._auditDetailSubTab = 'dataTab';
    this._auditSearchQuery = '';
    this._issueFilter = 'all';
    this._searchQuery = '';
    this._acknowledgeNonBlocking = false;
    this._toast = null;
    this._toastTimer = null;
    this._showAddColModal = false;
    this._showInlineRuleCreator = false;
    this._editingScopeRuleId = null;
    this._bulkCol = this._requiredColumns.includes('COMPANY') ? 'COMPANY' : (this._requiredColumns[0] || 'ID');
    this._bulkVal = '';

    // Transform & Convert engine
    this._transformMap     = this._storageGet('sac_transform_map_v1') || {};
    this._convTables       = this._storageGet('sac_conv_tables_v1')   || {};
    this._convTabActiveCol = this._requiredColumns[0] || 'ID';

    const svgLogo = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 116 58"><defs><linearGradient id="sapGrad" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#00B8F1"/><stop offset="50%" stop-color="#0083CA"/><stop offset="100%" stop-color="#0052A5"/></linearGradient></defs><polygon points="0,0 116,0 58,58 0,58" fill="url(#sapGrad)"/><text x="7" y="42" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="33" letter-spacing="-1.5" fill="#FFFFFF">SAP</text></svg>';
    this._sapLogoUri = 'data:image/svg+xml;utf8,' + encodeURIComponent(svgLogo);

    this._compiledRules = {};
    this._searchRaf = null;
    this._auditSearchRaf = null;
    // ── SAC DIS connection ────────────────────────────────────────────────────
    this._sacTenantUrl    = this._storageGet('sac_dis_tenant_url') || '';
    this._sacModelId      = this._storageGet('sac_dis_model_id')   || 'PLAN_CAPEX_PLANNING';
    this._sacImportType   = this._storageGet('sac_import_type')    || 'privateFactData';
    this._importMethod    = this._storageGet('sac_import_method')  || 'replace';
    this._sacModelName    = '';
    this._sacModelDesc    = this._storageGet('sac_dis_model_desc') || '';
    this._sacModelState   = '';
    this._sacDISModelId   = this._storageGet('sac_dis_guid') || '';
    this._sacModels       = [];
    this._sacModelsLoading = false;
    this._showModelPicker   = false;
    this._modelPickerFilter = '';
    this._sacModelDimensions  = [];   // [{id, description, type, isMeasure, isAuto}]
    this._sacDimLoading       = false;
    this._sacDimError         = '';
    this._sacDimPanelOpen     = true;
    this._docClickBound       = false;
    this._docClickHandler     = null;
    this._reloadTimer         = null;
    this._reloadCancelHandler = null;
    this._existingDataInfo    = null; // set by SAC story script via existingDataInfo property
    // Joule AI
    this._aiServiceKey   = '';
    this._aiDeploymentId = '';
    this._aiToken        = null;
    this._aiTokenExpiry  = 0;
    this._jouMessages   = []; // [{role:'user'|'assistant'|'tool', content, tool_calls?, tool_call_id?}]
    this._jouLoading    = false;
    this._jouInputDraft = '';
    this._jouPanelOpen    = false;
    this._jouLastActions  = []; // [{name, input, result}] cleared on each new send
    this._jouServiceKeyInvalid = false; // set true when aiServiceKey is not valid JSON
    // ── Builder-panel configurable state ──────────────────────────────────────
    this._expectedSheetName  = '';
    this._pageSize           = parseInt(this._storageGet('sac_page_size') || '50', 10) || 50;
    this._strictColumns      = !!this._storageGet('sac_strict_columns');
    this._strictOrder        = !!this._storageGet('sac_strict_order');
    this._allowPartialUpload = !!this._storageGet('sac_allow_partial_upload');
    this._allowUserRules     = this._storageGet('sac_allow_user_rules') !== false; // default true
    this._ensureXLSX();
    if (this._sacModelId) this._fetchModelInfo();
    this._render();
  }

  _getDefaultRules() {
    return [
      { id: 'RULE-1', col: 'ID', severity: 'BLOCKING', semaphore: 'RED', type: 'UNIQUE', param: '', min: '', max: '', autoFix: "value + '_' + row._rowNum", scopeFiles: 'ALL', startDate: '', endDate: '', active: true, desc: 'No duplicate IDs allowed across consolidated sheets' },
      { id: 'RULE-2', col: 'COMPANY', severity: 'BLOCKING', semaphore: 'RED', type: 'IN_LIST', param: '1000, 2000, 950', min: '', max: '', autoFix: "'1000'", scopeFiles: 'ALL', startDate: '', endDate: '', active: true, desc: 'Must match SAP Master Data Company Codes' },
      { id: 'RULE-3', col: 'COSTCENTER', severity: 'BLOCKING', semaphore: 'RED', type: 'IN_LIST', param: 'CC_IT_01, CC_FIN_02, 12234566, 10180000', min: '', max: '', autoFix: "'CC_IT_01'", scopeFiles: 'ALL', startDate: '', endDate: '', active: true, desc: 'Must match SAP Master Data Cost Centers' },
      { id: 'RULE-4', col: 'H1', severity: 'PREVENTIVE', semaphore: 'AMBER', type: 'NUMERIC_RANGE', param: '', min: '0', max: '100000', autoFix: 'num < 0 ? Math.abs(num) : 100000', scopeFiles: 'ALL', startDate: '', endDate: '', active: true, desc: 'Preventive budget threshold: H1 between 0 and 100,000' },
      { id: 'RULE-5', col: 'CAPITALIZED', severity: 'CHECK', semaphore: 'PURPLE', type: 'ASSISTED_CODE', param: "Number(row.H1 || 0) <= 50000 || String(value).toUpperCase() === 'Y' || String(value).toUpperCase() === 'X'", min: '', max: '', autoFix: "'Y'", scopeFiles: 'ALL', startDate: '', endDate: '', active: true, desc: 'Check: If H1 > 50,000, asset should be marked as CAPITALIZED (Y/X)' },
      { id: 'RULE-6', col: 'DESCRIPTION', severity: 'INFO', semaphore: 'BLUE', type: 'ASSISTED_CODE', param: 'String(value).trim().length >= 5', min: '', max: '', autoFix: "String(value).trim() + ' (PLANNING)'", scopeFiles: 'ALL', startDate: '', endDate: '', active: true, desc: 'Info: Recommended descriptive text of at least 5 characters' }
    ];
  }

  disconnectedCallback() {
    if (this._toastTimer) clearTimeout(this._toastTimer);
    if (this._searchRaf) cancelAnimationFrame(this._searchRaf);
    if (this._auditSearchRaf) cancelAnimationFrame(this._auditSearchRaf);
    if (this._reloadTimer) { clearTimeout(this._reloadTimer); this._reloadTimer = null; }
    if (this._reloadCancelHandler && this._shadow) {
      this._shadow.removeEventListener('click', this._reloadCancelHandler);
      this._shadow.removeEventListener('keydown', this._reloadCancelHandler);
      this._reloadCancelHandler = null;
    }
    if (this._docClickHandler) {
      document.removeEventListener('click', this._docClickHandler);
      this._docClickHandler = null;
      this._docClickBound = false;
    }
  }

  // ── SAC manifest property: currentUser ───────────────────────────────────────
  // SAC sets this after the element is connected. The setter syncs _currentUser
  // and triggers a re-render so the audit log always shows the real SAC user.
  get currentUser() { return this._currentUser; }
  set currentUser(val) {
    const v = String(val || '').trim();
    if (!v) return;
    // Store as configured fallback but never let Story Builder override a runtime-detected user
    this._configuredUser = v;
    if (!this._currentUser || this._currentUser === 'SAP User (Planning)') {
      this._currentUser = v;
      if (this._shadow && this._shadow.innerHTML) this._render();
    }
  }

  // ── SAC DIS connection properties (set by SAC manifest or Analytics Designer) ─
  get sacModelId() { return this._sacModelId; }
  set sacModelId(val) {
    const v = String(val || '').trim();
    // If SAC passes empty string (old story with blank default), keep localStorage or built-in default
    const effective = v || this._storageGet('sac_dis_model_id') || 'PLAN_CAPEX_PLANNING';
    if (effective !== this._sacModelId) {
      this._sacModelId    = effective;
      this._sacModelName  = '';
      this._sacModelState = 'connecting';
      this._storageSet('sac_dis_model_id', effective);
      if (this._shadow && this._shadow.innerHTML) this._fetchModelInfo();
    }
  }

  get sacTenantUrl() { return this._sacTenantUrl; }
  set sacTenantUrl(val) {
    const v = String(val || '').trim().replace(/\/+$/, '');
    if (v !== this._sacTenantUrl) {
      this._sacTenantUrl = v;
      this._storageSet('sac_dis_tenant_url', v || null);
    }
  }

  // ── SAC story bridge: existingDataInfo ────────────────────────────────────────
  // Set by a SAC Application script reading Table_1 data:
  //   ExcelUploaderPro_1.existingDataInfo = JSON.stringify({rowCount: N, hasData: true/false});
  // The widget shows this in the Update/Append confirmation dialog.
  get existingDataInfo() { return this._existingDataInfo ? JSON.stringify(this._existingDataInfo) : ''; }
  get targetVersion()    { return this._targetVersion || ''; }
  get targetDate()       { return this._targetDate    || ''; }

  // ── M6: setters so SAC story scripts (and the Builder default) can set these ──
  set targetVersion(val) {
    const v = String(val || '').trim();
    if (!v || v === this._targetVersion) return;
    this._targetVersion = v;
    this._saveTargetConfig();
    if (this._shadow && this._shadow.innerHTML) this._render();
  }
  set targetDate(val) {
    const v = String(val || '').trim();
    if (!v || v === this._targetDate) return;
    this._targetDate = v;
    this._saveTargetConfig();
    if (this._shadow && this._shadow.innerHTML) this._render();
  }

  set existingDataInfo(val) {
    try {
      const parsed = val ? JSON.parse(String(val)) : null;
      this._existingDataInfo = parsed && typeof parsed === 'object' ? parsed : null;
    } catch (_) {
      this._existingDataInfo = null;
    }
  }

  // SAC story script bridge — callable from Application Builder via webcomponent.json "methods"
  setExistingDataInfo(dataJson) { this.existingDataInfo = dataJson; }

  // ── B2: Builder Panel property setters ───────────────────────────────────────
  // SAC Application Builder fires propertiesChanged for these; SAC then sets them
  // on the main widget via these setters.

  get requiredColumns() { return this._requiredColumns.join(', '); }
  set requiredColumns(val) {
    const cols = String(val || '').split(',').map(c => c.trim()).filter(Boolean);
    if (cols.length === 0) return;
    // Backfill new columns into existing rows
    if (this._rows && this._rows.length > 0) {
      this._rows.forEach(r => { cols.forEach(c => { if (r[c] === undefined) r[c] = ''; }); });
    }
    this._requiredColumns = cols;
    this._storageSet('sac_required_cols', this._requiredColumns);
    if (this._shadow && this._shadow.innerHTML) { this._validateRows(); this._render(); }
  }

  get expectedSheetName() { return this._expectedSheetName || ''; }
  set expectedSheetName(val) { this._expectedSheetName = String(val || '').trim(); }

  get uniqueKeyColumns() { return (this._uniqueKeyColumns || []).join(', '); }
  set uniqueKeyColumns(val) {
    this._uniqueKeyColumns = String(val || '').split(',').map(c => c.trim()).filter(Boolean);
    this._storageSet('sac_unique_key_cols', this._uniqueKeyColumns);
  }

  get numericColumns() { return (this._numericColumns || []).join(', '); }
  set numericColumns(val) {
    this._numericColumns = String(val || '').split(',').map(c => c.trim()).filter(Boolean);
    this._storageSet('sac_numeric_cols', this._numericColumns);
  }

  get periodColumns() { return (this._periodColumns || []).join(', '); }
  set periodColumns(val) {
    this._periodColumns = String(val || '').split(',').map(c => c.trim()).filter(Boolean);
    this._storageSet('sac_period_cols', this._periodColumns);
  }

  get pageSize() { return this._pageSize || 50; }
  set pageSize(val) {
    const n = parseInt(val, 10) || 50;
    this._pageSize = Math.max(10, Math.min(500, n));
    this._storageSet('sac_page_size', this._pageSize);
    if (this._shadow && this._shadow.innerHTML) this._render();
  }

  get strictColumns() { return !!this._strictColumns; }
  set strictColumns(val) {
    this._strictColumns = !!val;
    this._storageSet('sac_strict_columns', this._strictColumns);
    if (this._shadow && this._shadow.innerHTML) { this._validateRows(); this._render(); }
  }

  get strictOrder() { return !!this._strictOrder; }
  set strictOrder(val) {
    this._strictOrder = !!val;
    this._storageSet('sac_strict_order', this._strictOrder);
    if (this._shadow && this._shadow.innerHTML) { this._validateRows(); this._render(); }
  }

  get allowPartialUpload() { return !!this._allowPartialUpload; }
  set allowPartialUpload(val) {
    this._allowPartialUpload = !!val;
    this._storageSet('sac_allow_partial_upload', this._allowPartialUpload);
  }

  get allowUserRules() { return this._allowUserRules !== false; }
  set allowUserRules(val) {
    this._allowUserRules = !!val;
    this._storageSet('sac_allow_user_rules', this._allowUserRules);
    if (this._shadow && this._shadow.innerHTML) this._render();
  }

  // ── M5: Joule AI — SAP BTP AI Core (configure in SAC Builder) ───────────────
  get aiServiceKey()     { return this._aiServiceKey; }
  set aiServiceKey(val)  {
    this._aiServiceKey = String(val || '').trim();
    this._aiToken = null;
    // M5: validate JSON immediately so the Joule panel can show feedback right away
    if (this._aiServiceKey) {
      try {
        JSON.parse(this._aiServiceKey);
        this._jouServiceKeyInvalid = false;
      } catch (_) {
        this._jouServiceKeyInvalid = true;
      }
    } else {
      this._jouServiceKeyInvalid = false;
    }
  }
  get aiDeploymentId()   { return this._aiDeploymentId; }
  set aiDeploymentId(val){ this._aiDeploymentId = String(val || '').trim(); }

  _storyId() {
    try { const m = window.location.href.match(/#\/story\/[^/]*\/([^?&#/]+)/); return m ? m[1] : null; } catch (_) { return null; }
  }

  _storyKey(key) {
    const id = this._storyId();
    return id ? 'story:' + id + ':' + key : key;
  }

  _storageGet(key) {
    const nsKey = this._storyKey(key);
    try {
      const raw = localStorage.getItem(nsKey);
      if (raw !== null) return JSON.parse(raw);
      // Migration: if namespaced key is empty but legacy unnamespaced key has data, promote it
      if (nsKey !== key) {
        const legacy = localStorage.getItem(key);
        if (legacy !== null) {
          localStorage.setItem(nsKey, legacy); // promote to story namespace
          return JSON.parse(legacy);
        }
      }
      return null;
    } catch (e) { return null; }
  }

  _storageSet(key, val) {
    const nsKey = this._storyKey(key);
    try { if (val === null) localStorage.removeItem(nsKey); else localStorage.setItem(nsKey, JSON.stringify(val)); } catch (e) {
      if (e && e.name !== 'QuotaExceededError') console.warn('[ExcelUploaderPro] localStorage write failed:', e.message);
    }
  }

  _ensureXLSX() {
    if (typeof XLSX !== 'undefined') { this._xlsxReady = true; return; }
    let script = document.querySelector('script[data-sac-xlsx]');
    if (!script) {
      script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
      script.async = true;
      script.setAttribute('data-sac-xlsx', 'true');
      document.head.appendChild(script);
    }
    script.addEventListener('load', () => { this._xlsxReady = true; this._render(); });
  }

  _esc(v) {
    return String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  _logAction(type, target, detail, oldVal = '', newVal = '') {
    this._currentSessionLogs.unshift({ time: new Date().toLocaleTimeString(), type, target, detail, oldVal: String(oldVal ?? ''), newVal: String(newVal ?? '') });
  }

  _saveHistory() {
    const FULL_LIMIT = 5;
    this._history = this._history.slice(0, 30);
    const trimmed = this._history.map((rec, idx) => {
      if (idx < FULL_LIMIT) return rec;
      const slim = Object.assign({}, rec);
      delete slim.snapshotRows;
      delete slim.payloadJson;
      return slim;
    });
    this._storageSet('sac_audit_history_v9', trimmed);
  }
  _saveRules() { this._storageSet('sac_validation_rules_v9', this._validationRules); this._compiledRules = {}; }

  _notify(msg, type = 'info') {
    this._toast = { msg, type };
    this._render();
    if (this._toastTimer) clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => {
      this._toast = null;
      const banner = this._shadow.querySelector('.toast-banner');
      if (banner) banner.remove();
    }, 3600);
  }

  _syncExportColumnsWithSchema(availableCols) {
    const validSelected = (this._auditExportConfig.selectedCols || []).filter(c => availableCols.includes(c));
    this._auditExportConfig.selectedCols = validSelected.length > 0 ? validSelected : [...availableCols];
    this._auditExportConfig.numCols = this._auditExportConfig.selectedCols.length;
  }

  _recordCellModification(row, colName, oldVal, newVal) {
    if (!row._editedCols) row._editedCols = {};
    const initialFrom = row._editedCols[colName] !== undefined ? row._editedCols[colName].from : oldVal;
    if (initialFrom === newVal) delete row._editedCols[colName];
    else row._editedCols[colName] = { from: initialFrom, to: newVal };
  }

  _normalizeCellValue(val) {
    if (val === undefined || val === null) return '';
    let str = String(val).trim();
    if (this._parseConfig.numberFormat === 'EU' && str !== '') {
      // B4 fix: decimal part is optional — integers with thousands separators (e.g. "1.234")
      // must also be converted. Use /,/g to replace ALL commas (safe: EU numbers have at most one).
      if (/^-?\d{1,3}(\.\d{3})*(,\d*)?$/.test(str) || /^-?\d+(,\d+)$/.test(str)) {
        str = str.replace(/\./g, '').replace(/,/g, '.');
      }
    }
    return str;
  }

  _syncRowsFromActiveSheets() {
    const manualRows = this._rows.filter(r => r._fileOwner === '__MANUAL__');
    const sheetRows = [];
    this._filesQueue.forEach(fileItem => {
      (fileItem.sheets || []).forEach(sh => {
        if (sh.selected) {
          sh.rows.forEach(r => {
            this._requiredColumns.forEach(reqCol => { if (r[reqCol] === undefined) r[reqCol] = ''; });
            sheetRows.push(r);
          });
        }
      });
    });
    this._rows = [...manualRows, ...sheetRows];
    this._rows.forEach((r, idx) => { r._rowNum = idx + 2; });
    // Auto-run transform pipeline if any rules are configured
    const hasTrf = Object.keys(this._transformMap).some(d => {
      const m = this._transformMap[d] || {};
      return (m.fixed && String(m.fixed).trim()) || (m.source && m.source !== d);
    });
    const hasConv = Object.keys(this._convTables).some(k => !k.includes('__') && (this._convTables[k] || []).length > 0);
    if (hasTrf || hasConv) this._applyTransformAndConvert();
    this._validateRows();
  }

  _evalAssistedCode(expr, row, colName, cacheKey) {
    const value = String(row[colName] ?? '').trim();
    const num = Number(value);
    const key = cacheKey || ('__expr__' + expr);
    if (!(key in this._compiledRules)) {
      try {
        this._compiledRules[key] = new Function('value', 'num', 'row', '"use strict"; return (' + expr + ');');
      } catch (e) {
        this._compiledRules[key] = null;
        console.warn('[Rule] compile error:', e.message, '— expr:', expr.slice(0, 80));
      }
    }
    if (this._compiledRules[key] === null) return null;
    return this._compiledRules[key](value, num, row);
  }

  _applyCellAutoFix(origIdx, colName, ruleId) {
    const row = this._rows[origIdx];
    if (!row) return;
    const alerts = (row._alerts && row._alerts[colName]) || [];
    const targetAlert = ruleId ? alerts.find(a => a.ruleId === ruleId) : alerts.find(a => a.autoFix);
    if (!targetAlert || !targetAlert.autoFix) return;
    try {
      const oldVal = String(row[colName] ?? '').trim();
      const newVal = String(this._evalAssistedCode(targetAlert.autoFix, row, colName, targetAlert.ruleId + '_f') ?? '').trim();
      if (oldVal !== newVal) {
        row[colName] = newVal;
        this._recordCellModification(row, colName, oldVal || '(Blank)', newVal);
        this._logAction('AUTO_FIX_CODE', 'Row #' + row._rowNum + ' [' + colName + ']', 'Assisted auto-fix (' + targetAlert.autoFix + ') applied', oldVal || '(Blank)', newVal);
        this._validateRows();
        this._notify('Auto-fixed Row #' + row._rowNum + ' [' + colName + '] -> ' + newVal, 'success');
      }
    } catch (e) { this._notify('Assisted auto-fix error: ' + e.message, 'error'); }
  }

  _applyAllAutoFixes() {
    let fixedCount = 0;
    let failedCount = 0;
    this._rows.forEach(row => {
      this._requiredColumns.forEach(col => {
        const fixable = ((row._alerts && row._alerts[col]) || []).find(a => a.autoFix);
        if (fixable) {
          try {
            const oldVal = String(row[col] ?? '').trim();
            const newVal = String(this._evalAssistedCode(fixable.autoFix, row, col, fixable.ruleId + '_f') ?? '').trim();
            if (oldVal !== newVal) {
              row[col] = newVal;
              this._recordCellModification(row, col, oldVal || '(Blank)', newVal);
              fixedCount++;
            }
          } catch (e) {
            failedCount++;
            console.warn('[ExcelUploaderPro] Auto-fix error — Row #' + row._rowNum + ' [' + col + ']:', e.message);
          }
        }
      });
    });
    if (fixedCount > 0) {
      this._logAction('BULK_AUTO_FIX', 'Grid Auto-Fix (' + fixedCount + ' cells)', 'Executed Assisted Code Auto-Fix across all fixable alerts', fixedCount + ' alerts', 'FIXED');
      this._validateRows();
      const failMsg = failedCount > 0 ? ' (' + failedCount + ' fix(es) failed — see console)' : '';
      this._notify('Assisted Code repaired ' + fixedCount + ' cell(s) automatically!' + failMsg, 'success');
    } else {
      this._notify('No cells with Assisted Auto-Fix rules pending.', 'info');
    }
  }

  _acknowledgeCheckCell(origIdx, colName, ruleId) {
    const row = this._rows[origIdx];
    if (!row) return;
    if (!row._checkedRules) row._checkedRules = {};
    row._checkedRules[colName + '__' + ruleId] = true;
    this._logAction('CHECK_VERIFIED', 'Row #' + row._rowNum + ' [' + colName + ']', 'User verified & approved check alert (' + ruleId + ')', 'Pending Check', 'Verified');
    this._validateRows();
    this._render();
  }


  // ── Persist transform config ─────────────────────────────────────────────────
  _saveTransformMap()   { this._storageSet('sac_transform_map_v1',  this._transformMap); }
  _saveConvTables()     { this._storageSet('sac_conv_tables_v1',    this._convTables);   }
  _saveTargetConfig()   { this._storageSet('sac_target_version', this._targetVersion); this._storageSet('sac_target_date', this._targetDate); }

  // ── Fetch real model metadata from SAC DIS ───────────────────────────────
  // Called whenever sacModelId changes; updates only the header subtitle inline.
  async _fetchModelInfo() {
    if (!this._sacModelId) {
      this._sacModelName  = '';
      this._sacModelState = '';
      this._updateHeaderSubtitle();
      return;
    }
    this._sacModelState = 'connecting';
    this._updateHeaderSubtitle();
    try {
      const base = (this._sacTenantUrl || window.location.origin).replace(/\/+$/, '');
      // Discover tenant UUID + real SAP user in background (non-blocking)
      this._discoverTenantUUID(base).catch(() => {});
      const resp = await fetch(base + '/api/v1/dataimport/models/' + encodeURIComponent(this._sacModelId), {
        method: 'GET',
        credentials: 'include',
        headers: { 'x-csrf-token': 'fetch', 'Accept': 'application/json' }
      });
      if (resp.status === 404) {
        // SAC DIS metadata endpoint not available — try to find description in models list
        this._sacModelState = 'ok';
        this._sacModelName  = this._sacModelId;
        this._fetchModelDimensions().catch(() => {});
        if (!this._sacModelDesc) {
          const listResp = await fetch(base + '/api/v1/dataimport/models', {
            credentials: 'include',
            headers: { 'Accept': 'application/json', 'x-sap-dis-request-source': 'fileUploadWidget' }
          }).catch(() => null);
          if (listResp && listResp.ok) {
            const listData = await listResp.json().catch(() => null);
            const list = listData?.value || listData?.d?.results || (Array.isArray(listData) ? listData : []);
            const match = list.find(m => (m.modelName || m.name || '') === this._sacModelId ||
                                         (m.id || '') === this._sacModelId ||
                                         (m.id || '') === this._sacDISModelId);
            if (match) {
              const desc = match.description || match.modelDescription || '';
              if (desc) {
                this._sacModelDesc = desc;
                this._storageSet('sac_dis_model_desc', desc);
                const descEl = this._shadow && this._shadow.querySelector('#sacModelDescDisplay');
                if (descEl) { descEl.value = desc; descEl.style.color = '#1D2D3E'; }
              }
            }
          }
        }
      } else if (!resp.ok) {
        throw new Error('HTTP ' + resp.status + (resp.status === 401 || resp.status === 403 ? ' — No DIS permissions' : ''));
      } else {
        const meta = await resp.json().catch(() => ({}));
        this._sacModelName  = meta.description || meta.name || this._sacModelId;
        this._sacModelState = 'ok';
        this._fetchModelDimensions().catch(() => {});
        // Always re-try user discovery after DIS auth to get the real runtime user
        this._discoverTenantUUID(base).catch(() => {});
        // populate description for MODEL NAME display field
        if (meta.description && meta.description !== this._sacModelId) {
          this._sacModelDesc = meta.description;
          this._storageSet('sac_dis_model_desc', meta.description);
        }
      }
    } catch (err) {
      this._sacModelName  = err.message || 'Connection error';
      this._sacModelState = 'error';
    }
    this._updateHeaderSubtitle();
    // update MODEL NAME input without full re-render
    const descEl = this._shadow && this._shadow.querySelector('#sacModelDescDisplay');
    if (descEl) {
      const desc = this._sacModelDesc || '';
      descEl.value = desc;
      descEl.style.color = desc ? '#1D2D3E' : '#A9B8C8';
    }
  }

  // ── Fetch model dimension structure from SAC ─────────────────────────────
  async _fetchModelDimensions() {
    const guid = this._sacDISModelId || this._sacModelId;
    const tech = this._sacModelId;
    if (!guid) return;
    this._sacDimLoading = true;
    this._sacDimError   = '';
    this._sacModelDimensions = [];
    this._render();
    try {
      const base = (this._sacTenantUrl || window.location.origin).replace(/\/+$/, '');
      let dims = [];

      // ── Priority 1: SAC FPA REST API (POST, confirmed working on this tenant) ──
      // POST /sap/fpa/services/rest/fpa/model[?tenant=uuid]
      // Body: {"action":"getDesignTime","data":{"resourceId":"{DIS_GUID}","metadata":{},"includeDatasphereInfos":true}}
      const fpaBody = JSON.stringify({ action: 'getDesignTime', data: { resourceId: guid, metadata: {}, includeDatasphereInfos: true } });
      const fpaEndpoint = base + '/sap/fpa/services/rest/fpa/model';
      const tenantUUID = await this._discoverTenantUUID(base);
      const fpaUrls = tenantUUID
        ? [fpaEndpoint + '?tenant=' + encodeURIComponent(tenantUUID), fpaEndpoint]
        : [fpaEndpoint];
      for (const url of fpaUrls) {
        try {
          const r = await fetch(url, {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: fpaBody
          });
          if (r.ok) {
            const data = await r.json().catch(() => null);
            if (data) { dims = this._parseDimensionsFromFPA(data); }
            if (dims.length > 0) { break; }
          }
        } catch (_) { continue; }
      }

      // ── Priority 2: DIS fallback endpoints (GET) ─────────────────────────────
      if (dims.length === 0) {
        const iType = this._sacImportType || 'privateFactData';
        const attempts = [
          base + '/api/v1/dataimport/models/' + encodeURIComponent(guid) + '/' + iType,
          base + '/api/v1/dataimport/models/' + encodeURIComponent(tech) + '/' + iType,
          base + '/api/v1/dataimport/models/' + encodeURIComponent(guid) + '/dimensions',
          base + '/api/v1/dataimport/models/' + encodeURIComponent(tech) + '/dimensions',
          base + '/api/v1/dataimport/models/' + encodeURIComponent(guid),
          base + '/api/v1/dataimport/models/' + encodeURIComponent(tech),
          base + '/api/v1/dataexport/providers/sac/' + encodeURIComponent(tech) + '/$metadata',
          base + '/api/v1/dataexport/providers/sac/' + encodeURIComponent(guid) + '/$metadata',
          base + '/api/v1/planning/models/' + encodeURIComponent(tech),
          base + '/api/v1/planning/models/' + encodeURIComponent(guid),
        ];
        for (const url of attempts) {
          try {
            const r = await fetch(url, {
              credentials: 'include',
              headers: { 'x-csrf-token': 'fetch', 'Accept': 'application/json,application/xml,*/*', 'x-sap-dis-request-source': 'fileUploadWidget' }
            });
            const ct = r.headers.get('content-type') || '';
            if (ct.includes('xml')) {
              const xml = await r.text().catch(() => null);
              if (r.ok && xml) { dims = this._parseDimensionsFromXml(xml); }
            } else {
              const data = await r.json().catch(() => null);
              if (r.ok && data) { dims = this._parseDimensions(data); }
            }
            if (dims.length > 0) { break; }
          } catch (_) { continue; }
        }
      }

      this._sacModelDimensions = dims;
      if (dims.length > 0) this._autoMapColumns();
      if (dims.length === 0) {
        this._sacDimError = 'Could not load model dimensions automatically. Configure column mapping manually.';
      }
    } catch (err) {
      this._sacDimError = 'Could not load model dimensions: ' + err.message;
      console.warn('[DIS] dimension fetch failed:', err.message);
    }
    this._sacDimLoading = false;
    this._render();
  }

  // Discover SAC tenant UUID (and optionally the current user) without hardcoding
  async _discoverTenantUUID(base) {
    if (this._cachedTenantUUID) return this._cachedTenantUUID;
    // Try SAC global variables first (cheapest) — also grab user if available
    try {
      const uuid = window?.__sap_umi_config?.tenant
        || window?.sap?.umi?.config?.tenant
        || window?.sap?.authz?.tenantId
        || window?.SapAnalyticsCloud?.tenantId
        || null;
      if (uuid && /^[0-9a-f-]{36}$/i.test(uuid)) {
        this._cachedTenantUUID = uuid;
      }
      // Always try to detect the real runtime user — overrides any Story Builder configured value
      const DEFAULT_USER = 'SAP User (Planning)';
      {
        const u = window?.__sap_umi_config?.user?.loginName
          || window?.__sap_umi_config?.user?.name
          || window?.__sap_umi_config?.loginName
          || window?.sap?.umi?.currentUser?.loginName
          || window?.sap?.umi?.currentUser?.name
          || window?.sap?.umi?.config?.user?.loginName
          || window?.sap?.umi?.config?.user?.name
          || window?.SapAnalyticsCloud?.currentUser?.loginName
          || window?.SapAnalyticsCloud?.currentUser?.name
          || window?.sap?.sac?.app?.accessControl?.currentUser?.loginName
          || window?.sap?.sac?.app?.accessControl?.currentUser?.name
          || window?.sap?.sac?.app?.context?.user?.loginName
          || window?.sap?.sac?.app?.context?.user?.name
          || window?.sap?.sac?.DataImport?.user?.loginName
          || window?.sapbi_page?.model?.getProperty?.('/user/name')
          || window?.sapbi_page?.model?.getProperty?.('/user/loginName')
          || null;
        if (u && u !== DEFAULT_USER) {
          this._currentUser = u;
        }
      }
      if (this._cachedTenantUUID) return this._cachedTenantUUID;
    } catch (_) {}
    const sessionBase = (base || window.location.origin);
    // SAC FPA session endpoint accepts GET with ?request= JSON param
    const sessionActions = [
      '{"action":"getUserInfo","data":{}}',
      '{"action":"getState","data":{}}',
      '{"action":"getUser","data":{}}',
      '{}',
    ];
    for (const action of sessionActions) {
      try {
        const url = sessionBase + '/sap/fpa/services/rest/session?request=' + encodeURIComponent(action);
        const r = await fetch(url, { credentials: 'include', headers: { 'Accept': 'application/json' } });
        if (r.ok) {
          const data = await r.json().catch(() => null);
          if (data) {
            const uuid = data?.tenantId || data?.tenant || data?.id || data?.data?.tenantId
              || data?.state?.tenantId || null;
            if (uuid && /^[0-9a-f-]{36}$/i.test(uuid)) this._cachedTenantUUID = uuid;
            const u = data?.user?.loginName || data?.user?.name || data?.loginName
              || data?.userName || data?.user?.email || data?.state?.user?.loginName
              || data?.data?.user?.loginName || null;
            if (u && u !== 'SAP User (Planning)') { this._currentUser = u; }
            if (this._cachedTenantUUID) return this._cachedTenantUUID;
          }
        }
      } catch (_) {}
    }
    // Try POST to session endpoint as fallback
    try {
      const r = await fetch(sessionBase + '/sap/fpa/services/rest/session', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ action: 'getState', data: {} })
      });
      if (r.ok) {
        const data = await r.json().catch(() => null);
        if (data) {
          const uuid = data?.tenantId || data?.tenant || data?.id || null;
          if (uuid && /^[0-9a-f-]{36}$/i.test(uuid)) { this._cachedTenantUUID = uuid; return uuid; }
          const u = data?.user?.loginName || data?.loginName || data?.userName || null;
          if (u && u !== 'SAP User (Planning)') { this._currentUser = u; }
        }
      }
    } catch (_) {}
    // Last resort: try SAC user endpoints — wider list covering SAC-specific paths
    const userEndpoints = [
      sessionBase + '/api/v1/users/me',
      sessionBase + '/sap/fpa/api/users/me',
      sessionBase + '/sap/fpa/services/rest/session/currentUser',
      sessionBase + '/sap/fpa/services/rest/fpa/user',
      sessionBase + '/sap/bi/aad/is/fpa/api/app/v1/users/currentUser',
      sessionBase + '/sap/fpa/services/rest/session',
    ];
    for (const url of userEndpoints) {
      try {
        const r = await fetch(url, { credentials: 'include', headers: { 'Accept': 'application/json' } });
        if (r.ok) {
          const data = await r.json().catch(() => null);
          if (data) {
            const u = data?.loginName || data?.user?.loginName || data?.userName
              || data?.name || data?.email || data?.id || null;
            if (u && u !== 'SAP User (Planning)') {
              this._currentUser = u;
              break;
            }
          }
        }
      } catch (_) {}
    }
    return null;
  }

  // Parse SAC FPA REST response: { DIMENSION: [{ metadata: { id: { name } }, data: { type, dimensionId, description } }] }
  _parseDimensionsFromFPA(data) {
    const dimArray = data?.DIMENSION;
    if (!Array.isArray(dimArray) || dimArray.length === 0) return [];
    const AUTO_TYPES    = new Set(['VERSIONDIM', 'TIMEHANA']);
    const MEASURE_TYPES = new Set(['MEASURE', 'KPI', 'AMOUNT', 'QUANTITY', 'SIGNEDDATA']);
    return dimArray.map(d => {
      const dimId   = d?.metadata?.id?.name || d?.data?.dimensionId || '';
      const dimType = (d?.data?.type || '').toUpperCase();
      const desc    = d?.data?.description || dimId;
      const isAuto  = AUTO_TYPES.has(dimType) || dimId.toUpperCase() === 'VERSION' || dimId.toUpperCase() === 'DATE';
      return {
        id:          dimId,
        description: desc,
        type:        dimType || 'GENERIC',
        isMeasure:   MEASURE_TYPES.has(dimType),
        isAuto,
      };
    }).filter(d => d.id);
  }

  _parseDimensionsFromXml(xml) {
    const dims = [];
    const seen = new Set();
    const propRx = /<Property[^>]+Name="([^"]+)"[^>]*Type="([^"]+)"[^>]*>/g;
    let m;
    while ((m = propRx.exec(xml)) !== null) {
      const id = m[1];
      // Skip: system prefix, sub-attributes (contain __), time/version sub-properties
      if (id.startsWith('_')) continue;
      if (id.includes('__')) continue;
      if (seen.has(id.toUpperCase())) continue;
      seen.add(id.toUpperCase());
      const typeRaw = m[2].replace('Edm.', '').toUpperCase();
      const isAuto    = id.toUpperCase() === 'VERSION' || id.toUpperCase() === 'DATE';
      const isMeasure = typeRaw === 'DECIMAL' || typeRaw === 'DOUBLE' || typeRaw === 'INT32' || typeRaw === 'INT64';
      dims.push({ id, description: id, type: typeRaw, isMeasure, isAuto });
    }
    return dims;
  }

  _parseDimensions(data) {
    // SAC DIS returns columns as "columns" array with "columnID" field (CSRF endpoint),
    // or as "dimensions" array with "id" field (metadata endpoint).
    const raw = Array.isArray(data)
      ? data
      : (data?.columns || data?.dimensions || data?.d?.dimensions || data?.value || data?.d?.results || []);
    const AUTO_TYPES    = new Set(['VERSION', 'DATE', 'FISCAL_YEAR', 'FISCAL_PERIOD']);
    const MEASURE_TYPES = new Set(['MEASURE', 'KPI', 'AMOUNT', 'QUANTITY', 'SIGNEDDATA']);
    return raw.map(d => {
      const typeRaw = (d.type || d.columnType || d.dimensionType || d.DimensionType || '').toUpperCase();
      const colId   = d.columnID || d.id || d.dimensionId || d.DimensionId || d.name || d.Name || '';
      return {
        id:          colId,
        description: d.description || d.columnDescription || d.Description || d.label || d.name || colId,
        type:        typeRaw || 'GENERIC',
        isMeasure:   MEASURE_TYPES.has(typeRaw),
        isAuto:      AUTO_TYPES.has(typeRaw),
      };
    }).filter(d => d.id);
  }

  _autoMapColumns() {
    const ALIASES    = { 'ID': 'CAPEX_ITEM', 'H1': 'AMOUNT', 'IMPORTE': 'AMOUNT', 'MONTO': 'AMOUNT' };
    const EXCL_NAMES = new Set(['DESCRIPTION', 'DESCRIPCION', 'DESC', 'NOTES', 'NOTA', 'COMMENT']);
    const mapping  = {};
    const excluded = [];
    for (const col of (this._requiredColumns || [])) {
      const up = col.toUpperCase();
      if (EXCL_NAMES.has(up)) { excluded.push(col); continue; }
      const alias = ALIASES[up];
      if (alias) { mapping[col] = alias; continue; }
    }
    this._columnMapping   = mapping;
    this._disExcludedCols = excluded;
    this._storageSet('sac_column_mapping', mapping);
    this._storageSet('sac_dis_excluded_cols', excluded);
  }

  // Updates only the header subtitle span — avoids full re-render
  _updateHeaderSubtitle() {
    const sub = this._shadow && this._shadow.querySelector('.sap-subtitle');
    if (!sub) return;
    const badge =
      this._sacModelState === 'connecting' ? ' &nbsp;|&nbsp; <span style="color:#A9B8C8;font-weight:600;">⏳ Conectando…</span>' :
      this._sacModelState === 'ok'         ? ' &nbsp;|&nbsp; <span style="color:#5BBFFF;font-weight:700;">📊 ' + this._esc(this._sacModelName || this._sacModelId) + '</span>' :
      this._sacModelState === 'error'      ? ' &nbsp;|&nbsp; <span style="color:#E67E22;font-weight:600;" title="' + this._esc(this._sacModelName) + '">⚠️ ' + this._esc(this._sacModelName.slice(0, 60)) + '</span>' :
      '';
    sub.innerHTML = 'Multi-Sheet Consolidation · Transform &amp; Convert · Alert Semaphores · v' + _EPM_VERSION + badge;
  }

  // ── Fetch list of all models from SAC DIS ─────────────────────────────────
  async _fetchSacModels() {
    this._sacModelsLoading  = true;
    this._showModelPicker   = true;
    this._modelPickerFilter = '';
    this._sacModels         = [];
    this._render();
    // Auto-focus search input after first render
    requestAnimationFrame(() => {
      const inp = this._shadow && this._shadow.getElementById('modelPickerFilterInp');
      if (inp) inp.focus();
    });
    try {
      const base = (this._sacTenantUrl || window.location.origin).replace(/\/+$/, '');
      const resp = await fetch(base + '/api/v1/dataimport/models', {
        method: 'GET', credentials: 'include',
        headers: { 'Accept': 'application/json', 'x-sap-dis-request-source': 'fileUploadWidget' }
      });
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      const data = await resp.json().catch(() => null);
      const raw  = Array.isArray(data) ? data : (data?.d?.results || data?.value || data?.models || []);

      const detectImportType = (m) => {
        // Try direct fields first
        const direct = m.importType || m.ImportType || m.import_type || m.type || m.modelType || m.ModelType || '';
        if (direct) return direct;
        // Infer from name/description keywords
        const haystack = ((m.modelName || m.name || '') + ' ' + (m.modelDescription || m.description || '')).toLowerCase();
        if (haystack.includes('plan') || haystack.includes('budget') || haystack.includes('forecast')) return 'privateFactData';
        return 'factData';
      };

      this._sacModels = raw.map(m => ({
        id:          m.modelID          || m.id      || m.modelId    || '',
        name:        m.modelName        || m.name    || '',
        description: m.modelDescription || m.description || m.label || '',
        importType:  detectImportType(m)
      })).filter(m => m.id);

      // Sort: current model first, then Planning, then rest — alphabetical within each group
      const curId = this._sacModelId || '';
      this._sacModels.sort((a, b) => {
        const aActive = a.id === curId ? 0 : 1;
        const bActive = b.id === curId ? 0 : 1;
        if (aActive !== bActive) return aActive - bActive;
        const aP = a.importType === 'privateFactData' ? 0 : 1;
        const bP = b.importType === 'privateFactData' ? 0 : 1;
        if (aP !== bP) return aP - bP;
        return (a.name || a.id).localeCompare(b.name || b.id);
      });

    } catch (err) {
      this._sacModels = [];
      this._showModelPicker = false;
      this._notify('Error listing SAC models: ' + err.message, 'error');
    }
    this._sacModelsLoading = false;
    this._render();
    // Re-focus after loading completes
    requestAnimationFrame(() => {
      const inp = this._shadow && this._shadow.getElementById('modelPickerFilterInp');
      if (inp) inp.focus();
    });
  }

  // Resolves the SAC technical name (e.g. PLAN_CAPEX_PLANNING) to the DIS internal GUID
  async _resolveDISModelId() {
    if (this._sacDISModelId) return this._sacDISModelId;
    try {
      const base = (this._sacTenantUrl || window.location.origin).replace(/\/+$/, '');
      const resp = await fetch(base + '/api/v1/dataimport/models', {
        credentials: 'include',
        headers: { 'Accept': 'application/json', 'x-sap-dis-request-source': 'fileUploadWidget' }
      });
      if (!resp.ok) return this._sacModelId;
      const data = await resp.json().catch(() => []);
      const raw  = Array.isArray(data) ? data : (data?.d?.results || data?.value || []);
      const match = raw.find(m =>
        m.modelName === this._sacModelId ||
        m.modelID   === this._sacModelId ||
        (m.modelDescription || '').includes(this._sacModelId)
      );
      if (match?.modelID) {
        this._sacDISModelId = match.modelID;
        this._storageSet('sac_dis_guid', match.modelID);
        // Also populate MODEL NAME from the matched model description
        const desc = match.modelDescription || match.description || match.label || match.modelName || '';
        if (desc && desc !== this._sacModelId) {
          this._sacModelDesc = desc;
          this._storageSet('sac_dis_model_desc', desc);
          const descEl = this._shadow && this._shadow.querySelector('#sacModelDescDisplay');
          if (descEl) { descEl.value = desc; descEl.style.color = '#1D2D3E'; }
        }
        return match.modelID;
      }
    } catch (_) {}
    console.warn('[DIS] GUID not resolved — using technical name as fallback:', this._sacModelId, '(may cause [1003])');
    return this._sacModelId; // fallback: use as-is
  }

  // SAC DIS REST API — 3-step flow:
  // 1. CSRF  : GET /models/{GUID}/{importType} with x-csrf-token: fetch
  // 2. Create + Upload: POST /models/{GUID}/{importType} with CSV body → { jobID }
  // 3. Run   : POST /jobs/{jobId}/run
  // 4. Poll  : GET /jobs/{jobId} until successful

  async _callDISApi(rows) {
    const base       = (this._sacTenantUrl || window.location.origin).replace(/\/+$/, '');
    const DIS        = base + '/api/v1/dataimport';
    const DIS_HEADER = { 'x-sap-dis-request-source': 'fileUploadWidget' };
    const _setLoading = (txt) => { this._loadingText = txt; this._render(); };

    // ── 0. Resolve DIS internal GUID ─────────────────────────────────────────
    _setLoading('🔍 Resolving model ID in SAC DIS…');
    const disModelId = await this._resolveDISModelId();

    // ── 1. Build SAC-name rows (enables client-side merge), then CSV ──────────
    const disExcluded = new Set(this._disExcludedCols || ['DESCRIPTION']);
    const cols = [...this._requiredColumns].filter(c => !disExcluded.has(c));
    if (this._targetVersion && !cols.includes('Version')) cols.unshift('Version');
    if (this._targetDate    && !cols.includes('Date'))    cols.unshift('Date');
    const mapping = this._columnMapping || {};
    const revMap = {};
    Object.entries(mapping).forEach(([excelCol, sacName]) => { revMap[sacName] = excelCol; });
    const sacCols = cols.map(c => mapping[c] || c);

    // Build rows as SAC-name objects first
    let sacRows = rows.map(r => {
      const obj = {};
      cols.forEach((col, i) => {
        let v;
        if      (col === 'Version') v = this._targetVersion || '';
        else if (col === 'Date')    v = this._targetDate ? String(this._targetDate) : '';
        else                        v = r[col] ?? r[revMap[col]] ?? '';
        obj[sacCols[i]] = String(v).trim();
      });
      return obj;
    });

    // ── 1b. For Update/Append: data check + confirm before uploading ─────────────
    // Primary source: existingDataInfo property set by SAC story script (Table_1).
    // Fallback: OData Export endpoint (returns 400 on most tenants — requires OAuth).

    // Client-side merge: runs for both update and append when existingDataInfo is populated.
    // Append → sums existing + uploaded values; Update → replaces matching values with uploaded.
    // In both cases all unmatched existing rows are preserved so DIS never erases them.
    if ((this._importMethod === 'update' || this._importMethod === 'append') && this._existingDataInfo?.rows?.length > 0) {
      sacRows = this._accumulateWithExisting(sacRows, this._existingDataInfo.rows, sacCols);
    }

    const isNonReplace = this._importMethod === 'update' || this._importMethod === 'append';
    if (isNonReplace) {
      const isAccumMode = sacRows.some(r => r._wasAccumulated);
      const modeLabel  = this._importMethod === 'update' ? (isAccumMode ? 'Update + Accumulate' : 'Update') : (isAccumMode ? 'Append + Accumulate' : 'Append');
      const ver        = this._targetVersion || '—';
      const dat        = this._targetDate    || '—';

      const appendNoData = this._importMethod === 'append' && this._existingDataInfo == null;
      const disNote = isAccumMode
        ? 'Accumulate mode: the widget sums your uploaded increments to the existing SAC values before sending to DIS.\nSAC DIS will store the final accumulated totals shown above.'
        : this._importMethod === 'update'
          ? 'Update mode: SAC DIS replaces matching rows with the uploaded values.\nRows in SAC that are NOT in the Excel are automatically appended to the CSV so DIS never deletes them.\nIf existingDataInfo is populated, the widget adds those preserved rows before uploading.'
          : 'Append mode: adds new rows; existing rows with matching keys are replaced.\nOnly available for public versions (factData). For private versions, DIS replaces the full block.';
      const proceed = await this._showConfirmModal({ modeLabel, ver, dat, sacRows, sacCols, isAccumMode, disNote, appendNoData });
      if (!proceed) {
        this._isLoading = false;
        this._render();
        return { cancelled: true };
      }
    }

    // Build CSV from sacRows — filter out system/accumulation helper fields
    const sacColsFinal = sacRows.length > 0 ? Object.keys(sacRows[0]).filter(k => !k.startsWith('_')) : sacCols;
    const csvLines = [sacColsFinal.join(',')];
    for (const r of sacRows) {
      const vals = sacColsFinal.map(col => {
        let v = String(r[col] ?? '').trim();
        if (v.includes(',') || v.includes('"') || v.includes('\n')) {
          v = '"' + v.replace(/"/g, '""') + '"';
        }
        return v;
      });
      csvLines.push(vals.join(','));
    }
    const csvBody = csvLines.join('\n');

    // ── 2. CSRF token ─────────────────────────────────────────────────────────
    _setLoading('🔑 Fetching CSRF token from SAC DIS…');
    const importType = this._sacImportType || 'privateFactData';
    // B5 fix: extracted into async helper so M3 can call it again on 403.
    // Checks HTTP status before extracting the token — a 401/403 now surfaces
    // a clear 'No DIS permissions' message instead of a silent empty token.
    const _fetchCSRF = async () => {
      const r = await (this._sacTenantUrl ? Promise.resolve(this._sacTenantUrl) : Promise.resolve(window.location.origin)).then(async () => {
        return globalThis.fetch(DIS + '/models/' + encodeURIComponent(disModelId) + '/' + importType, {
          method: 'GET', credentials: 'include',
          headers: { 'x-csrf-token': 'fetch', 'Accept': 'application/json', ...DIS_HEADER }
        });
      });
      if (!r.ok && r.status !== 404) {
        throw new Error('CSRF fetch HTTP ' + r.status +
          (r.status === 401 || r.status === 403
            ? ' — No DIS permissions for model ' + disModelId
            : ''));
      }
      return r.headers.get('x-csrf-token') || r.headers.get('X-Csrf-Token') || '';
    };
    let csrfToken = await _fetchCSRF();

    // ── 3. Create job + upload data (single-step CSV POST) ───────────────────
    // Write mode (Update/Append) is handled client-side in step 1b — DIS v1 always Replaces.
    _setLoading('📤 Sending ' + sacRows.length + ' rows to SAC DIS…');
    const importTypesToTry = [importType, importType === 'privateFactData' ? 'factData' : 'privateFactData'];
    let jobCreateResp, usedImportType;

    for (const iType of importTypesToTry) {
      const r = await fetch(DIS + '/models/' + encodeURIComponent(disModelId) + '/' + iType, {
        method: 'POST', credentials: 'include',
        headers: { 'Content-Type': 'text/csv', 'x-csrf-token': csrfToken, ...DIS_HEADER },
        body: csvBody
      });
      if (r.ok) { jobCreateResp = r; usedImportType = iType; break; }
      let errBody = {};
      try { errBody = await r.clone().json(); } catch (_) {}
      const errMsg = JSON.stringify(errBody);
      if (r.status !== 404 && !errMsg.includes('1704-1801-3304')) {
        const msg = errBody?.error?.message || errBody?.message || errBody?.errorDetails?.[0]?.message || 'Upload+Create HTTP ' + r.status;
        throw new Error(msg);
      }
      jobCreateResp = r;
    }
    if (!jobCreateResp?.ok) {
      let msg = 'Upload+Create HTTP ' + (jobCreateResp?.status || '?');
      try { const b = await jobCreateResp.json(); msg = b?.error?.message || b?.message || msg; } catch (_) {}
      throw new Error(msg + ' — Check the model technical name in SAC Modeler');
    }
    if (usedImportType && usedImportType !== this._sacImportType) {
      this._sacImportType = usedImportType;
      this._storageSet('sac_import_type', usedImportType);
    }

    const jobCreateBody = await jobCreateResp.json().catch(() => ({}));
    const jobId  = jobCreateBody.jobID || jobCreateBody.jobId || jobCreateBody.id;
    const jobUrl = jobCreateBody.jobURL || jobCreateBody.jobUrl || '';
    if (!jobId) throw new Error('SAC DIS did not return a jobID: ' + JSON.stringify(jobCreateBody));

    // ── 4. Upload CSV data (two-step tenant: job created empty) ──────────────
    // Check initial job status; if READY_FOR_DATA the tenant requires a separate data upload.
    // Try POST /jobs/{jobId} (SAP DIS SDK canonical) then /jobs/{jobId}/data as fallback.
    _setLoading('📤 Uploading data to DIS job…');
    const jobCheckResp = await fetch(DIS + '/jobs/' + jobId, {
      method: 'GET', credentials: 'include',
      headers: { 'Accept': 'application/json', ...DIS_HEADER }
    });
    const jobCheckBody  = jobCheckResp.ok ? await jobCheckResp.json().catch(() => ({})) : {};
    const jobInitStatus = ((jobCheckBody.d || jobCheckBody).jobStatus || (jobCheckBody.d || jobCheckBody).status || '').toUpperCase();

    if (jobInitStatus === 'READY_FOR_DATA') {
      let dataUploaded = false;
      // Try SAP-provided jobURL first, then canonical /jobs/{id}, then /jobs/{id}/data
      const dataUrls = [jobUrl, DIS + '/jobs/' + jobId, DIS + '/jobs/' + jobId + '/data'].filter(Boolean);
      for (const dataUrl of dataUrls) {
        const dataResp = await globalThis.fetch(dataUrl, {
          method: 'POST', credentials: 'include',
          headers: {
            'Content-Type': 'text/csv',
            'x-csrf-token': csrfToken,
            ...DIS_HEADER
          },
          body: csvBody
        });
        if (dataResp.ok) { dataUploaded = true; break; }
        if (dataResp.status === 405 || dataResp.status === 404) continue;
        // M3 fix: some tenants issue single-use CSRF tokens; re-fetch on 403 and retry once.
        if (dataResp.status === 403) {
          try {
            csrfToken = await _fetchCSRF();
            const retryResp = await globalThis.fetch(dataUrl, {
              method: 'POST', credentials: 'include',
              headers: { 'Content-Type': 'text/csv', 'x-csrf-token': csrfToken, ...DIS_HEADER },
              body: csvBody
            });
            if (retryResp.ok) { dataUploaded = true; break; }
          } catch (_) {}
        }
        let msg = 'Data upload HTTP ' + dataResp.status;
        try { const b = await dataResp.json(); msg = b?.error?.message || b?.message || msg; } catch (_) {}
        throw new Error(msg);
      }
      if (!dataUploaded) { /* all data-upload endpoints failed — job may still auto-execute */ }
    }

    // ── 5. Run the job ────────────────────────────────────────────────────────
    _setLoading('🚀 Applying data to model ' + this._sacModelId + '…');
    const runResp = await fetch(DIS + '/jobs/' + jobId + '/run', {
      method: 'POST', credentials: 'include',
      headers: { 'x-csrf-token': csrfToken, ...DIS_HEADER }
    });
    if (!runResp.ok && runResp.status !== 405 && runResp.status !== 412) {
      let msg = 'Run HTTP ' + runResp.status;
      try { const b = await runResp.json(); msg = b?.error?.message || b?.message || msg; } catch (_) {}
      throw new Error(msg);
    }
    if (runResp.status === 405 || runResp.status === 412) { /* auto-execute tenant — proceed to poll */ }

    // ── 6. Poll GET /jobs/{jobId} until successful ────────────────────────────
    _setLoading('⏳ Waiting for SAC DIS confirmation…');
    const pollResult = await this._pollJobStatus(
      DIS + '/jobs/' + jobId,
      ['SUCCESSFUL', 'SUCCESS', 'COMPLETED', 'COMPLETED_WITH_FAILURES', 'COMPLETE'],
      ['FAILED', 'UPLOADING_FAILED', 'UPLOADINGFAILED'],
      120, 3000, _setLoading, DIS_HEADER
    );

    // ── 7. Fetch invalid records to detect silently-rejected rows ─────────────
    try {
      const invResp = await fetch(DIS + '/jobs/' + jobId + '/invalidrecords', {
        method: 'GET', credentials: 'include',
        headers: { 'Accept': 'application/json', ...DIS_HEADER }
      });
      if (invResp.ok) {
        const invBody = await invResp.json().catch(() => ({}));
        const records = invBody.value || invBody.invalidRecords || invBody.records || (Array.isArray(invBody) ? invBody : []);
        if (records.length > 0) {
          pollResult._invalidRecords = records;
          pollResult._invalidCount   = records.length;
        }
      }
    } catch (_) {}

    return pollResult;
  }

  // Polls a DIS /status URL until one of the target statuses is reached.
  async _pollJobStatus(statusUrl, targetStatuses, failStatuses, maxAttempts, intervalMs, _setLoading, extraHeaders) {
    for (let i = 0; i < maxAttempts; i++) {
      await new Promise(r => setTimeout(r, intervalMs));
      const r = await fetch(statusUrl, {
        method: 'GET', credentials: 'include',
        headers: { 'Accept': 'application/json', ...(extraHeaders || {}) }
      });
      if (!r.ok) { continue; }
      const body   = await r.json().catch(() => ({}));
      // SAC DIS may return OData format { d: { status: ... } } or flat { status: ... }
      const inner  = body.d || body;
      const status = (inner.jobStatus || inner.status || body.jobStatus || body.status || '').toUpperCase();
      if (targetStatuses.some(s => status === s || status.startsWith(s))) return body;
      if ((failStatuses || []).some(s => status.startsWith(s.toUpperCase()) || s.toUpperCase().startsWith(status))) {
        throw new Error('SAC DIS job ' + status + ': ' + (inner.message || inner.errorMessage || body.message || JSON.stringify(inner).slice(0, 200)));
      }
      if (status === 'READY_FOR_DATA' && i >= 4) {
        throw new Error('SAC DIS: job did not receive data (still READY_FOR_DATA after ' + (i+1) + ' attempts). Check DIS permissions or model technical name.');
      }
      if (_setLoading) _setLoading('⏳ SAC DIS: ' + (status || 'processing') + '…');
    }
    throw new Error('Timeout waiting for SAC DIS (URL: ' + statusUrl + ')');
  }

  // ── Core conversion resolver ─────────────────────────────────────────────────
  _applyConversionToValue(rawVal, rules) {
    for (let i = 0; i < rules.length; i++) {
      const rule = rules[i];
      const mode = (rule.mode || 'EXACT').toUpperCase();
      const src  = String(rule.source || '');
      const tgt  = String(rule.target || '');

      if (mode === 'EXACT' && rawVal === src) {
        return { out: tgt, hit: true, rule };
      }
      if (mode === 'SLICE') {
        const start = rule.sliceStart !== undefined && rule.sliceStart !== '' ? Number(rule.sliceStart) : 0;
        const end   = rule.sliceEnd   !== undefined && rule.sliceEnd   !== '' ? Number(rule.sliceEnd)   : undefined;
        return { out: rawVal.slice(start, end), hit: true, rule };
      }
      if (mode === 'REGEX') {
        try {
          const re = new RegExp(src);
          if (re.test(rawVal)) return { out: rawVal.replace(re, tgt), hit: true, rule };
        } catch (e) { /* invalid regex — skip rule */ }
      }
      if (mode === 'PASSTHROUGH' || src === '*') {
        return { out: rawVal, hit: false, rule };
      }
      if (mode === 'DEFAULT') {
        return { out: tgt, hit: true, rule };
      }
    }
    return { out: rawVal, hit: false, noMatch: true };
  }

  // ── Full Transform & Convert pipeline ────────────────────────────────────────
  _applyTransformAndConvert() {
    const headers = this._headers;

    this._rows.forEach(row => {
      if (!row._originalValues) row._originalValues = {};
      if (!row._convLog)        row._convLog        = {};

      // 1. Column Mapping — remap or inject fixed values
      this._requiredColumns.forEach(dim => {
        const map = this._transformMap[dim];
        if (!map) return;
        const fixedVal = String(map.fixed || '').trim();
        const srcCol   = String(map.source || '').trim();
        if (fixedVal !== '') {
          if (!row[dim] || String(row[dim]).trim() === '') {
            row._convLog[dim] = { from: row[dim] || '(Empty)', to: fixedVal, mode: 'FIXED' };
            row[dim] = fixedVal;
          }
        } else if (srcCol && srcCol !== dim && headers.includes(srcCol)) {
          const srcVal = String(row[srcCol] ?? '').trim();
          if (srcVal !== '') {
            row._originalValues[dim] = row[dim];
            row._convLog[dim] = { from: row[dim] || '(Empty)', to: srcVal, mode: 'REMAP' };
            row[dim] = srcVal;
          }
        }
      });

      // 2. Conversion Rules — per-dimension lookup
      this._requiredColumns.forEach(col => {
        const rules = this._convTables[col];
        if (!rules || rules.length === 0) return;
        const rawVal = String(row[col] ?? '').trim();
        if (!rawVal) return;

        const { out, hit, noMatch, rule } = this._applyConversionToValue(rawVal, rules);

        if (hit && out !== rawVal) {
          row._originalValues[col] = rawVal;
          row._convLog[col] = { from: rawVal, to: out, mode: rule ? rule.mode : '—' };
          row[col] = out;
        }

        if (noMatch) {
          const fallback = String(this._convTables[col + '__fallback'] || 'PASSTHROUGH').toUpperCase();
          const defVal   = String(this._convTables[col + '__default']  || '').trim();
          if (fallback === 'ALERT') {
            this._pushAlert(row, col, {
              ruleId: 'CONV-NO-MATCH', severity: 'BLOCKING', semaphore: 'RED',
              msg: 'No conversion match: ' + rawVal, autoFix: ''
            });
          } else if (fallback === 'DEFAULT' && defVal) {
            row._originalValues[col] = rawVal;
            row._convLog[col] = { from: rawVal, to: defVal, mode: 'DEFAULT' };
            row[col] = defVal;
          } else if (fallback === 'REJECT') {
            row._rejected = true;
          }
        }
      });
    });

    // Remove rejected rows and renumber
    const before = this._rows.length;
    this._rows = this._rows.filter(r => !r._rejected);
    this._rows.forEach((r, idx) => { r._rowNum = idx + 2; });
    if (this._rows.length < before) {
      this._logAction('CONV_REJECT', 'Conversion Engine',
        (before - this._rows.length) + ' row(s) rejected (no conversion match)',
        before + ' rows', this._rows.length + ' rows');
    }
  }

  // ── Import conversion file (Excel / CSV / TXT) ───────────────────────────────
  async _importConversionFile(file) {
    const dim = this._convTabActiveCol;
    if (!dim) return;
    try {
      const ext = (file.name.split('.').pop() || '').toUpperCase();
      let importedRules = [];

      const parseAOA = (aoa) => {
        if (aoa.length < 2) return [];
        return aoa.slice(1).map(r => ({
          mode:   String(r[2] || 'EXACT').trim().toUpperCase() || 'EXACT',
          source: String(r[0] || '').trim(),
          target: String(r[1] || '').trim()
        })).filter(r => r.source);
      };

      if (['CSV', 'TXT'].includes(ext)) {
        const text = await this._readFileAsText(file);
        importedRules = parseAOA(this._parseDelimitedTextToAOA(text, 'AUTO'));
      } else {
        if (typeof XLSX === 'undefined') { this._notify('XLSX engine not ready.', 'error'); return; }
        const buffer = await this._readFileAsArrayBuffer(file);
        const wb  = XLSX.read(new Uint8Array(buffer), { type: 'array' });
        const aoa = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1 });
        importedRules = parseAOA(aoa);
      }

      if (importedRules.length === 0) { this._notify('No valid rows in conversion file (expected: SOURCE, TARGET, MODE).', 'error'); return; }
      if (!this._convTables[dim]) this._convTables[dim] = [];
      this._convTables[dim].push(...importedRules);
      this._saveConvTables();
      this._logAction('CONV_IMPORT', 'Conversion Engine [' + dim + ']',
        'Imported ' + importedRules.length + ' rule(s) from ' + file.name, '', importedRules.length + ' rules');
      this._notify('Imported ' + importedRules.length + ' rule(s) for ' + dim + '.', 'success');
      this._render();
    } catch (e) {
      this._notify('Import error: ' + e.message, 'error');
    }
  }


  // ── Transform & Convert tab renderer ─────────────────────────────────────────
  _renderTransformConvertTab() {
    const availHeaders = this._headers.length > 0 ? this._headers : this._requiredColumns;
    const activeDim    = this._requiredColumns.includes(this._convTabActiveCol)
      ? this._convTabActiveCol : (this._requiredColumns[0] || 'ID');
    const activeRules  = this._convTables[activeDim] || [];
    const fallback     = String(this._convTables[activeDim + '__fallback'] || 'PASSTHROUGH');
    const defVal       = String(this._convTables[activeDim + '__default']  || '');
    const convertDims  = this._requiredColumns.filter(d => (this._convTables[d] || []).length > 0).length;
    const mappedDims   = this._requiredColumns.filter(d => {
      const m = this._transformMap[d] || {};
      return (m.fixed && m.fixed.trim()) || (m.source && m.source !== d);
    }).length;

    return `
      <div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;flex-wrap:wrap;gap:10px;">
          <div>
            <h3 style="margin:0;color:#1D2D3E;">🔄 Transform &amp; Convert Engine</h3>
            <p style="margin:4px 0 0;color:#556B82;font-size:12px;">
              Map source columns → model dimensions and apply conversion rules (EXACT · SLICE · REGEX · PASSTHROUGH) <strong>before</strong> validation. <span style="color:#B45309;">⚠️ SLICE: to get last 6 chars of a 10-digit code → Start=4, End=empty (not End=6).</span>
              ${mappedDims > 0 || convertDims > 0 ? '<span style="color:#107E3E;font-weight:700;">Active: ' + mappedDims + ' mapping(s) · ' + convertDims + ' dimension(s) with conversion rules.</span>' : '<span style="color:#788FA6;">No rules configured yet.</span>'}
            </p>
          </div>
          <button class="btn btn-success" id="runTransformBtn" type="button" ${this._rows.length === 0 ? 'disabled style="opacity:0.55;"' : ''}>
            ▶ Apply to ${this._rows.length} Row(s)
          </button>
        </div>

        <!-- Section 1: Column Mapping -->
        <div style="background:#FFFFFF;border:1px solid #D9E0E6;border-radius:8px;padding:16px;margin-bottom:16px;">
          <div style="font-weight:800;color:#005CB9;font-size:13px;margin-bottom:12px;">📐 Column Mapping — Rename or inject fixed values</div>
          <div style="border:1px solid #D9E0E6;border-radius:8px;overflow:hidden;">
            <table>
              <thead>
                <tr>
                  <th style="width:130px;">Model Dimension</th>
                  <th>Source Column (from file)</th>
                  <th style="width:200px;">Fixed Override</th>
                  <th style="width:100px;text-align:center;">Status</th>
                </tr>
              </thead>
              <tbody>
                ${this._requiredColumns.map(dim => {
                  const map = this._transformMap[dim] || {};
                  const hasFixed = map.fixed && String(map.fixed).trim() !== '';
                  const srcMatch = map.source && map.source !== dim && availHeaders.includes(map.source);
                  const status   = hasFixed ? 'FIXED' : (srcMatch ? 'REMAP' : 'PASS');
                  const statusColor = status === 'REMAP' ? '#107E3E' : (status === 'FIXED' ? '#005CB9' : '#788FA6');
                  const statusBg    = status === 'REMAP' ? '#E6F9EC' : (status === 'FIXED' ? '#EBF5FF' : '#F0F3F6');
                  return '<tr>' +
                    '<td><span class="col-pill">' + this._esc(dim) + '</span></td>' +
                    '<td><select class="input-std trf-src-sel" data-dim="' + this._esc(dim) + '" style="width:100%;max-width:280px;">' +
                      '<option value="">— Same name (' + this._esc(dim) + ') —</option>' +
                      availHeaders.filter(h => h !== dim).map(h =>
                        '<option value="' + this._esc(h) + '"' + (map.source === h ? ' selected' : '') + '>' + this._esc(h) + '</option>'
                      ).join('') +
                    '</select></td>' +
                    '<td><input type="text" class="input-std trf-fixed-inp" data-dim="' + this._esc(dim) + '" style="width:100%;box-sizing:border-box;" placeholder="e.g. 202601 or 1000" value="' + this._esc(map.fixed || '') + '" /></td>' +
                    '<td style="text-align:center;"><span style="background:' + statusBg + ';color:' + statusColor + ';padding:3px 10px;border-radius:12px;font-size:10px;font-weight:800;">' + status + '</span></td>' +
                  '</tr>';
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <!-- Section 2: Conversion Rules -->
        <div style="background:#FFFFFF;border:1px solid #D9E0E6;border-radius:8px;padding:16px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:8px;">
            <div style="font-weight:800;color:#005CB9;font-size:13px;">🔁 Conversion Rules — per Dimension</div>
            <div style="display:flex;gap:6px;align-items:center;">
              <span style="font-size:10px;color:#556B82;font-weight:600;">File format: SOURCE_VALUE, TARGET_VALUE, MODE (optional)</span>
              <button class="btn btn-ghost" id="convImportBtn" type="button" style="font-size:11px;padding:6px 10px;">📂 Import File</button>
              <input type="file" id="convFileInput" accept=".xlsx,.csv,.txt" style="display:none;" />
            </div>
          </div>

          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px;">
            ${this._requiredColumns.map(dim => {
              const ruleCount = (this._convTables[dim] || []).length;
              const isActive  = dim === activeDim;
              return '<button type="button" class="conv-dim-btn" data-dim="' + this._esc(dim) + '" style="padding:5px 14px;border-radius:16px;font-size:11px;font-weight:700;cursor:pointer;border:1px solid ' + (isActive ? '#0070F2' : '#D9E0E6') + ';background:' + (isActive ? '#0070F2' : '#FFFFFF') + ';color:' + (isActive ? '#FFFFFF' : '#32363A') + ';transition:all 0.15s;">' +
                this._esc(dim) + (ruleCount > 0 ? ' <span style="background:' + (isActive ? 'rgba(255,255,255,0.3)' : '#E5E9EC') + ';padding:0 5px;border-radius:8px;">' + ruleCount + '</span>' : '') +
              '</button>';
            }).join('')}
          </div>

          <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;flex-wrap:wrap;padding:8px 10px;background:#F8FAFC;border-radius:8px;border:1px solid #D9E0E6;">
            <span style="font-weight:700;font-size:12px;color:#1D2D3E;">Rules for <span class="col-pill" style="font-size:11px;">${this._esc(activeDim)}</span></span>
            <label style="font-size:11px;font-weight:700;color:#556B82;">Fallback:</label>
            <select class="input-std conv-fallback-sel" data-dim="${this._esc(activeDim)}" style="font-size:11px;">
              <option value="PASSTHROUGH" ${fallback === 'PASSTHROUGH' ? 'selected' : ''}>Keep Original (PASSTHROUGH)</option>
              <option value="ALERT"       ${fallback === 'ALERT'       ? 'selected' : ''}>🔴 Blocking Alert</option>
              <option value="DEFAULT"     ${fallback === 'DEFAULT'     ? 'selected' : ''}>Use Default Value</option>
              <option value="REJECT"      ${fallback === 'REJECT'      ? 'selected' : ''}>❌ Reject Row</option>
            </select>
            ${fallback === 'DEFAULT' ? '<input type="text" class="input-std conv-default-inp" data-dim="' + this._esc(activeDim) + '" style="width:110px;" placeholder="Default value" value="' + this._esc(defVal) + '" />' : ''}
          </div>

          ${activeRules.length > 0 ? `
            <div style="border:1px solid #D9E0E6;border-radius:8px;overflow:hidden;margin-bottom:10px;">
              <table>
                <thead>
                  <tr>
                    <th style="width:130px;">Mode</th>
                    <th>Source Pattern</th>
                    <th>Target Value</th>
                    <th style="width:76px;">Slice From</th>
                    <th style="width:76px;">Slice To</th>
                    <th style="width:48px;text-align:center;">Del</th>
                  </tr>
                </thead>
                <tbody>
                  ${activeRules.map((rule, rIdx) => {
                    const isSlice  = rule.mode === 'SLICE';
                    const noSrc    = isSlice || rule.mode === 'PASSTHROUGH' || rule.mode === 'DEFAULT';
                    const noTgt    = rule.mode === 'PASSTHROUGH';
                    return '<tr>' +
                      '<td><select class="input-std conv-rule-mode" data-dim="' + this._esc(activeDim) + '" data-ridx="' + rIdx + '" style="width:100%;font-size:11px;">' +
                        ['EXACT','SLICE','REGEX','PASSTHROUGH','DEFAULT'].map(m =>
                          '<option value="' + m + '"' + (rule.mode === m ? ' selected' : '') + '>' + m + '</option>'
                        ).join('') +
                      '</select></td>' +
                      '<td><input type="text" class="input-std conv-rule-src" data-dim="' + this._esc(activeDim) + '" data-ridx="' + rIdx + '" style="width:100%;box-sizing:border-box;font-family:monospace;font-size:11px;' + (noSrc ? 'opacity:0.4;' : '') + '" value="' + this._esc(rule.source || '') + '" placeholder="e.g. 0000123456 or ^0+" ' + (noSrc ? 'disabled' : '') + ' /></td>' +
                      '<td><input type="text" class="input-std conv-rule-tgt" data-dim="' + this._esc(activeDim) + '" data-ridx="' + rIdx + '" style="width:100%;box-sizing:border-box;font-family:monospace;font-size:11px;' + (noTgt ? 'opacity:0.4;' : '') + '" value="' + this._esc(rule.target || '') + '" placeholder="e.g. 123456" ' + (noTgt ? 'disabled' : '') + ' /></td>' +
                      '<td><input type="number" class="input-std conv-rule-start" data-dim="' + this._esc(activeDim) + '" data-ridx="' + rIdx + '" style="width:64px;font-size:11px;' + (!isSlice ? 'opacity:0.4;' : '') + '" value="' + (rule.sliceStart !== undefined ? rule.sliceStart : '') + '" placeholder="0" ' + (!isSlice ? 'disabled' : '') + ' /></td>' +
                      '<td><input type="number" class="input-std conv-rule-end"   data-dim="' + this._esc(activeDim) + '" data-ridx="' + rIdx + '" style="width:64px;font-size:11px;' + (!isSlice ? 'opacity:0.4;' : '') + '" value="' + (rule.sliceEnd   !== undefined ? rule.sliceEnd   : '') + '" placeholder="6" '  + (!isSlice ? 'disabled' : '') + ' /></td>' +
                      '<td style="text-align:center;"><button class="icon-btn icon-btn-del conv-del-rule-btn" data-dim="' + this._esc(activeDim) + '" data-ridx="' + rIdx + '" type="button">✕</button></td>' +
                    '</tr>';
                  }).join('')}
                </tbody>
              </table>
            </div>
          ` : '<div style="text-align:center;padding:18px;color:#788FA6;font-size:12px;border:1px dashed #D9E0E6;border-radius:8px;margin-bottom:10px;">No rules for <strong>' + this._esc(activeDim) + '</strong>. Add one below or import a file.</div>'}

          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;background:#F8FAFC;padding:10px 12px;border-radius:8px;border:1px solid #D9E0E6;">
            <span style="font-size:11px;font-weight:700;color:#556B82;white-space:nowrap;">+ Add Rule:</span>
            <select class="input-std" id="newConvMode" style="font-size:11px;width:120px;">
              <option value="EXACT">EXACT</option>
              <option value="SLICE">SLICE</option>
              <option value="REGEX">REGEX</option>
              <option value="PASSTHROUGH">PASSTHROUGH</option>
              <option value="DEFAULT">DEFAULT</option>
            </select>
            <input type="text" class="input-std" id="newConvSrc" placeholder="Source pattern" style="width:150px;font-family:monospace;font-size:11px;" />
            <input type="text" class="input-std" id="newConvTgt" placeholder="Target value"   style="width:130px;font-family:monospace;font-size:11px;" />
            <input type="number" class="input-std" id="newConvStart" placeholder="Start (0=first)" style="width:88px;font-size:11px;" title="SLICE start index (0 = first char). To get LAST 6 of 10 digits: Start=4, End empty." />
            <input type="number" class="input-std" id="newConvEnd"   placeholder="End (empty=last)" style="width:106px;font-size:11px;" title="SLICE end index — leave empty to take all chars from Start to end. Example last 6 of 10: Start=4, End empty." />
            <button class="btn" id="addConvRuleBtn" type="button" data-dim="${this._esc(activeDim)}">+ Add</button>
          </div>
        </div>
      </div>
    `;
  }

  // Updates only the badge span inline — avoids full re-render (which resets focus)
  _refreshBadge(shadow) {
    const badge = shadow.querySelector('.sac-target-badge');
    if (!badge) return;
    if (!this._targetVersion || !this._targetDate) {
      badge.innerHTML = '⚠️ Set Version and Period before synchronizing';
      badge.style.cssText = 'background:#FFF8E6;color:#B45309;border:1px solid #FCD34D;padding:5px 14px;border-radius:20px;font-size:11px;font-weight:700;';
      return;
    }
    const base = '✅ ' + this._esc(this._targetVersion) + ' · ' + this._esc(this._targetDate);
    if (this._sacModelId) {
      badge.innerHTML = base + ' → <strong style="color:#5BBFFF;">' + this._esc(this._sacModelId) + '</strong>';
      badge.style.cssText = 'background:#E6F9EC;color:#107E3E;border:1px solid #A3E6BF;padding:5px 14px;border-radius:20px;font-size:11px;font-weight:700;';
    } else {
      badge.innerHTML = base + ' <span style="color:#B45309;font-weight:600;">(no Model ID — event only)</span>';
      badge.style.cssText = 'background:#E6F9EC;color:#107E3E;border:1px solid #A3E6BF;padding:5px 14px;border-radius:20px;font-size:11px;font-weight:700;';
    }
  }

  _bindEvents() {
    const shadow = this._shadow;

    const toggleHelpBtn = shadow.getElementById('toggleHelpBtn');
    const closeHelpModalBtn = shadow.getElementById('closeHelpModalBtn');
    if (toggleHelpBtn) toggleHelpBtn.addEventListener('click', () => { this._showHelpModal = !this._showHelpModal; this._showChangelog = false; this._render(); });
    if (closeHelpModalBtn) closeHelpModalBtn.addEventListener('click', () => { this._showHelpModal = false; this._render(); });

    const toggleChangelogBtn = shadow.getElementById('toggleChangelogBtn');
    const closeChangelogBtn = shadow.getElementById('closeChangelogBtn');
    if (toggleChangelogBtn) toggleChangelogBtn.addEventListener('click', () => { this._showChangelog = !this._showChangelog; this._showHelpModal = false; this._render(); });
    if (closeChangelogBtn) closeChangelogBtn.addEventListener('click', () => { this._showChangelog = false; this._render(); });
    const tabChangelogBtn = shadow.getElementById('tabChangelogBtn');
    const tabRoadmapBtn   = shadow.getElementById('tabRoadmapBtn');
    if (tabChangelogBtn) tabChangelogBtn.addEventListener('click', () => { this._changelogTab = 'changelog'; this._render(); });
    if (tabRoadmapBtn)   tabRoadmapBtn.addEventListener('click',   () => { this._changelogTab = 'roadmap';   this._render(); });


    // ── SAC Artifact sync is always active

    shadow.querySelectorAll('.method-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const m = e.currentTarget.dataset.method;
        if (m && this._importMethod !== m) {
          this._importMethod = m;
          this._storageSet('sac_import_method', m);
          this._render();
        }
      });
    });

    // ── SAC Load Target: Version & Period ─────────────────────────────────────
    const targetVersionInp = shadow.getElementById('targetVersionInp');
    const targetDateInp    = shadow.getElementById('targetDateInp');
    if (targetVersionInp) {
      targetVersionInp.addEventListener('input', (e) => {
        this._targetVersion = e.target.value.trim();
        this._saveTargetConfig();
        this._refreshBadge(shadow);
      });
      targetVersionInp.addEventListener('change', () => this._render());
    }
    if (targetDateInp) {
      targetDateInp.addEventListener('input', (e) => {
        this._targetDate = e.target.value.trim();
        this._saveTargetConfig();
        this._refreshBadge(shadow);
      });
      targetDateInp.addEventListener('change', () => this._render());
    }

    const sacModelIdInp = shadow.getElementById('sacModelIdInp');
    if (sacModelIdInp) {
      sacModelIdInp.addEventListener('input', (e) => {
        const v = e.target.value.trim();
        this._sacModelId    = v;
        this._sacModelName  = '';
        this._sacModelState = v ? 'connecting' : '';
        this._storageSet('sac_dis_model_id', v || null);
        this._refreshBadge(shadow);
      });
      sacModelIdInp.addEventListener('change', () => this._fetchModelInfo());
    }

    const sacModelDescInp = shadow.getElementById('sacModelDescDisplay');
    if (sacModelDescInp) {
      sacModelDescInp.addEventListener('change', (e) => {
        const v = e.target.value.trim();
        this._sacModelDesc = v;
        this._storageSet('sac_dis_model_desc', v || null);
      });
    }

    const browseModelsBtn = shadow.getElementById('browseModelsBtn');
    if (browseModelsBtn) {
      browseModelsBtn.addEventListener('click', (e) => { e.stopPropagation(); this._fetchSacModels(); });
    }

    // Stop ALL clicks inside the picker from bubbling to document —
    // Shadow DOM retargets e.target to the host, so picker.contains(e.target)
    // is always false without this guard.
    const pickerDropdown = shadow.getElementById('modelPickerDropdown');
    if (pickerDropdown) {
      pickerDropdown.addEventListener('click', (e) => { e.stopPropagation(); });
      // Keyboard navigation inside picker
      pickerDropdown.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') { this._showModelPicker = false; this._render(); return; }
        const rows = Array.from(pickerDropdown.querySelectorAll('.sac-model-pick-row'));
        if (!rows.length) return;
        const focused = shadow.activeElement;
        const idx = rows.indexOf(focused);
        if (e.key === 'ArrowDown') { e.preventDefault(); (rows[idx + 1] || rows[0]).focus(); }
        if (e.key === 'ArrowUp')   { e.preventDefault(); (rows[idx - 1] || rows[rows.length - 1]).focus(); }
        if (e.key === 'Enter' && idx >= 0) { e.preventDefault(); rows[idx].click(); }
      });
    }

    if (!this._docClickBound) {
      this._docClickBound = true;
      this._docClickHandler = (e) => {
        const picker = this._shadow && this._shadow.getElementById('modelPickerDropdown');
        if (picker && this._showModelPicker) {
          this._showModelPicker = false;
          this._render();
        }
      };
      document.addEventListener('click', this._docClickHandler);
    }

    const sacDimPanelHeader = shadow.getElementById('sacDimPanelHeader');
    if (sacDimPanelHeader) {
      sacDimPanelHeader.addEventListener('click', () => {
        this._sacDimPanelOpen = !this._sacDimPanelOpen;
        this._render();
      });
    }

    const autoMapAllBtn = shadow.getElementById('autoMapAllBtn');
    if (autoMapAllBtn) {
      autoMapAllBtn.addEventListener('click', () => {
        this._autoMapColumns();
        const mappedCnt  = Object.keys(this._columnMapping || {}).length;
        const exclCnt    = (this._disExcludedCols || []).length;
        this._notify('⚡ Default mapping applied — ' + mappedCnt + ' mapped, ' + exclCnt + ' excluded', 'info');
      });
    }

    const applyMappingBtn = shadow.getElementById('applyMappingBtn');
    if (applyMappingBtn) {
      applyMappingBtn.addEventListener('click', () => {
        const inputs = [...shadow.querySelectorAll('[data-mapping-col]')];
        const newMapping = {};
        for (const inp of inputs) {
          const col = inp.dataset.mappingCol;
          const val = inp.value.trim();
          if (val) newMapping[col] = val;
        }
        this._columnMapping = newMapping;
        this._storageSet('sac_column_mapping', newMapping);
        const mappedCnt = Object.keys(newMapping).length;
        const totalCols = (this._requiredColumns || []).length;
        const exclCnt   = (this._disExcludedCols || []).length;
        const msg = totalCols === 0
          ? '💾 Mapping saved — load a file to see columns'
          : '✅ Mapping saved — ' + mappedCnt + '/' + (totalCols - exclCnt) + ' columns mapped' + (exclCnt > 0 ? ', ' + exclCnt + ' excluded' : '') + ' — you can proceed!';
        this._notify(msg, mappedCnt > 0 || exclCnt > 0 ? 'success' : 'info');
      });
    }

    shadow.querySelectorAll('[data-clear-col]').forEach(btn => {
      btn.addEventListener('click', () => {
        const col = btn.dataset.clearCol;
        const m = { ...(this._columnMapping || {}) };
        delete m[col];
        const ex = (this._disExcludedCols || []).filter(c => c !== col);
        this._columnMapping   = m;
        this._disExcludedCols = ex;
        this._storageSet('sac_column_mapping', m);
        this._storageSet('sac_dis_excluded_cols', ex);
        this._render();
      });
    });

    shadow.querySelectorAll('[data-toggle-excl-col]').forEach(btn => {
      btn.addEventListener('click', () => {
        const col = btn.dataset.toggleExclCol;
        const ex  = new Set(this._disExcludedCols || []);
        if (ex.has(col)) ex.delete(col); else ex.add(col);
        this._disExcludedCols = [...ex];
        this._storageSet('sac_dis_excluded_cols', [...ex]);
        this._render();
      });
    });

    const closeModelPickerBtn = shadow.getElementById('closeModelPickerBtn');
    if (closeModelPickerBtn) {
      closeModelPickerBtn.addEventListener('click', () => { this._showModelPicker = false; this._render(); });
    }

    const refreshModelsBtn = shadow.getElementById('refreshModelsBtn');
    if (refreshModelsBtn) {
      refreshModelsBtn.addEventListener('click', (e) => { e.stopPropagation(); this._fetchSacModels(); });
    }

    shadow.querySelectorAll('.sac-model-pick-row').forEach(row => {
      row.addEventListener('mouseenter', () => { row.style.background = '#EBF5FF'; });
      row.addEventListener('mouseleave', () => { row.style.background = row.dataset.modelName === this._sacModelId ? '#EBF5FF' : ''; });
      row.addEventListener('focus',      () => { row.style.background = '#EBF5FF'; });
      row.addEventListener('blur',       () => { row.style.background = row.dataset.modelName === this._sacModelId ? '#EBF5FF' : ''; });
      row.addEventListener('click', () => {
        const disGuid    = row.dataset.modelId;    // internal GUID
        const modelName  = row.dataset.modelName;  // technical name (preferred)
        const modelDesc  = row.dataset.modelDesc  || '';
        const importType = row.dataset.importType || 'privateFactData';
        this._sacModelId    = modelName || disGuid;  // store technical name
        this._sacDISModelId = disGuid;               // cache GUID to skip resolve step
        this._sacImportType = importType;
        this._sacModelDesc  = modelDesc;
        this._sacModelName  = '';
        this._sacModelState = 'connecting';
        this._showModelPicker = false;
        this._modelPickerFilter = '';
        this._storageSet('sac_dis_model_id',   modelName || disGuid);
        this._storageSet('sac_dis_guid',        disGuid);
        this._storageSet('sac_import_type',     importType);
        this._storageSet('sac_dis_model_desc',  modelDesc);
        this._fetchModelInfo();
        this._render();
      });
    });

    const modelPickerFilterInp = shadow.getElementById('modelPickerFilterInp');
    if (modelPickerFilterInp) {
      modelPickerFilterInp.addEventListener('input', (e) => {
        this._modelPickerFilter = e.target.value;
        this._render();
        // restore focus after re-render
        const inp = this._shadow.getElementById('modelPickerFilterInp');
        if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
      });
    }

    const fileInput = shadow.getElementById('fileInput');
    const dropZone = shadow.getElementById('dropZone');
    if (fileInput) {
      fileInput.addEventListener('change', (e) => {
        if (e.target.files && e.target.files.length) {
          this._handleFilesSelection(Array.from(e.target.files));
          e.target.value = '';
        }
      });
    }
    if (dropZone) {
      dropZone.addEventListener('dragover', (e) => { e.preventDefault(); dropZone.classList.add('drag-active'); });
      dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-active'));
      dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('drag-active');
        if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) {
          this._handleFilesSelection(Array.from(e.dataTransfer.files));
        }
      });
    }

    const cfgFormat = shadow.getElementById('cfgFormat');
    const cfgDelimiter = shadow.getElementById('cfgDelimiter');
    const cfgNumFormat = shadow.getElementById('cfgNumFormat');
    const cfgHeaderRow = shadow.getElementById('cfgHeaderRow');
    const reparseFilesBtn = shadow.getElementById('reparseFilesBtn');
    if (cfgFormat) cfgFormat.addEventListener('change', (e) => { this._parseConfig.format = e.target.value; });
    if (cfgDelimiter) cfgDelimiter.addEventListener('change', (e) => { this._parseConfig.delimiter = e.target.value; });
    if (cfgNumFormat) cfgNumFormat.addEventListener('change', (e) => { this._parseConfig.numberFormat = e.target.value; });
    if (cfgHeaderRow) cfgHeaderRow.addEventListener('change', (e) => { this._parseConfig.headerRow = Math.max(1, parseInt(e.target.value, 10) || 1); });
    if (reparseFilesBtn) reparseFilesBtn.addEventListener('click', () => this._reparseAllFilesWithNewConfig());

    shadow.querySelectorAll('.step-item').forEach(stepEl => {
      stepEl.addEventListener('click', (e) => {
        const targetStep = parseInt(e.currentTarget.dataset.step, 10);
        if (targetStep === 1 || this._filesQueue.length > 0 || this._rows.length > 0) {
          this._step = targetStep;
          this._render();
        } else {
          this._notify('Please upload at least one Excel or CSV file first.', 'info');
        }
      });
    });

    shadow.querySelectorAll('.sheet-toggle-chk').forEach(chk => {
      chk.addEventListener('change', (e) => {
        const fIdx = parseInt(e.currentTarget.dataset.fidx, 10);
        const sIdx = parseInt(e.currentTarget.dataset.sidx, 10);
        const fileItem = this._filesQueue[fIdx];
        if (fileItem && fileItem.sheets && fileItem.sheets[sIdx]) {
          const sh = fileItem.sheets[sIdx];
          sh.selected = e.currentTarget.checked;
          this._logAction(sh.selected ? 'SHEET_ENABLED' : 'SHEET_DISABLED', fileItem.file.name + ' [' + sh.name + ']', (sh.selected ? 'Included' : 'Excluded') + ' sheet (' + sh.rows.length + ' rows)', !sh.selected, sh.selected);
          this._syncRowsFromActiveSheets();
          this._render();
        }
      });
    });

    shadow.querySelectorAll('.select-all-sheets-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const fIdx = parseInt(e.currentTarget.dataset.fidx, 10);
        const mode = e.currentTarget.dataset.mode === 'all';
        const fileItem = this._filesQueue[fIdx];
        if (fileItem && fileItem.sheets) {
          fileItem.sheets.forEach(sh => { sh.selected = mode; });
          this._logAction('SHEET_BULK_TOGGLE', fileItem.file.name, (mode ? 'Selected all' : 'Deselected all') + ' sheets', '', mode ? 'ALL' : 'NONE');
          this._syncRowsFromActiveSheets();
          this._render();
        }
      });
    });

    const clearAllFilesBtn = shadow.getElementById('clearAllFilesBtn');
    if (clearAllFilesBtn) {
      clearAllFilesBtn.addEventListener('click', () => {
        this._logAction('QUEUE_CLEARED', 'All Files (' + this._filesQueue.length + ')', 'Removed all workbooks from queue', this._filesQueue.length + ' files', '0 files');
        this._filesQueue = [];
        this._rows = this._rows.filter(r => r._fileOwner === '__MANUAL__');
        if (this._rows.length === 0) this._step = 1;
        this._validateRows();
        this._notify('All files removed from queue.', 'info');
      });
    }

    const downloadTemplateBtn = shadow.getElementById('downloadTemplateBtn');
    if (downloadTemplateBtn) downloadTemplateBtn.addEventListener('click', () => this._downloadTemplate());

    const exportCleanBtn = shadow.getElementById('exportCleanBtn');
    if (exportCleanBtn) exportCleanBtn.addEventListener('click', () => this._exportCleanExcel());

    const nextStep3Btn = shadow.getElementById('nextStep3Btn');
    const prevBtn = shadow.getElementById('prevStepBtn');
    const finishBtn = shadow.getElementById('finishBtn');
    const exitBtn = shadow.getElementById('exitBtn');
    const downloadLogBtn = shadow.getElementById('downloadLogBtn');
    const addRowBtn = shadow.getElementById('addRowBtn');
    const autoFixAllBtn = shadow.getElementById('autoFixAllBtn');

    if (nextStep3Btn) nextStep3Btn.addEventListener('click', () => { this._step = 3; this._render(); });
    if (prevBtn) prevBtn.addEventListener('click', () => { if (this._step > 1) { this._step--; this._render(); } });
    if (exitBtn) {
      exitBtn.addEventListener('click', () => {
        this._step = 1; this._filesQueue = []; this._rows = []; this._currentSessionLogs = []; this._searchQuery = ''; this._render();
      });
    }
    if (downloadLogBtn) downloadLogBtn.addEventListener('click', () => this._exportErrorLog());
    if (autoFixAllBtn) autoFixAllBtn.addEventListener('click', () => this._applyAllAutoFixes());

    if (addRowBtn) {
      addRowBtn.addEventListener('click', () => {
        const newId = 'PLN_' + Math.floor(Math.random() * 9000 + 1000);
        const newRow = { _rowNum: 2, _sourceFile: 'Manual Entry', _fileOwner: '__MANUAL__', _isManual: true, _editedCols: {}, _checkedRules: {}, _errors: {}, _alerts: {} };
        this._requiredColumns.forEach(col => { newRow[col] = col === 'ID' ? newId : ''; });
        this._rows.unshift(newRow);
        this._rows.forEach((r, idx) => { r._rowNum = idx + 2; });
        this._logAction('ROW_ADDED', 'Row ID ' + newId, 'Manual planning row inserted directly in grid', '', newId);
        this._validateRows();
        this._notify('New planning row added.', 'success');
      });
    }

    shadow.querySelectorAll('.remove-row-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const origIdx = parseInt(e.currentTarget.dataset.origIdx, 10);
        if (!isNaN(origIdx) && this._rows[origIdx]) {
          const removed = this._rows[origIdx];
          this._logAction('ROW_DELETED', 'Row #' + removed._rowNum + ' (ID: ' + (removed.ID || 'N/A') + ')', 'Deleted row from ' + removed._sourceFile, String(removed.ID || 'Row'), 'DELETED');
          this._rows.splice(origIdx, 1);
          this._rows.forEach((r, idx) => { r._rowNum = idx + 2; });
          this._validateRows();
          this._render();
        }
      });
    });

    shadow.querySelectorAll('.dup-row-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const origIdx = parseInt(e.currentTarget.dataset.origIdx, 10);
        if (!isNaN(origIdx) && this._rows[origIdx]) {
          const source = this._rows[origIdx];
          const oldId = source.ID || 'N/A';
          const newId = oldId ? oldId + '_COPY' : 'PLN_COPY';
          const clone = { ...source, ID: newId, _fileOwner: '__MANUAL__', _isManual: true, _editedCols: { ...(source._editedCols || {}) }, _checkedRules: {}, _errors: {}, _alerts: {} };
          this._rows.splice(origIdx + 1, 0, clone);
          this._rows.forEach((r, idx) => { r._rowNum = idx + 2; });
          this._logAction('ROW_CLONED', 'Row #' + source._rowNum, 'Cloned planning row from ID ' + oldId, oldId, newId);
          this._validateRows();
          this._notify('Row duplicated. Verify the new ID.', 'info');
        }
      });
    });

    shadow.querySelectorAll('.cell-autofix-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this._applyCellAutoFix(parseInt(e.currentTarget.dataset.origIdx, 10), e.currentTarget.dataset.col, e.currentTarget.dataset.ruleId);
      });
    });

    shadow.querySelectorAll('.cell-check-ok-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this._acknowledgeCheckCell(parseInt(e.currentTarget.dataset.origIdx, 10), e.currentTarget.dataset.col, e.currentTarget.dataset.ruleId);
      });
    });

    const ackNonBlockingChk = shadow.getElementById('ackNonBlockingChk');
    if (ackNonBlockingChk) ackNonBlockingChk.addEventListener('change', (e) => { this._acknowledgeNonBlocking = e.currentTarget.checked; this._render(); });

    const openAddColBtn = shadow.getElementById('openAddColBtn');
    const confirmAddColBtn = shadow.getElementById('confirmAddColBtn');
    const cancelAddColBtn = shadow.getElementById('cancelAddColBtn');
    const newColInput = shadow.getElementById('newColInput');

    if (openAddColBtn) {
      openAddColBtn.addEventListener('click', () => {
        this._showAddColModal = true; this._render();
        const inp = this._shadow.getElementById('newColInput');
        if (inp) inp.focus();
      });
    }
    if (cancelAddColBtn) cancelAddColBtn.addEventListener('click', () => { this._showAddColModal = false; this._render(); });
    if (confirmAddColBtn && newColInput) {
      const saveCol = () => {
        const upperCol = newColInput.value.trim().toUpperCase().replace(/\s+/g, '_');
        if (!upperCol) return;
        if (this._requiredColumns.includes(upperCol)) { this._notify('Column ' + upperCol + ' already exists.', 'error'); return; }
        this._requiredColumns.push(upperCol);
        this._storageSet('sac_required_cols', this._requiredColumns);
        this._auditExportConfig.selectedCols.push(upperCol);
        this._auditExportConfig.numCols = this._auditExportConfig.selectedCols.length;
        this._rows.forEach(r => { if (r[upperCol] === undefined) r[upperCol] = ''; });
        this._logAction('SCHEMA_ADD_COL', 'Column [' + upperCol + ']', 'Added mandatory column to schema', '', upperCol);
        this._showAddColModal = false;
        this._validateRows();
        this._notify('Column ' + upperCol + ' added to model.', 'success');
      };
      confirmAddColBtn.addEventListener('click', saveCol);
      newColInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') saveCol(); });
    }

    shadow.querySelectorAll('.remove-col-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const colToRemove = e.currentTarget.dataset.col;
        this._requiredColumns = this._requiredColumns.filter(c => c !== colToRemove);
        const m = { ...(this._columnMapping || {}) }; delete m[colToRemove]; this._columnMapping = m;
        const ex = (this._disExcludedCols || []).filter(c => c !== colToRemove); this._disExcludedCols = ex;
        this._storageSet('sac_column_mapping', this._columnMapping);
        this._storageSet('sac_dis_excluded_cols', this._disExcludedCols);
        this._storageSet('sac_required_cols', this._requiredColumns);
        this._syncExportColumnsWithSchema(this._requiredColumns);
        if (!this._requiredColumns.includes(this._bulkCol)) this._bulkCol = this._requiredColumns[0] || 'ID';
        this._logAction('SCHEMA_DEL_COL', 'Column [' + colToRemove + ']', 'Removed column from active planning model', colToRemove, 'DELETED');
        this._validateRows();
        this._notify('Column ' + colToRemove + ' removed.', 'info');
      });
    });

    const toggleInlineRuleBtn = shadow.getElementById('toggleInlineRuleBtn');
    if (toggleInlineRuleBtn) toggleInlineRuleBtn.addEventListener('click', () => { this._showInlineRuleCreator = !this._showInlineRuleCreator; this._render(); });

    const goToRulesTabBtn = shadow.getElementById('goToRulesTabBtn');
    if (goToRulesTabBtn) goToRulesTabBtn.addEventListener('click', () => { this._activeTab = 'rulesTab'; this._render(); });

    const ruleColSel = shadow.getElementById('ruleColSel');
    const ruleSeveritySel = shadow.getElementById('ruleSeveritySel');
    const ruleSemaphoreSel = shadow.getElementById('ruleSemaphoreSel');
    const ruleTypeSel = shadow.getElementById('ruleTypeSel');
    const ruleParamInp = shadow.getElementById('ruleParamInp');
    const ruleMinInp = shadow.getElementById('ruleMinInp');
    const ruleMaxInp = shadow.getElementById('ruleMaxInp');
    const ruleAutoFixInp = shadow.getElementById('ruleAutoFixInp');
    const ruleScopeFilesInp = shadow.getElementById('ruleScopeFilesInp');
    const ruleStartDateInp = shadow.getElementById('ruleStartDateInp');
    const ruleEndDateInp = shadow.getElementById('ruleEndDateInp');
    const ruleDescInp = shadow.getElementById('ruleDescInp');
    const saveNewRuleBtn = shadow.getElementById('saveNewRuleBtn');
    const resetDefaultRulesBtn = shadow.getElementById('resetDefaultRulesBtn');

    if (ruleColSel) ruleColSel.addEventListener('change', (e) => { this._newRuleForm.col = e.target.value; });
    if (ruleSeveritySel) {
      ruleSeveritySel.addEventListener('change', (e) => {
        this._newRuleForm.severity = e.target.value;
        this._newRuleForm.semaphore = e.target.value === 'BLOCKING' ? 'RED' : (e.target.value === 'PREVENTIVE' ? 'AMBER' : (e.target.value === 'CHECK' ? 'PURPLE' : 'BLUE'));
        this._render();
      });
    }
    if (ruleSemaphoreSel) ruleSemaphoreSel.addEventListener('change', (e) => { this._newRuleForm.semaphore = e.target.value; });
    if (ruleTypeSel) ruleTypeSel.addEventListener('change', (e) => { this._newRuleForm.type = e.target.value; this._render(); });
    if (ruleParamInp) ruleParamInp.addEventListener('input', (e) => { this._newRuleForm.param = e.target.value; });
    if (ruleMinInp) ruleMinInp.addEventListener('input', (e) => { this._newRuleForm.min = e.target.value; });
    if (ruleMaxInp) ruleMaxInp.addEventListener('input', (e) => { this._newRuleForm.max = e.target.value; });
    if (ruleAutoFixInp) ruleAutoFixInp.addEventListener('input', (e) => { this._newRuleForm.autoFix = e.target.value; });
    if (ruleScopeFilesInp) ruleScopeFilesInp.addEventListener('input', (e) => { this._newRuleForm.scopeFiles = e.target.value; });
    if (ruleStartDateInp) ruleStartDateInp.addEventListener('change', (e) => { this._newRuleForm.startDate = e.target.value; });
    if (ruleEndDateInp) ruleEndDateInp.addEventListener('change', (e) => { this._newRuleForm.endDate = e.target.value; });
    if (ruleDescInp) ruleDescInp.addEventListener('input', (e) => { this._newRuleForm.desc = e.target.value; });

    shadow.querySelectorAll('.scope-quick-pill').forEach(pill => {
      pill.addEventListener('click', (e) => {
        const val = e.currentTarget.dataset.scopeVal;
        if (val === 'ALL') this._newRuleForm.scopeFiles = 'ALL';
        else {
          const cur = (this._newRuleForm.scopeFiles || 'ALL').trim();
          if (cur.toUpperCase() === 'ALL' || !cur) this._newRuleForm.scopeFiles = val;
          else {
            const parts = cur.split(',').map(s => s.trim()).filter(Boolean);
            if (!parts.includes(val)) parts.push(val);
            this._newRuleForm.scopeFiles = parts.join(', ');
          }
        }
        this._render();
      });
    });

    shadow.querySelectorAll('.assisted-snippet-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const preset = e.currentTarget.dataset.preset;
        if (preset === 'capex_check') {
          Object.assign(this._newRuleForm, { col: this._requiredColumns.includes('CAPITALIZED') ? 'CAPITALIZED' : this._requiredColumns[0], severity: 'CHECK', semaphore: 'PURPLE', type: 'ASSISTED_CODE', param: "Number(row.H1 || 0) <= 50000 || String(value).toUpperCase() === 'Y'", autoFix: "'Y'", desc: 'CAPEX Check: If H1 > 50,000, CAPITALIZED must be Y' });
        } else if (preset === 'budget_prev') {
          Object.assign(this._newRuleForm, { col: this._requiredColumns.includes('H1') ? 'H1' : this._requiredColumns[0], severity: 'PREVENTIVE', semaphore: 'AMBER', type: 'ASSISTED_CODE', param: 'num >= 0 && num <= 100000', autoFix: 'num < 0 ? Math.abs(num) : 100000', desc: 'Preventive Alert: H1 budget between 0 and 100,000' });
        } else if (preset === 'cc_company_block') {
          Object.assign(this._newRuleForm, { col: this._requiredColumns.includes('COSTCENTER') ? 'COSTCENTER' : this._requiredColumns[0], severity: 'BLOCKING', semaphore: 'RED', type: 'ASSISTED_CODE', param: "row.COMPANY !== '1000' || String(value).startsWith('CC_')", autoFix: "'CC_' + String(value).trim()", desc: 'Blocking: For Company 1000, Cost Center must start with CC_' });
        } else if (preset === 'upper_info') {
          Object.assign(this._newRuleForm, { col: this._requiredColumns.includes('DESCRIPTION') ? 'DESCRIPTION' : this._requiredColumns[0], severity: 'INFO', semaphore: 'BLUE', type: 'ASSISTED_CODE', param: 'String(value) === String(value).toUpperCase()', autoFix: 'String(value).toUpperCase().trim()', desc: 'Info: Recommended uppercase normalized description' });
        }
        this._render();
      });
    });

    if (saveNewRuleBtn) saveNewRuleBtn.addEventListener('click', () => this._createNewValidationRule());
    if (resetDefaultRulesBtn) {
      resetDefaultRulesBtn.addEventListener('click', () => {
        this._validationRules = this._getDefaultRules();
        this._saveRules();
        this._logAction('RULES_RESET', 'Validation Rules Engine', 'Restored default corporate validation rules', 'Custom', 'Default');
        this._validateRows();
        this._notify('Default corporate validation rules restored.', 'info');
      });
    }

    shadow.querySelectorAll('.toggle-rule-chk').forEach(chk => {
      chk.addEventListener('change', (e) => {
        const rule = this._validationRules.find(r => r.id === e.currentTarget.dataset.ruleId);
        if (rule) {
          rule.active = e.currentTarget.checked;
          this._saveRules();
          this._logAction('RULE_TOGGLED', rule.col + ' [' + rule.severity + ']', 'Validation rule ' + (rule.active ? 'enabled' : 'disabled'), !rule.active, rule.active);
          this._validateRows();
          this._render();
        }
      });
    });

    shadow.querySelectorAll('.delete-rule-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const rId = e.currentTarget.dataset.ruleId;
        const rule = this._validationRules.find(r => r.id === rId);
        this._validationRules = this._validationRules.filter(r => r.id !== rId);
        this._saveRules();
        if (rule) this._logAction('RULE_DELETED', rule.col + ' [' + rule.severity + ']', 'Deleted validation rule', rule.param || rule.type, 'DELETED');
        this._validateRows();
        this._notify('Validation rule removed.', 'info');
      });
    });

    shadow.querySelectorAll('.copy-rule-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const sourceRule = this._validationRules.find(r => r.id === e.currentTarget.dataset.ruleId);
        if (sourceRule) {
          const clonedRule = { ...sourceRule, id: (function() { try { return 'RULE-' + crypto.randomUUID().split('-')[0].toUpperCase(); } catch(e) { return 'RULE-' + Math.floor(100000 + Math.random() * 900000); } })(), desc: sourceRule.desc + ' (Copy)' };
          this._validationRules.push(clonedRule);
          this._editingScopeRuleId = clonedRule.id;
          this._saveRules();
          this._logAction('RULE_COPIED', clonedRule.col + ' [' + clonedRule.id + ']', 'Cloned rule from ' + sourceRule.id, sourceRule.id, clonedRule.id);
          this._validateRows();
          this._notify('Rule cloned (' + clonedRule.id + '). Edit its target workbook scope inline.', 'success');
        }
      });
    });

    shadow.querySelectorAll('.edit-scope-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const rId = e.currentTarget.dataset.ruleId;
        this._editingScopeRuleId = this._editingScopeRuleId === rId ? null : rId;
        this._render();
      });
    });

    shadow.querySelectorAll('.inline-scope-save-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const rId = e.currentTarget.dataset.ruleId;
        const inp = shadow.getElementById('scopeInp_' + rId);
        const rule = this._validationRules.find(r => r.id === rId);
        if (rule && inp) {
          const oldScope = rule.scopeFiles || 'ALL';
          const newScope = inp.value.trim() || 'ALL';
          rule.scopeFiles = newScope.toUpperCase() === 'ALL' ? 'ALL' : newScope;
          this._editingScopeRuleId = null;
          this._saveRules();
          this._logAction('RULE_SCOPE_UPDATED', rule.col + ' [' + rule.id + ']', 'Updated target workbook scope', oldScope, rule.scopeFiles);
          this._validateRows();
          this._notify('Rule scope updated to: ' + rule.scopeFiles, 'success');
        }
      });
    });

    const searchInput = shadow.getElementById('searchInput');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        const pos = e.target.selectionStart;
        this._searchQuery = e.target.value;
        if (this._searchRaf) cancelAnimationFrame(this._searchRaf);
        this._searchRaf = requestAnimationFrame(() => {
          this._render();
          const restored = this._shadow.getElementById('searchInput');
          if (restored) { restored.focus(); restored.setSelectionRange(pos, pos); }
        });
      });
    }

    const bulkColSelect = shadow.getElementById('bulkColSelect');
    const bulkValInput = shadow.getElementById('bulkValInput');
    const applyBulkEmptyBtn = shadow.getElementById('applyBulkEmptyBtn');
    const applyBulkAllBtn = shadow.getElementById('applyBulkAllBtn');
    if (bulkColSelect) bulkColSelect.addEventListener('change', (e) => { this._bulkCol = e.target.value; });
    if (bulkValInput) bulkValInput.addEventListener('input', (e) => { this._bulkVal = e.target.value; });
    if (applyBulkEmptyBtn) applyBulkEmptyBtn.addEventListener('click', () => this._applyBulkFill(true));
    if (applyBulkAllBtn) applyBulkAllBtn.addEventListener('click', () => this._applyBulkFill(false));

    shadow.querySelectorAll('.file-comment-input').forEach(input => {
      input.addEventListener('input', (e) => {
        const idx = parseInt(e.target.dataset.index, 10);
        if (this._filesQueue[idx]) this._filesQueue[idx].comment = e.target.value;
      });
      input.addEventListener('blur', (e) => {
        const idx = parseInt(e.target.dataset.index, 10);
        if (this._filesQueue[idx]) {
          const prevLogged = this._filesQueue[idx]._lastLoggedComment || '';
          const newComment = (this._filesQueue[idx].comment || '').trim();
          this._filesQueue[idx].comment = newComment;
          if (prevLogged !== newComment) {
            this._filesQueue[idx]._lastLoggedComment = newComment;
            this._logAction('FILE_COMMENT', this._filesQueue[idx].file.name, 'Updated business comment', prevLogged || '(Empty)', newComment || '(Empty)');
          }
        }
      });
    });

    shadow.querySelectorAll('.remove-file-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const idx = parseInt(e.currentTarget.dataset.index, 10);
        const removedFile = this._filesQueue[idx];
        if (removedFile) {
          this._logAction('FILE_REMOVED', removedFile.file.name, 'Removed workbook from queue', removedFile.file.name, 'REMOVED');
          this._filesQueue.splice(idx, 1);
          this._syncRowsFromActiveSheets();
        }
        if (this._filesQueue.length === 0 && this._rows.length === 0) this._step = 1;
        this._render();
      });
    });

    shadow.querySelectorAll('.nav-tab').forEach(tab => {
      tab.addEventListener('click', (e) => { this._activeTab = e.currentTarget.dataset.target; this._render(); });
    });

    shadow.querySelectorAll('.chip').forEach(chip => {
      chip.addEventListener('click', (e) => { this._issueFilter = e.currentTarget.dataset.filter; this._render(); });
    });

    shadow.querySelectorAll('.editable-cell').forEach(cell => {
      cell.addEventListener('blur', (e) => {
        const origIdx = parseInt(e.target.dataset.origIdx, 10);
        const colName = e.target.dataset.col;
        const newVal = e.target.innerText.trim();
        if (!isNaN(origIdx) && this._rows[origIdx]) {
          const row = this._rows[origIdx];
          const oldVal = String(row[colName] ?? '').trim();
          if (oldVal !== newVal) {
            row[colName] = newVal;
            this._recordCellModification(row, colName, oldVal, newVal);
            this._logAction('CELL_EDIT', 'Row #' + row._rowNum + ' [' + colName + ']', 'Inline modification in ' + row._sourceFile, oldVal || '(Blank)', newVal || '(Blank)');
            this._validateRows();
            this._render();
          }
        }
      });
      cell.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); e.target.blur(); } });
    });

    shadow.querySelectorAll('.audit-row-link').forEach(rowEl => {
      rowEl.addEventListener('click', (e) => {
        this._selectedAuditId = e.currentTarget.dataset.loadId;
        const rec = this._history.find(h => h.id === this._selectedAuditId);
        this._syncExportColumnsWithSchema((rec && rec.columns) || this._requiredColumns);
        this._auditDetailSubTab = 'dataTab';
        this._auditSearchQuery = '';
        this._render();
      });
    });

    const backToAuditListBtn = shadow.getElementById('backToAuditListBtn');
    if (backToAuditListBtn) backToAuditListBtn.addEventListener('click', () => { this._selectedAuditId = null; this._render(); });

    const refreshTableBtn = shadow.getElementById('refreshTableBtn');
    if (refreshTableBtn) refreshTableBtn.addEventListener('click', () => {
      this._notify('↺ Refreshing SAC table…', 'info');
      this.dispatchEvent(new CustomEvent('dataReady', { bubbles: true, composed: true }));
    });

    const publishVersionBtn = shadow.getElementById('publishVersionBtn');
    if (publishVersionBtn) publishVersionBtn.addEventListener('click', () => {
      this._notify('📢 Publish requested — connect onPublishRequested in the SAC story to your planning model.', 'info');
      this.dispatchEvent(new CustomEvent('publishRequested', {
        bubbles: true, composed: true,
        detail: { modelId: this._sacModelId, version: this._targetVersion, date: this._targetDate }
      }));
    });

    // ── Top bar quick-action buttons ────────────────────────────────────────
    const topRefreshBtn = shadow.getElementById('topRefreshBtn');
    if (topRefreshBtn) {
      topRefreshBtn.addEventListener('click', () => {
        this._notify('↺ Refreshing SAC table…', 'info');
        this.dispatchEvent(new CustomEvent('dataReady', { bubbles: true, composed: true }));
      });
    }

    const topSyncBtn = shadow.getElementById('topSyncBtn');
    if (topSyncBtn) {
      topSyncBtn.addEventListener('click', () => {
        if (this._isLoading) { this._notify('Sync already in progress…', 'info'); return; }
        if (!this._targetVersion || !this._targetDate) {
          this._notify('⚠️ Set Version and Period (🎯 SAC Load Target) before synchronizing.', 'error'); return;
        }
        const s = this._getAlertStats();
        if (this._rows.length === 0) { this._notify('No active data rows to load.', 'error'); return; }
        if (s.blockingRows > 0) { this._notify('Cannot synchronize: ' + s.blockingRows + ' row(s) have BLOCKING alerts.', 'error'); return; }
        if ((s.preventiveRows > 0 || s.checkRows > 0) && !this._acknowledgeNonBlocking) {
          this._notify('Please confirm review of preventive and check alerts before synchronizing.', 'error'); return;
        }
        this._activeTab = 'uploaderTab';
        this._step = 3;
        this._render();
        setTimeout(() => {
          const fb = this._shadow && this._shadow.getElementById('finishBtn');
          if (fb) fb.click();
        }, 60);
      });
    }

    const topPublishBtn = shadow.getElementById('topPublishBtn');
    if (topPublishBtn) {
      topPublishBtn.addEventListener('click', () => {
        this._notify('📢 Publish requested — connect onPublishRequested in the SAC story to your planning model.', 'info');
        this.dispatchEvent(new CustomEvent('publishRequested', {
          bubbles: true, composed: true,
          detail: { modelId: this._sacModelId, version: this._targetVersion, date: this._targetDate }
        }));
      });
    }

    const clearHistoryBtn = shadow.getElementById('clearHistoryBtn');
    if (clearHistoryBtn) {
      clearHistoryBtn.addEventListener('click', () => {
        this._history = []; this._selectedAuditId = null; this._storageSet('sac_audit_history_v9', null);
        this._notify('Audit history cleared.', 'info');
      });
    }

    shadow.querySelectorAll('.direct-audit-exp-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const fmt = e.currentTarget.dataset.fmt;
        const targetId = e.currentTarget.dataset.loadId || this._selectedAuditId;
        if (targetId) {
          const rec = this._history.find(h => h.id === targetId);
          if (rec) this._downloadConfiguredAuditReport([rec], rec.id + '_Audit_Export', fmt);
        } else {
          this._downloadConfiguredAuditReport(this._history, 'Global_Audit_Monitor', fmt);
        }
      });
    });

    const toggleAuditExportCfgBtn = shadow.getElementById('toggleAuditExportCfgBtn');
    if (toggleAuditExportCfgBtn) {
      toggleAuditExportCfgBtn.addEventListener('click', () => {
        this._auditExportConfig.open = !this._auditExportConfig.open;
        const rec = this._selectedAuditId ? this._history.find(h => h.id === this._selectedAuditId) : null;
        this._syncExportColumnsWithSchema((rec && rec.columns) || this._requiredColumns);
        this._render();
      });
    }

    const auditNumColsInp = shadow.getElementById('auditNumColsInp');
    if (auditNumColsInp) {
      auditNumColsInp.addEventListener('change', (e) => {
        const rec = this._selectedAuditId ? this._history.find(h => h.id === this._selectedAuditId) : null;
        const availCols = (rec && rec.columns) || this._requiredColumns;
        const count = Math.max(1, Math.min(availCols.length, parseInt(e.target.value, 10) || availCols.length));
        this._auditExportConfig.numCols = count;
        this._auditExportConfig.selectedCols = availCols.slice(0, count);
        this._render();
      });
    }

    shadow.querySelectorAll('.audit-exp-col-chk').forEach(chk => {
      chk.addEventListener('change', (e) => {
        const col = e.currentTarget.dataset.col;
        const rec = this._selectedAuditId ? this._history.find(h => h.id === this._selectedAuditId) : null;
        const availCols = (rec && rec.columns) || this._requiredColumns;
        if (e.currentTarget.checked) {
          if (!this._auditExportConfig.selectedCols.includes(col)) this._auditExportConfig.selectedCols.push(col);
        } else {
          if (this._auditExportConfig.selectedCols.length <= 1) {
            this._notify('At least 1 column must be selected for download.', 'error');
            e.currentTarget.checked = true;
            return;
          }
          this._auditExportConfig.selectedCols = this._auditExportConfig.selectedCols.filter(c => c !== col);
        }
        this._auditExportConfig.selectedCols = availCols.filter(c => this._auditExportConfig.selectedCols.includes(c));
        this._auditExportConfig.numCols = this._auditExportConfig.selectedCols.length;
        this._render();
      });
    });

    const auditIncCommentsChk = shadow.getElementById('auditIncCommentsChk');
    if (auditIncCommentsChk) auditIncCommentsChk.addEventListener('change', (e) => { this._auditExportConfig.includeComments = e.currentTarget.checked; });

    const auditIncDetailChk = shadow.getElementById('auditIncDetailChk');
    if (auditIncDetailChk) auditIncDetailChk.addEventListener('change', (e) => { this._auditExportConfig.includeAuditDetail = e.currentTarget.checked; });

    const auditExpFormatSel = shadow.getElementById('auditExpFormatSel');
    if (auditExpFormatSel) auditExpFormatSel.addEventListener('change', (e) => { this._auditExportConfig.format = e.target.value; });

    const runConfiguredAuditDownloadBtn = shadow.getElementById('runConfiguredAuditDownloadBtn');
    if (runConfiguredAuditDownloadBtn) {
      runConfiguredAuditDownloadBtn.addEventListener('click', () => {
        if (this._selectedAuditId) {
          const rec = this._history.find(h => h.id === this._selectedAuditId);
          if (rec) this._downloadConfiguredAuditReport([rec], rec.id + '_Custom_Audit_Report', this._auditExportConfig.format);
        } else {
          this._downloadConfiguredAuditReport(this._history, 'Global_Audit_Monitor_Report', this._auditExportConfig.format);
        }
      });
    }

    shadow.querySelectorAll('.audit-subtab').forEach(subBtn => {
      subBtn.addEventListener('click', (e) => { this._auditDetailSubTab = e.currentTarget.dataset.subtab; this._render(); });
    });

    const auditSearchInput = shadow.getElementById('auditSearchInput');
    if (auditSearchInput) {
      auditSearchInput.addEventListener('input', (e) => {
        const pos = e.target.selectionStart;
        this._auditSearchQuery = e.target.value;
        if (this._auditSearchRaf) cancelAnimationFrame(this._auditSearchRaf);
        this._auditSearchRaf = requestAnimationFrame(() => {
          this._render();
          const restored = this._shadow.getElementById('auditSearchInput');
          if (restored) { restored.focus(); restored.setSelectionRange(pos, pos); }
        });
      });
    }

    const exportAuditJsonBtn = shadow.getElementById('exportAuditJsonBtn');
    if (exportAuditJsonBtn) {
      exportAuditJsonBtn.addEventListener('click', () => {
        const rec = this._history.find(h => h.id === this._selectedAuditId);
        if (rec) this._exportAuditRecordJson(rec);
      });
    }

    if (finishBtn) {
      finishBtn.addEventListener('click', async () => {
        const shadowActive = this._shadow && this._shadow.activeElement;
        if (shadowActive) shadowActive.blur();
        else if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
        const stats = this._getAlertStats();
        if (!this._targetVersion || !this._targetDate) {
          this._notify('⚠️ Set the Version and Period (🎯 SAC Load Target) before synchronizing.', 'error');
          return;
        }
        if (stats.blockingRows > 0) { this._notify('Cannot synchronize: ' + stats.blockingRows + ' row(s) have BLOCKING alerts.', 'error'); return; }
        if ((stats.preventiveRows > 0 || stats.checkRows > 0) && !this._acknowledgeNonBlocking) {
          this._notify('Please confirm review of preventive and check alerts before synchronizing.', 'error'); return;
        }
        if (this._rows.length === 0) { this._notify('No active data rows to load.', 'error'); return; }

        const loadId = 'LOAD-' + Math.floor(10000 + Math.random() * 90000);
        const fileSummary = this._filesQueue.length > 0
          ? this._filesQueue.map(f => {
              const activeSheets = (f.sheets || []).filter(s => s.selected).map(s => s.name).join(', ');
              return f.file.name + ' [Sheets: ' + (activeSheets || 'None') + '] (' + (f.comment || 'No comment') + ')';
            }).join('; ')
          : 'Manual Planning Entry [Strategy: ' + this._loadStrategy + ']';

        const filesMetadata = this._filesQueue.map(f => ({
          name: f.file.name,
          strategy: this._loadStrategy,
          sizeKB: Math.max(1, Math.round(f.file.size / 1024)),
          sheets: (f.sheets || []).filter(s => s.selected).length,
          totalSheets: (f.sheets || []).length,
          selectedSheetNames: (f.sheets || []).filter(s => s.selected).map(s => s.name),
          rows: (f.sheets || []).filter(s => s.selected).reduce((acc, s) => acc + s.rows.length, 0),
          comment: f.comment || 'No business comment provided'
        }));

        const commentByFileMap = {};
        this._filesQueue.forEach(f => { commentByFileMap[f.file.name] = f.comment || 'No comment'; });

        const snapshotRows = this._rows.map(r => {
          const copy = {
            _rowNum: r._rowNum,
            _sourceFile: r._sourceFile,
            _fileOwner: r._fileOwner || '',
            _fileComment: commentByFileMap[r._fileOwner] || (r._isManual ? 'Manual Entry' : 'No comment'),
            _loadStrategy: this._loadStrategy,
            _isManual: !!r._isManual,
            _editedCols: { ...(r._editedCols || {}) }
          };
          this._requiredColumns.forEach(c => { copy[c] = r[c] ?? ''; });
          return copy;
        });

        const cleanPayloadArray = this._rows.map(r => {
          const clean = { _loadStrategy: this._loadStrategy, _targetVersion: this._targetVersion, _targetDate: this._targetDate };
          this._requiredColumns.forEach(c => { clean[c] = r[c] ?? ''; });
          return clean;
        });

        const manualEditsCount = this._currentSessionLogs.filter(
          l => ['CELL_EDIT', 'BULK_FILL', 'AUTO_FIX_CODE', 'BULK_AUTO_FIX', 'ROW_ADDED', 'ROW_CLONED', 'ROW_DELETED', 'CHECK_VERIFIED'].includes(l.type)
        ).length;

        const appliedRulesSnapshot = this._validationRules.filter(r => r.active).map(r => ({
          id: r.id, col: r.col, severity: r.severity, semaphore: r.semaphore, type: r.type,
          scopeFiles: r.scopeFiles || 'ALL',
          validity: (r.startDate || r.endDate) ? (r.startDate || 'Any') + ' to ' + (r.endDate || 'Any') : 'Permanent'
        }));

        const auditRecord = {
          id: loadId,
          user: this._currentUser,
          loadStrategy: this._loadStrategy,
          targetVersion: this._targetVersion || '',
          targetDate: this._targetDate || '',
          importMethod: this._importMethod || 'replace',
          semaphoreStatus: stats.preventiveRows > 0 ? 'AMBER' : (stats.checkRows > 0 ? 'PURPLE' : 'GREEN'),
          file: fileSummary,
          filesDetails: filesMetadata,
          appliedRules: appliedRulesSnapshot,
          columns: [...this._requiredColumns],
          rows: this._rows.length,
          editsCount: manualEditsCount,
          timestamp: new Date().toLocaleString(),
          status: this._sacModelId
            ? this._loadStrategy + ' (DIS Pendiente…)'
            : (stats.preventiveRows > 0 || stats.checkRows > 0 ? this._loadStrategy + ' (Approved Alerts)' : this._loadStrategy + ' Synchronized'),
          disStatus: this._sacModelId ? 'PENDING' : null,
          snapshotRows,
          changeLog: [...this._currentSessionLogs],
          payloadJson: JSON.stringify(cleanPayloadArray, null, 2)
        };

        this._history.unshift(auditRecord);
        this._saveHistory();

        this.dispatchEvent(new CustomEvent('propertiesChanged', {
          bubbles: true, composed: true,
          detail: { properties: { validatedDataJson: JSON.stringify(cleanPayloadArray) } }
        }));

        // ── SAC DIS write-back ─────────────────────────────────────────────
        if (this._sacModelId) {
          this._isLoading = true;
          this._loadingText = '📤 Starting import to ' + this._sacModelId + '…';
          this._render();
          let disResult;
          try {
            disResult = await this._callDISApi(this._rows);
            this._isLoading = false;
            if (disResult?.cancelled) {
              // User cancelled the confirm dialog — remove phantom audit record
              const cancelIdx = this._history.findIndex(h => h.id === loadId);
              if (cancelIdx !== -1) this._history.splice(cancelIdx, 1);
              this._saveHistory();
              this._render();
              return;
            }
          } catch (err) {
            this._isLoading = false;
            // Update audit record with real DIS error — do NOT show "Synchronized"
            const idx = this._history.findIndex(h => h.id === loadId);
            if (idx !== -1) {
              this._history[idx].status   = '❌ DIS ERROR';
              this._history[idx].disStatus = 'ERROR';
              this._history[idx].disError  = err.message;
              this._saveHistory();
            }
            this._notify('❌ SAC DIS Error: ' + err.message, 'error');
            return;
          }

          // Update audit with actual DIS result (rows written vs. rejected)
          const jobStatus  = (disResult?.jobStatus || disResult?.status || '').toUpperCase();
          const written    = disResult?.importedRecords ?? disResult?.writtenRecords ?? null;
          const failed     = (disResult?.failedRecords ?? disResult?.rejectedRecords ?? 0) + (disResult?._invalidCount ?? 0);
          const invRecs    = disResult?._invalidRecords || [];
          const idx = this._history.findIndex(h => h.id === loadId);
          if (idx !== -1) {
            if (failed > 0 || jobStatus === 'COMPLETED_WITH_FAILURES') {
              const writtenTxt = written != null ? written + ' written, ' : '';
              this._history[idx].status    = '⚠️ PARTIAL LOAD — ' + writtenTxt + failed + ' rejected';
              this._history[idx].disStatus = 'PARTIAL';
              if (invRecs.length > 0) {
                // Store first error reason for display in audit detail
                const firstErr = invRecs[0];
                const reason   = firstErr?.errorMessage || firstErr?.message || firstErr?.error || JSON.stringify(firstErr).slice(0, 120);
                this._history[idx].disError = failed + ' row(s) rejected by SAC DIS: ' + reason;
              }
            } else {
              const writtenTxt = written != null ? ' — ' + written + ' rows' : '';
              this._history[idx].status    = '🟢 LOAD COMPLETE' + writtenTxt;
              this._history[idx].disStatus = 'OK';
            }
            this._history[idx].disWrittenRows = written;
            this._history[idx].disFailedRows  = failed > 0 ? failed : null;
            this._saveHistory();
          }
        }

        // Fire dataReady AFTER DIS completes so SAC table refresh sees the new data
        this.dispatchEvent(new CustomEvent('dataReady', { bubbles: true, composed: true }));

        this._step = 1; this._filesQueue = []; this._rows = []; this._currentSessionLogs = [];
        this._acknowledgeNonBlocking = false; this._activeTab = 'monitorTab'; this._selectedAuditId = loadId;
        this._syncExportColumnsWithSchema(auditRecord.columns);
        this._auditDetailSubTab = 'dataTab';

        // Final notification — only "success" if DIS actually wrote the data
        const finalRec = this._history.find(h => h.id === loadId);
        if (!this._sacModelId || finalRec?.disStatus === 'OK') {
          const infoRows = finalRec?.disWrittenRows != null ? ' — ' + finalRec.disWrittenRows + ' rows written' : '';
          this._notify('🟢 LOAD COMPLETE — ' + loadId + ' · ' + this._loadStrategy + infoRows + ' → SAP Analytics Cloud ✅', 'success');
        } else if (finalRec?.disStatus === 'PARTIAL') {
          const reason = finalRec.disError ? ' · ' + finalRec.disError.slice(0, 120) : '';
          this._notify('⚠️ PARTIAL LOAD — ' + loadId + ': ' + (finalRec.disWrittenRows || '0') + ' written, ' + (finalRec.disFailedRows || '?') + ' rejected. Check the audit log.' + reason, 'warning');
        }
      });
    }

    // ── Joule events ──────────────────────────────────────────────────────────
    const jouFab      = shadow.getElementById('jouFab');
    const jouSendBtn  = shadow.getElementById('jouSendBtn');
    const jouInput    = shadow.getElementById('jouInput');
    const jouClearBtn = shadow.getElementById('jouClearBtn');
    const jouCloseBtn = shadow.getElementById('jouCloseBtn');

    if (jouFab) {
      jouFab.addEventListener('click', () => {
        this._jouPanelOpen = !this._jouPanelOpen;
        this._render();
      });
    }
    if (jouCloseBtn) {
      jouCloseBtn.addEventListener('click', () => { this._jouPanelOpen = false; this._render(); });
    }
    if (jouSendBtn) {
      jouSendBtn.addEventListener('click', () => {
        const msg = jouInput ? jouInput.value.trim() : '';
        if (msg) { jouInput.value = ''; this._jouInputDraft = ''; this._jouSend(msg); }
      });
    }
    if (jouInput) {
      jouInput.addEventListener('keydown', e => {
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); if (jouSendBtn) jouSendBtn.click(); }
      });
      jouInput.addEventListener('input', e => { this._jouInputDraft = e.target.value; });
      // Restore draft cursor position after render
      if (this._jouInputDraft) { jouInput.value = this._jouInputDraft; jouInput.setSelectionRange(jouInput.value.length, jouInput.value.length); }
    }
    if (jouClearBtn) {
      jouClearBtn.addEventListener('click', () => { this._jouMessages = []; this._jouInputDraft = ''; this._jouLastActions = []; this._render(); });
    }
    shadow.querySelectorAll('.jou-chip').forEach(chip => {
      chip.addEventListener('click', () => this._jouSend(chip.dataset.prompt));
    });
  }

  _showConfirmModal({ modeLabel, ver, dat, sacRows, sacCols, isAccumMode, disNote, appendNoData }) {
    return new Promise(resolve => {
      const uploadedRows  = sacRows.filter(r => !r._wasPreserved);
      const preservedRows = sacRows.filter(r => r._wasPreserved);
      const accumRows     = sacRows.filter(r => r._wasAccumulated);
      const uploadedCount  = uploadedRows.length;
      const preservedCount = preservedRows.length;
      const totalCount     = sacRows.length;

      // Build accumulation table (Fiori light style)
      let tableHTML = '';
      if (isAccumMode && accumRows.length) {
        const measureCols = Object.keys(accumRows[0])
          .filter(k => k.startsWith('_prevVal_'))
          .map(k => k.replace('_prevVal_', ''));
        const keyCol = sacCols.find(c =>
          !c.startsWith('_') && !measureCols.includes(c) && c !== 'Version' && c !== 'Date'
        ) || sacCols[0] || 'Item';

        const thStyle = 'text-align:right;padding:6px 10px;color:#8B9BAC;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.5px;border-bottom:1px solid #E8ECF0;white-space:nowrap;';
        const thStyleLeft = 'text-align:left;padding:6px 10px;color:#8B9BAC;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.5px;border-bottom:1px solid #E8ECF0;';
        const thead = '<tr><th style="' + thStyleLeft + '">' + this._esc(keyCol) + '</th>'
          + measureCols.map(() =>
              '<th style="' + thStyle + '">Existing</th>'
            + '<th style="' + thStyle + '">+ Upload</th>'
            + '<th style="' + thStyle + '">= Total</th>'
          ).join('') + '</tr>';

        const tbody = accumRows.map((r, ri) => {
          const prevKeys = Object.keys(r).filter(k => k.startsWith('_prevVal_'));
          const rowBg = ri % 2 === 0 ? '#FFFFFF' : '#F7F9FB';
          const cells = prevKeys.map(pk => {
            const mCol  = pk.replace('_prevVal_', '');
            const prev  = Number(r[pk] || 0);
            const total = parseFloat(r[mCol]) || 0;
            const inc   = total - prev;
            return '<td style="text-align:right;padding:5px 10px;color:#1D2D3E;font-size:12px;border-bottom:1px solid #F0F3F5;">' + prev.toLocaleString() + '</td>'
              + '<td style="text-align:right;padding:5px 10px;color:#0070F2;font-size:12px;font-weight:600;border-bottom:1px solid #F0F3F5;">+' + inc.toLocaleString() + '</td>'
              + '<td style="text-align:right;padding:5px 10px;color:#1D2D3E;font-size:12px;font-weight:700;border-bottom:1px solid #F0F3F5;">' + total.toLocaleString() + '</td>';
          }).join('');
          return '<tr style="background:' + rowBg + ';"><td style="padding:5px 10px;color:#1D2D3E;font-size:12px;border-bottom:1px solid #F0F3F5;">' + this._esc(r[keyCol] || '—') + '</td>' + cells + '</tr>';
        }).join('');

        tableHTML = '<div style="border:1px solid #E8ECF0;border-radius:6px;overflow:hidden;">'
          + '<div style="padding:8px 12px;background:#F7F9FB;border-bottom:1px solid #E8ECF0;color:#1D2D3E;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.6px;">Accumulated Totals</div>'
          + '<div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;">'
          + '<thead style="background:#FAFAFA;">' + thead + '</thead>'
          + '<tbody>' + tbody + '</tbody>'
          + '</table></div></div>';
      }

      // Mode badge
      const isUpdate = modeLabel.toLowerCase().includes('update');
      const badgeBg   = isAccumMode ? '#107E3E' : (isUpdate ? '#E76500' : '#0070F2');
      const badgeText = '#fff';

      // Rows summary
      const rowsSummary = '<span style="color:#0070F2;font-weight:700;">' + uploadedCount + '</span><span style="color:#8B9BAC;"> from Excel</span>'
        + (preservedCount > 0 ? '&nbsp;&nbsp;<span style="color:#8B9BAC;">·</span>&nbsp;&nbsp;<span style="color:#107E3E;font-weight:700;">' + preservedCount + '</span><span style="color:#8B9BAC;"> preserved</span>' : '')
        + '&nbsp;&nbsp;<span style="color:#8B9BAC;">·</span>&nbsp;&nbsp;<span style="color:#1D2D3E;font-weight:700;">' + totalCount + '</span><span style="color:#8B9BAC;"> total rows to DIS</span>';

      // SAP logo — dark version for light header
      const sapLogo = '<svg width="36" height="22" viewBox="0 0 36 22" xmlns="http://www.w3.org/2000/svg"><rect width="36" height="22" rx="3" fill="#0057B8"/><text x="18" y="16" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="13" fill="#fff">SAP</text></svg>';

      const overlay = document.createElement('div');
      overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.4);display:flex;align-items:center;justify-content:center;z-index:9999;font-family:"72","SAP 72",Arial,sans-serif;';

      overlay.innerHTML = ''
        + '<div style="background:#FFFFFF;border:1px solid #D1D7DD;border-radius:6px;width:560px;max-width:93vw;max-height:88vh;overflow:hidden;box-shadow:0 4px 16px rgba(0,0,0,0.12);display:flex;flex-direction:column;">'

          // Header
          + '<div style="background:#FAFAFA;border-bottom:1px solid #E8ECF0;padding:14px 20px;display:flex;align-items:center;gap:12px;">'
            + sapLogo
            + '<div>'
              + '<div style="color:#1D2D3E;font-size:14px;font-weight:700;letter-spacing:.2px;">Excel Planning Uploader Pro</div>'
              + '<div style="color:#8B9BAC;font-size:11px;margin-top:2px;">Upload Confirmation</div>'
            + '</div>'
            + '<div style="margin-left:auto;background:' + badgeBg + ';color:' + badgeText + ';font-size:11px;font-weight:700;padding:3px 12px;border-radius:12px;letter-spacing:.4px;white-space:nowrap;">'
              + this._esc(modeLabel.toUpperCase())
            + '</div>'
          + '</div>'

          // Body
          + '<div style="padding:16px 20px;overflow-y:auto;flex:1;display:flex;flex-direction:column;gap:12px;">'

            // Append-without-existingDataInfo warning
            + (appendNoData ? '<div style="background:#FEF7EE;border:1px solid #F9B25B;border-left:4px solid #E76500;border-radius:6px;padding:10px 14px;display:flex;gap:10px;align-items:flex-start;">'
                + '<svg width="16" height="16" viewBox="0 0 16 16" style="flex-shrink:0;margin-top:1px;"><path d="M8 1L15.5 14.5H0.5L8 1Z" stroke="#E76500" stroke-width="1.5" fill="none"/><text x="8" y="13" text-anchor="middle" font-size="8" fill="#E76500" font-weight="bold">!</text></svg>'
                + '<div style="color:#1D2D3E;font-size:12px;line-height:1.65;"><b style="color:#E76500;">Sin datos existentes del modelo.</b> El widget no recibió <code style="background:#F5E6D3;padding:1px 4px;border-radius:3px;font-size:11px;">existingDataInfo</code> de la historia SAC — no puede comparar con filas ya cargadas para esta versión/periodo. DIS puede reemplazar o duplicar datos silenciosamente.<br>Verifica que <code style="background:#F5E6D3;padding:1px 4px;border-radius:3px;font-size:11px;">Table_1 → onResultChanged</code> llama a <code style="background:#F5E6D3;padding:1px 4px;border-radius:3px;font-size:11px;">setExistingDataInfo()</code>.</div>'
              + '</div>' : '')

            // Target card
            + '<div style="background:#F7F9FB;border:1px solid #E8ECF0;border-radius:6px;padding:14px 16px;">'
              + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:12px;">'
                + '<div>'
                  + '<div style="color:#8B9BAC;font-size:10px;text-transform:uppercase;letter-spacing:.7px;margin-bottom:4px;">Version</div>'
                  + '<div style="color:#1D2D3E;font-size:16px;font-weight:700;">' + this._esc(ver) + '</div>'
                + '</div>'
                + '<div>'
                  + '<div style="color:#8B9BAC;font-size:10px;text-transform:uppercase;letter-spacing:.7px;margin-bottom:4px;">Period</div>'
                  + '<div style="color:#1D2D3E;font-size:16px;font-weight:700;">' + this._esc(dat) + '</div>'
                + '</div>'
              + '</div>'
              + '<div style="border-top:1px solid #E8ECF0;padding-top:10px;font-size:12px;line-height:1.6;">' + rowsSummary + '</div>'
            + '</div>'

            // Accumulation table (only if accumulate mode)
            + tableHTML

            // Info note
            + '<div style="background:#EEF5FE;border:1px solid #A8C8F5;border-radius:6px;padding:10px 14px;display:flex;gap:10px;align-items:flex-start;">'
              + '<svg width="16" height="16" viewBox="0 0 16 16" style="flex-shrink:0;margin-top:1px;"><circle cx="8" cy="8" r="7" stroke="#0070F2" stroke-width="1.5" fill="none"/><text x="8" y="12.5" text-anchor="middle" font-size="9.5" fill="#0070F2" font-weight="bold">i</text></svg>'
              + '<div style="color:#1D2D3E;font-size:12px;line-height:1.65;">' + this._esc(disNote).replace(/\n\s*/g, '<br>') + '</div>'
            + '</div>'

          + '</div>'

          // Footer
          + '<div style="padding:12px 20px;border-top:1px solid #E8ECF0;display:flex;justify-content:flex-end;gap:8px;background:#FAFAFA;">'
            + '<button class="epm-modal-cancel" style="background:#FFFFFF;border:1px solid #E8ECF0;color:#1D2D3E;padding:7px 20px;border-radius:4px;font-size:13px;cursor:pointer;font-family:inherit;transition:background .12s,border-color .12s;">Cancel</button>'
            + '<button class="epm-modal-ok" style="background:#0070F2;border:none;color:#fff;padding:7px 24px;border-radius:4px;font-size:13px;font-weight:700;cursor:pointer;font-family:inherit;letter-spacing:.2px;transition:background .12s;">Upload to SAC &rarr;</button>'
          + '</div>'

        + '</div>';

      this._shadow.appendChild(overlay);

      const cancelBtn = overlay.querySelector('.epm-modal-cancel');
      const okBtn     = overlay.querySelector('.epm-modal-ok');

      cancelBtn.addEventListener('mouseenter', () => { cancelBtn.style.background = '#F7F9FB'; cancelBtn.style.borderColor = '#D1D7DD'; });
      cancelBtn.addEventListener('mouseleave', () => { cancelBtn.style.background = '#FFFFFF'; cancelBtn.style.borderColor = '#E8ECF0'; });
      okBtn.addEventListener('mouseenter', () => { okBtn.style.background = '#0057B8'; });
      okBtn.addEventListener('mouseleave', () => { okBtn.style.background = '#0070F2'; });

      cancelBtn.addEventListener('click', () => { overlay.remove(); resolve(false); });
      okBtn.addEventListener('click',     () => { overlay.remove(); resolve(true); });
      overlay.addEventListener('click',   e => { if (e.target === overlay) { overlay.remove(); resolve(false); } });
    });
  }

  // ── Joule AI methods ──────────────────────────────────────────────────────────

  _aiIsConfigured() {
    return !!(this._aiServiceKey && this._aiDeploymentId);
  }

  async _aiGetToken() {
    if (this._aiToken && Date.now() < this._aiTokenExpiry - 60000) return this._aiToken;
    var sk;
    try { sk = JSON.parse(this._aiServiceKey); } catch(e) { throw new Error('aiServiceKey no es JSON válido'); }
    var tokenUrl = (sk.url || '').replace(/\/$/, '') + '/oauth/token';
    var creds = btoa(unescape(encodeURIComponent((sk.clientid || '') + ':' + (sk.clientsecret || ''))));
    var resp = await globalThis.fetch(tokenUrl, {
      method: 'POST',
      headers: { 'Authorization': 'Basic ' + creds, 'Content-Type': 'application/x-www-form-urlencoded' },
      body: 'grant_type=client_credentials'
    });
    if (!resp.ok) {
      var errBody = await resp.text().catch(function() { return ''; });
      throw new Error('OAuth2 HTTP ' + resp.status + (errBody ? ': ' + errBody.slice(0, 200) : ''));
    }
    // B6 fix: wrap in try/catch — XSUAA sometimes returns HTML on error;
    // without this the JSON.parse throws and _jouLoading stays true forever.
    var data = await resp.json().catch(function() {
      throw new Error('OAuth2 response no es JSON válido — verifica la Service Key (url/clientid/clientsecret).');
    });
    if (!data.access_token) throw new Error('OAuth2: access_token ausente en la respuesta de XSUAA.');
    this._aiToken = data.access_token;
    this._aiTokenExpiry = Date.now() + (data.expires_in || 3600) * 1000;
    return this._aiToken;
  }

  _jouTools() {
    const reqCols  = (this._requiredColumns || []);
    const fileCols = this._rows && this._rows.length > 0 ? Object.keys(this._rows[0]).filter(k => !k.startsWith('_')) : [];
    const colEnum  = fileCols.length > 0 ? fileCols : (reqCols.length > 0 ? reqCols : ['ID']);
    const wrap = (name, description, input_schema) => ({ name, description, input_schema });
    return [
      wrap('navigate_to_tab',
        'Navega a una pestaña del widget. Úsala cuando el usuario quiera ir a una sección específica.',
        { type: 'object', properties: {
            tab: { type: 'string', enum: ['uploaderTab', 'rulesTab', 'transformTab', 'monitorTab'],
                   description: 'uploaderTab=Wizard de carga, rulesTab=Reglas de validación, transformTab=Transformaciones, monitorTab=Monitor de auditoría' }
          }, required: ['tab'] }),
      wrap('add_validation_rule',
        'Añade una nueva regla de validación al widget. Úsala cuando el usuario pida validar, comprobar o restringir los valores de una columna.',
        { type: 'object', properties: {
            severity:  { type: 'string', enum: ['BLOCKING', 'PREVENTIVE', 'CHECK', 'INFO'],
                         description: 'BLOCKING=impide la carga, PREVENTIVE=requiere confirmación, CHECK=aviso al usuario, INFO=sólo informativo' },
            column:    { type: 'string', description: 'Nombre de la columna (case-sensitive). Columnas disponibles: ' + colEnum.join(', ') },
            type:      { type: 'string', enum: ['IN_LIST', 'NUMERIC_RANGE', 'STARTS_WITH', 'REGEX', 'UNIQUE', 'ASSISTED_CODE'],
                         description: 'IN_LIST=lista de valores válidos, NUMERIC_RANGE=rango numérico, STARTS_WITH=prefijo, REGEX=expresión regular, UNIQUE=sin duplicados, ASSISTED_CODE=expresión JS que devuelve true si válido' },
            param:     { type: 'string', description: 'IN_LIST: "val1, val2, val3" | STARTS_WITH: "prefijo" | REGEX: patrón | ASSISTED_CODE: expresión JS' },
            min:       { type: 'string', description: 'NUMERIC_RANGE: valor mínimo' },
            max:       { type: 'string', description: 'NUMERIC_RANGE: valor máximo' },
            autoFix:   { type: 'string', description: 'Expresión JS para corregir el valor automáticamente. Tiene acceso a: value (valor actual), num (parseFloat), row (fila completa). Ejemplo: value.trim().toUpperCase()' },
            desc:      { type: 'string', description: 'Descripción corta de la regla. Si no se proporciona, se genera automáticamente.' }
          }, required: ['severity', 'column', 'type'] }),
      wrap('delete_validation_rule',
        'Elimina una regla de validación existente por su ID.',
        { type: 'object', properties: {
            ruleId: { type: 'string', description: 'ID de la regla (p.ej. RULE-1, RULE-A3F2)' }
          }, required: ['ruleId'] }),
      wrap('set_required_columns',
        'Establece las columnas obligatorias del modelo SAC. Reemplaza la lista completa.',
        { type: 'object', properties: {
            columns: { type: 'array', items: { type: 'string' }, description: 'Lista exacta de columnas obligatorias' }
          }, required: ['columns'] }),
      wrap('set_import_method',
        'Cambia el método de importación de datos al modelo SAC.',
        { type: 'object', properties: {
            method: { type: 'string', enum: ['replace', 'update', 'append'],
                      description: 'replace=reemplaza filas coincidentes, update=actualiza/merge, append=añade nuevas filas' }
          }, required: ['method'] }),
      wrap('set_target_version',
        'Establece la versión SAC objetivo de la carga (p.ej. Actual, Budget_2027).',
        { type: 'object', properties: {
            version: { type: 'string', description: 'Nombre de la versión SAC' }
          }, required: ['version'] }),
      wrap('set_target_date',
        'Establece el periodo/fecha objetivo de la carga (p.ej. 202701, 2027-01).',
        { type: 'object', properties: {
            date: { type: 'string', description: 'Periodo en formato YYYYMM o YYYY-MM' }
          }, required: ['date'] }),
      wrap('run_validation',
        'Ejecuta la validación sobre los datos cargados actualmente y devuelve el resumen de errores.',
        { type: 'object', properties: {} }),
      wrap('apply_autofixes',
        'Aplica todas las correcciones automáticas disponibles (autoFix) en las reglas activas.',
        { type: 'object', properties: {} }),
      wrap('add_conversion_rule',
        'Añade una regla de conversión de valores para una columna (tabla origen→destino). Útil para normalizar códigos de empresa, centros de coste, etc.',
        { type: 'object', properties: {
            column:  { type: 'string', description: 'Columna a la que se aplica la conversión' },
            source:  { type: 'string', description: 'Valor origen (valor que aparece en el Excel)' },
            target:  { type: 'string', description: 'Valor destino (valor que debe enviarse a SAC)' },
            mode:    { type: 'string', enum: ['EXACT', 'CONTAINS', 'STARTS_WITH', 'REGEX'], description: 'Modo de comparación del valor origen. Por defecto EXACT.' }
          }, required: ['column', 'source', 'target'] }),
    ];
  }

  async _jouExecuteTool(name, input) {
    try {
      switch (name) {

        case 'navigate_to_tab': {
          const validTabs = ['uploaderTab', 'rulesTab', 'transformTab', 'monitorTab'];
          if (!validTabs.includes(input.tab)) return { ok: false, summary: 'Pestaña desconocida: ' + input.tab };
          this._activeTab = input.tab;
          return { ok: true, summary: 'Navegado a ' + input.tab };
        }

        case 'add_validation_rule': {
          const severity  = (input.severity  || 'BLOCKING').toUpperCase();
          const semaphore = severity === 'BLOCKING' ? 'RED' : (severity === 'PREVENTIVE' ? 'AMBER' : (severity === 'CHECK' ? 'PURPLE' : 'BLUE'));
          const type      = (input.type || 'IN_LIST').toUpperCase();
          const col       = input.column || (this._requiredColumns[0] || 'ID');
          const param     = String(input.param || '').trim();
          const min       = String(input.min   || '').trim();
          const max       = String(input.max   || '').trim();
          const autoFix   = String(input.autoFix || '').trim();
          const desc      = String(input.desc || (col + ' [' + type + '] ' + (param || severity))).trim();
          let newId;
          try { newId = 'RULE-' + crypto.randomUUID().split('-')[0].toUpperCase(); } catch(e) { newId = 'RULE-' + Math.floor(100000 + Math.random() * 900000); }
          const rule = { id: newId, col, severity, semaphore, type, param, min, max, autoFix, scopeFiles: 'ALL', startDate: '', endDate: '', active: true, desc };
          this._validationRules.push(rule);
          this._saveRules();
          this._validateRows();
          this._logAction('RULE_CREATED', col + ' [' + severity + ' / ' + semaphore + ']', desc, '', param || type);
          return { ok: true, summary: 'Regla ' + newId + ' añadida: ' + col + ' · ' + type + ' · ' + severity };
        }

        case 'delete_validation_rule': {
          const before = this._validationRules.length;
          this._validationRules = this._validationRules.filter(r => r.id !== input.ruleId);
          if (this._validationRules.length === before) return { ok: false, summary: 'No encontrada regla con ID: ' + input.ruleId };
          this._saveRules();
          this._validateRows();
          return { ok: true, summary: 'Regla ' + input.ruleId + ' eliminada.' };
        }

        case 'set_required_columns': {
          if (!Array.isArray(input.columns) || input.columns.length === 0) return { ok: false, summary: 'Lista de columnas vacía.' };
          this._requiredColumns = input.columns.map(c => String(c).trim()).filter(Boolean);
          this._storageSet('sac_required_cols', this._requiredColumns);
          this._validateRows();
          return { ok: true, summary: 'Columnas obligatorias: ' + this._requiredColumns.join(', ') };
        }

        case 'set_import_method': {
          const m = (input.method || 'replace').toLowerCase();
          if (!['replace','update','append'].includes(m)) return { ok: false, summary: 'Método inválido: ' + input.method };
          this._importMethod = m;
          this._storageSet('sac_import_method', m);
          return { ok: true, summary: 'Método de importación: ' + m };
        }

        case 'set_target_version': {
          this._targetVersion = String(input.version || '').trim();
          this._saveTargetConfig();
          return { ok: true, summary: 'Versión objetivo: ' + this._targetVersion };
        }

        case 'set_target_date': {
          this._targetDate = String(input.date || '').trim();
          this._saveTargetConfig();
          return { ok: true, summary: 'Periodo objetivo: ' + this._targetDate };
        }

        case 'run_validation': {
          this._validateRows();
          const stats = this._getAlertStats();
          const b = stats.blockingRows || 0, p = stats.preventiveRows || 0, c = stats.checkRows || 0;
          return { ok: true, summary: 'Validación ejecutada: ' + b + ' bloqueantes, ' + p + ' preventivos, ' + c + ' checks.' };
        }

        case 'apply_autofixes': {
          const beforeFix = this._getAlertStats().fixableCells || 0;
          this._applyAllAutoFixes();
          const afterFix = this._getAlertStats().fixableCells || 0;
          const fixed = beforeFix - afterFix;
          return { ok: true, summary: fixed > 0 ? fixed + ' celda(s) corregida(s) automáticamente.' : 'No había celdas con auto-corrección pendiente.' };
        }

        case 'add_conversion_rule': {
          const col    = String(input.column || '').trim();
          const source = String(input.source || '').trim();
          const target = String(input.target || '').trim();
          const mode   = String(input.mode || 'EXACT').toUpperCase();
          if (!col || !source || !target) return { ok: false, summary: 'Faltan column, source o target.' };
          if (!this._convTables[col]) this._convTables[col] = [];
          this._convTables[col].push({ source, target, mode });
          this._saveConvTables();
          return { ok: true, summary: 'Conversión añadida en ' + col + ': ' + source + ' → ' + target + ' (' + mode + ')' };
        }

        default:
          return { ok: false, summary: 'Herramienta desconocida: ' + name };
      }
    } catch (e) {
      return { ok: false, summary: 'Error ejecutando ' + name + ': ' + e.message };
    }
  }

  async _jouSend(message) {
    if (!message || this._jouLoading) return;
    this._jouMessages.push({ role: 'user', content: message });
    this._jouLastActions = [];
    this._jouLoading = true;
    this._render();

    const MAX_HISTORY = 20;

    const buildApiMessages = () => {
      let history = this._jouMessages.length > MAX_HISTORY
        ? this._jouMessages.slice(-MAX_HISTORY)
        : this._jouMessages;
      // Anthropic: primera message debe ser role:'user' con content string
      while (history.length > 0) {
        const first = history[0];
        if (first.role === 'user' && typeof first.content === 'string') break;
        history = history.slice(1);
      }
      // If nothing left after strip (edge case), fall back to the current turn's user message
      if (history.length === 0) return [{ role: 'user', content: message }];
      return history;
    };

    var sk;
    try { sk = JSON.parse(this._aiServiceKey); } catch(e) {
      this._jouMessages.push({ role: 'assistant', content: '⚠️ aiServiceKey no es JSON válido. Verifica que pegaste la Service Key completa en SAC Builder.' });
      this._jouLoading = false; this._render(); return;
    }
    var AI_API_URL = ((sk.serviceurls && sk.serviceurls.AI_API_URL) || sk.AI_API_URL || '').replace(/\/$/, '');
    var AI_URL = AI_API_URL + '/v2/inference/deployments/' + this._aiDeploymentId + '/invoke';

    const doPost = async (msgs) => {
      const token = await this._aiGetToken();
      const resp = await fetch(AI_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + token,
          'AI-Resource-Group': 'default'
        },
        body: JSON.stringify({
          anthropic_version: 'bedrock-2023-05-31',
          system: this._jouBuildContext(),
          messages: msgs,
          tools: this._jouTools(),
          max_tokens: 4096  // M2: raised from 1500 — tool-use chains need headroom
        })
      });
      if (!resp.ok) {
        const errBody = await resp.text().catch(() => '');
        throw new Error('HTTP ' + resp.status + (errBody ? ': ' + errBody.slice(0, 300) : ''));
      }
      return resp.json();
    };

    try {
      // Build once — the second doPost extends this local array, never re-slices _jouMessages
      var apiMsgs = buildApiMessages();
      let data = await doPost(apiMsgs);
      const content = data.content || [];
      const toolUseBlocks = content.filter(b => b.type === 'tool_use');
      const textBlocks    = content.filter(b => b.type === 'text');

      if (toolUseBlocks.length > 0) {
        const assistantMsg = { role: 'assistant', content: content };
        this._jouMessages.push(assistantMsg);
        apiMsgs = apiMsgs.concat([assistantMsg]);

        var toolResults = [];
        for (var i = 0; i < toolUseBlocks.length; i++) {
          var tb = toolUseBlocks[i];
          var result = await this._jouExecuteTool(tb.name, tb.input || {});
          this._jouLastActions.push({ name: tb.name, input: tb.input, result });
          toolResults.push({ type: 'tool_result', tool_use_id: tb.id, content: JSON.stringify(result) });
        }
        const toolResultMsg = { role: 'user', content: toolResults };
        this._jouMessages.push(toolResultMsg);
        apiMsgs = apiMsgs.concat([toolResultMsg]);  // second call sees the tool results
        this._render();

        data = await doPost(apiMsgs);
        const finalContent = data.content || [];
        const finalText = finalContent.filter(b => b.type === 'text').map(b => b.text).join('');
        this._jouMessages.push({ role: 'assistant', content: finalText || '' });
      } else {
        this._jouMessages.push({ role: 'assistant', content: textBlocks.map(b => b.text).join('') || '' });
      }
    } catch (e) {
      this._jouMessages.push({ role: 'assistant', content: '⚠️ Error al contactar con Joule: ' + e.message });
      // B6 fix: guarantee loading flag is cleared even on early-thrown errors
      this._jouLoading = false;
      this._render();
      return;
    }

    this._jouLoading = false;
    this._render();
    setTimeout(() => {
      const area = this._shadow && this._shadow.getElementById('jouMsgs');
      if (area) area.scrollTop = area.scrollHeight;
    }, 50);
  }


  _jouBuildContext() {
    const rows      = this._rows || [];
    const cols      = rows.length > 0 ? Object.keys(rows[0]).filter(k => !k.startsWith('_')) : [];
    const reqCols   = this._requiredColumns || [];
    const sample    = rows.slice(0, 5).map(r => {
      const o = {};
      cols.slice(0, 10).forEach(c => { o[c] = r[c]; });
      return o;
    });
    // M1 fix: do NOT call _validateRows() here — it modifies row state as a
    // side-effect inside a context-building method. Stats are always fresh
    // because _validateRows() is called after every data mutation.
    const valStats   = this._getAlertStats();
    const blocking   = valStats.blockingRows  || 0;
    const preventive = valStats.preventiveRows || 0;
    const checks     = valStats.checkRows     || 0;
    const files      = this._filesQueue ? this._filesQueue.length : 0;

    // Active rules summary (max 15)
    const activeRules = (this._validationRules || []).filter(r => r.active).slice(0, 15);
    const rulesSummary = activeRules.length > 0
      ? activeRules.map(r => '  ' + r.id + ': col=' + r.col + ' type=' + r.type + ' severity=' + r.severity + (r.param ? ' param="' + r.param + '"' : '') + (r.autoFix ? ' autoFix="' + r.autoFix + '"' : '')).join('\n')
      : '  (ninguna)';

    // B3 fix: use the same check as _renderTransformConvertTab() —
    // the transform map only stores {fixed, source}, not prefix/suffix/etc.
    const transformCols = Object.keys(this._transformMap || {}).filter(k => {
      const m = this._transformMap[k] || {};
      return (m.fixed && String(m.fixed).trim()) || (m.source && m.source !== k);
    });
    const convCols = Object.keys(this._convTables || {}).filter(k => !k.includes('__') && (this._convTables[k] || []).length > 0);

    // Tab label map
    const tabLabels = { uploaderTab: '🚀 Wizard de carga', rulesTab: '⚙️ Reglas de validación', transformTab: '🔄 Transformaciones', monitorTab: '🛡️ Monitor de auditoría' };
    const activeTabLabel = tabLabels[this._activeTab] || this._activeTab;

    return 'Eres Joule, el asistente de IA de SAP integrado en el widget Excel Planning Uploader Pro de SAP Analytics Cloud.\n'
      + 'Eres un asistente ACTIVO: puedes tanto responder preguntas como EJECUTAR ACCIONES directamente en el widget usando las herramientas disponibles.\n'
      + 'Cuando el usuario pida crear una regla, cambiar configuración, navegar, aplicar correcciones u otras acciones, usa la herramienta apropiada SIN pedir confirmación, salvo que falten datos obligatorios.\n'
      + 'Responde siempre en el idioma en que te hable el usuario. Sé conciso y práctico.\n\n'
      + '## Estado actual del widget\n'
      + '- Pestaña activa: ' + activeTabLabel + '\n'
      + '- Modelo SAC: ' + (this._sacModelId || '(no configurado)') + (this._sacModelDesc ? ' — ' + this._sacModelDesc : '') + '\n'
      + '- Ficheros cargados: ' + files + ' fichero(s), ' + rows.length + ' filas totales\n'
      + '- Columnas del fichero: ' + (cols.join(', ') || '(ninguna)') + '\n'
      + '- Columnas requeridas configuradas: ' + (reqCols.join(', ') || '(ninguna)') + '\n'
      + '- Columnas excluidas del DIS: ' + ((this._disExcludedCols || []).join(', ') || '(ninguna)') + '\n'
      + '- Modo de carga: ' + (this._importMethod || 'replace') + '\n'
      + '- Versión objetivo: ' + (this._targetVersion || '(sin definir)') + '\n'
      + '- Periodo objetivo: ' + (this._targetDate || '(sin definir)') + '\n'
      + '- Resumen de validación: ' + blocking + ' errores bloqueantes, ' + preventive + ' preventivos, ' + checks + ' checks\n'
      + '\n## Reglas de validación activas (' + activeRules.length + ')\n' + rulesSummary + '\n'
      + (transformCols.length > 0 ? '\n## Transformaciones configuradas\n  Columnas con transformación: ' + transformCols.join(', ') + '\n' : '')
      + (convCols.length > 0 ? '\n## Tablas de conversión configuradas\n  Columnas con conversión: ' + convCols.join(', ') + '\n' : '')
      + (sample.length > 0 ? '\n## Muestra de datos (primeras ' + sample.length + ' filas)\n' + JSON.stringify(sample, null, 2) + '\n' : '');
  }


  _jouRenderMarkdown(raw) {
    // Escape HTML first, then apply safe markdown transforms
    let t = this._esc(raw);
    t = t.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
    t = t.replace(/`([^`]+)`/g, '<code style="background:#F0F3F5;padding:1px 4px;border-radius:3px;font-size:11px;">$1</code>');
    t = t.replace(/\n- /g, '<br>• ');
    t = t.replace(/\n\n/g, '<br><br>');
    t = t.replace(/\n/g, '<br>');
    return t;
  }

  _renderJoulePanel() {
    const configured = this._aiIsConfigured();
    const msgs       = this._jouMessages;
    const loading    = this._jouLoading;
    const hasRows    = (this._rows || []).length > 0;

    // Stage-aware quick action chips (always shown when no messages yet)
    const chipsByTab = {
      uploaderTab:  [
        { icon: '📊', label: 'Analiza el fichero',  prompt: 'Analiza el fichero que he cargado: columnas, tipos de dato detectados, valores de muestra y número de filas.' },
        { icon: '🗂️', label: 'Configura columnas', prompt: 'Recomienda qué columnas deberían ser obligatorias para el modelo SAC basándote en las columnas del fichero cargado.' },
        { icon: '🔍', label: 'Detecta anomalías',   prompt: 'Revisa los datos de muestra y detecta valores atípicos, ceros sospechosos o formatos incorrectos.' }
      ],
      rulesTab: [
        { icon: '🚦', label: 'Nueva regla',          prompt: 'Basándote en las columnas disponibles, sugiere y crea una regla de validación útil para el modelo SAC.' },
        { icon: '🔧', label: 'Corrige errores',      prompt: 'Aplica todas las auto-correcciones disponibles y explica qué se ha corregido.' },
        { icon: '📋', label: 'Explica las reglas',   prompt: 'Explica en lenguaje sencillo las reglas de validación activas y qué comprueban.' }
      ],
      transformTab: [
        { icon: '🔄', label: 'Añade transformación', prompt: 'Sugiere qué transformaciones (mayúsculas, prefijo, etc.) serían útiles para las columnas del fichero y crea la primera.' },
        { icon: '🔃', label: 'Añade conversión',     prompt: 'Basándote en los valores de muestra, sugiere y crea una tabla de conversión para normalizar los valores de una columna.' },
        { icon: '📊', label: 'Ver estado',           prompt: 'Muestra un resumen de las transformaciones y conversiones configuradas actualmente.' }
      ],
      monitorTab: [
        { icon: '📈', label: 'Resume última carga',  prompt: 'Resume los datos de la última carga registrada en el historial de auditoría.' },
        { icon: '📋', label: 'Explica el historial', prompt: 'Explica qué información contiene el historial de auditoría y cómo interpretarlo.' }
      ]
    };
    const chips = chipsByTab[this._activeTab] || chipsByTab.uploaderTab;

    // Build message bubble HTML — Anthropic format: {role:'user'|'assistant', content: string | array}
    const msgHtml = msgs.map((m, idx) => {
      if (m.role === 'system') return '';
      const isUser = m.role === 'user';
      let rawText;
      if (Array.isArray(m.content)) {
        // User arrays = tool_result messages (internal) — skip entirely
        if (isUser) return '';
        // Assistant arrays may mix text + tool_use blocks; extract visible text
        rawText = m.content.filter(b => b.type === 'text').map(b => b.text).join('');
      } else {
        rawText = typeof m.content === 'string' ? m.content : '';
      }
      if (!rawText) return '';
      const content = isUser ? this._esc(rawText) : this._jouRenderMarkdown(rawText);

      // For the last assistant message, prepend action cards
      let actionCardsHtml = '';
      const isAssistant = m.role === 'assistant';
      if (isAssistant && idx === msgs.length - 1 && this._jouLastActions.length > 0) {
        actionCardsHtml = this._jouLastActions.map(a => {
          const icon = a.result.ok ? '✅' : '⚠️';
          const bg   = a.result.ok ? '#F0FFF4' : '#FFF8E1';
          const bd   = a.result.ok ? '#A8D5B5' : '#F5C842';
          return '<div style="display:flex;align-items:center;gap:8px;background:' + bg + ';border:1px solid ' + bd + ';border-radius:8px;padding:7px 11px;margin-bottom:6px;font-size:12px;line-height:1.4;">'
            + '<span style="font-size:16px;">' + icon + '</span>'
            + '<span style="color:#1D2D3E;">' + this._esc(a.result.summary) + '</span>'
            + '</div>';
        }).join('');
      }

      return '<div style="display:flex;justify-content:' + (isUser ? 'flex-end' : 'flex-start') + ';margin-bottom:10px;">'
        + '<div style="max-width:90%;padding:10px 14px;border-radius:' + (isUser ? '14px 14px 4px 14px' : '14px 14px 14px 4px') + ';background:' + (isUser ? '#0070F2' : '#F7F9FB') + ';color:' + (isUser ? '#FFF' : '#1D2D3E') + ';font-size:13px;line-height:1.6;border:1px solid ' + (isUser ? '#0070F2' : '#E8ECF0') + ';box-shadow:0 1px 3px rgba(0,0,0,0.06);">'
        + actionCardsHtml
        + content
        + '</div></div>';
    }).join('');

    const skeletonHtml = loading ? '<div style="display:flex;justify-content:flex-start;margin-bottom:10px;">'
      + '<div style="max-width:60%;padding:12px 16px;border-radius:14px 14px 14px 4px;background:#F7F9FB;border:1px solid #E8ECF0;">'
      + '<div style="height:10px;background:linear-gradient(90deg,#E8ECF0 25%,#D1D7DD 50%,#E8ECF0 75%);background-size:200% 100%;border-radius:5px;animation:jou-pulse 1.4s ease infinite;width:60%;margin-bottom:7px;"></div>'
      + '<div style="height:10px;background:linear-gradient(90deg,#E8ECF0 25%,#D1D7DD 50%,#E8ECF0 75%);background-size:200% 100%;border-radius:5px;animation:jou-pulse 1.4s ease infinite 0.2s;width:40%;"></div>'
      + '</div></div>' : '';

    const greetHtml = msgs.length === 0
      ? '<div style="display:flex;justify-content:flex-start;margin-bottom:10px;">'
        + '<div style="max-width:90%;padding:10px 14px;border-radius:14px 14px 14px 4px;background:#F7F9FB;color:#1D2D3E;font-size:13px;line-height:1.6;border:1px solid #E8ECF0;">'
        + (hasRows
          ? '¡Hola! He visto tu fichero cargado. Puedo <b>analizar tus datos</b>, <b>crear reglas</b>, <b>añadir transformaciones</b> y mucho más. ¿En qué te ayudo?'
          : '¡Hola! Soy Joule. Puedo <b>guiarte</b> por el widget, <b>crear reglas de validación</b>, <b>configurar transformaciones</b> y responder tus preguntas. ¿Qué necesitas?')
        + '</div></div>'
      : '';

    // M5: show a distinct warning when the key is present but not valid JSON
    const skInvalidBanner = this._jouServiceKeyInvalid
      ? '<div style="margin:16px;padding:14px 18px;background:#FFF8E1;border:1px solid #F5C842;border-radius:8px;color:#1D2D3E;font-size:12px;line-height:1.7;">'
          + '<b>⚠️ aiServiceKey no es JSON válido.</b><br>'
          + 'Pega el JSON completo de la Service Key (el contenido del campo <code>credentials</code> del binding BTP), no solo la URL ni el Client ID.<br>'
          + '<span style="color:#B45309;">El JSON debe empezar por <code>{"clientid":</code></span>'
        + '</div>'
      : '';

    const notConfigBanner = !configured
      ? '<div style="margin:16px;padding:16px 20px;background:#EEF5FE;border:1px solid #A8C8F5;border-radius:8px;text-align:center;color:#1D2D3E;font-size:12px;line-height:1.7;">'
        + '<div style="font-size:26px;margin-bottom:6px;">🔑</div>'
        + '<b>Joule no está configurado.</b><br>'
        + 'En el <b>SAC Builder</b> (panel derecho) añade:<br><br>'
        + '<code style="background:#D6E8FB;padding:3px 8px;border-radius:3px;font-size:11px;">aiServiceKey</code>'
        + ' — pega aquí el JSON completo de tu <b>SAP BTP Service Key</b><br><br>'
        + '<code style="background:#D6E8FB;padding:3px 8px;border-radius:3px;font-size:11px;">aiDeploymentId</code>'
        + ' — tu Deployment ID de SAP AI Core'
        + '</div>'
      : '';

    // Tab label for the stage indicator
    const tabLabels = { uploaderTab: '🚀 Wizard', rulesTab: '⚙️ Reglas', transformTab: '🔄 Transf.', monitorTab: '🛡️ Auditoría' };
    const stageLabel = tabLabels[this._activeTab] || this._activeTab;

    const svgRays = [0,45,90,135,180,225,270,315].map(a => {
      const r = 13, ri = 8.5, rad = a * Math.PI / 180;
      const x1 = 17 + ri * Math.cos(rad), y1 = 17 + ri * Math.sin(rad);
      const x2 = 17 + r  * Math.cos(rad), y2 = 17 + r  * Math.sin(rad);
      return '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="#fff" stroke-width="' + (a % 90 === 0 ? 2.5 : 1.5) + '" stroke-linecap="round"/>';
    }).join('');

    return '<style>@keyframes jou-pulse{0%,100%{background-position:200% 0}50%{background-position:-200% 0}}</style>'

      // Header
      + '<div style="padding:12px 16px 8px;border-bottom:1px solid #E8ECF0;display:flex;align-items:center;gap:10px;flex-shrink:0;background:#FAFAFA;">'
      +   '<svg width="30" height="30" viewBox="0 0 34 34" xmlns="http://www.w3.org/2000/svg"><circle cx="17" cy="17" r="17" fill="#0057B8"/>' + svgRays + '<circle cx="17" cy="17" r="4.5" fill="#fff"/></svg>'
      +   '<div style="flex:1;min-width:0;">'
      +     '<div style="font-weight:800;font-size:14px;color:#1D2D3E;letter-spacing:.2px;">Joule</div>'
      +     '<div style="font-size:10px;color:#8B9BAC;margin-top:1px;">Pestaña: ' + stageLabel + ' &nbsp;·&nbsp; <span style="color:#0057B8;">Powered by SAP BTP AI Core</span></div>'
      +   '</div>'
      +   '<button id="jouClearBtn" title="Nueva conversación" style="background:none;border:1px solid #D1D7DD;border-radius:14px;padding:3px 10px;font-size:11px;color:#556B82;cursor:pointer;font-family:inherit;flex-shrink:0;">↺ Nueva</button>'
      +   '<button id="jouCloseBtn" title="Cerrar Joule" style="background:none;border:none;font-size:18px;color:#8B9BAC;cursor:pointer;padding:2px 6px;line-height:1;font-family:inherit;">✕</button>'
      + '</div>'

      + skInvalidBanner
      + notConfigBanner

      + (configured
        // Messages area
        ? '<div id="jouMsgs" style="flex:1;overflow-y:auto;padding:12px 14px;min-height:0;">'
          + greetHtml + msgHtml + skeletonHtml
          + '</div>'

          // Contextual chips
          + (chips.length > 0
            ? '<div style="padding:6px 14px 8px;display:flex;flex-wrap:wrap;gap:6px;flex-shrink:0;border-top:1px solid #F0F3F5;">'
              + chips.map(c => '<button class="jou-chip" data-prompt="' + this._esc(c.prompt) + '" style="background:#F0F5FF;border:1px solid #A8C8F5;border-radius:14px;padding:5px 11px;font-size:11px;color:#0070F2;cursor:pointer;font-family:inherit;font-weight:600;">' + this._esc(c.icon + ' ' + c.label) + '</button>').join('')
              + '</div>'
            : '')

          // Input row
          + '<div style="padding:10px 14px;border-top:1px solid #E8ECF0;display:flex;gap:8px;align-items:flex-end;flex-shrink:0;background:#FAFAFA;">'
          +   '<textarea id="jouInput" rows="2" placeholder="Pregunta o pide una acción a Joule…" ' + (loading ? 'disabled' : '') + ' style="flex:1;resize:none;border:1px solid #D1D7DD;border-radius:8px;padding:8px 10px;font-size:12px;font-family:inherit;color:#1D2D3E;outline:none;line-height:1.5;background:' + (loading ? '#F7F9FB' : '#FFF') + ';">' + this._esc(this._jouInputDraft) + '</textarea>'
          +   '<button id="jouSendBtn" ' + (loading ? 'disabled' : '') + ' style="background:' + (loading ? '#D1D7DD' : '#0070F2') + ';color:#FFF;border:none;border-radius:8px;padding:9px 14px;font-size:12px;font-weight:700;cursor:' + (loading ? 'not-allowed' : 'pointer') + ';font-family:inherit;white-space:nowrap;">'
          +   (loading ? '…' : '→') + '</button>'
          + '</div>'
        : '');
  }

  _accumulateWithExisting(uploadedSacRows, existingRows, sacCols) {
    if (!uploadedSacRows.length || !existingRows.length) return uploadedSacRows;

    // Strip SAC hierarchical prefixes ([DIM].[H1].&[ID] → ID) before comparing
    const cleanId = (v) => {
      const s = String(v ?? '').trim();
      const m = s.match(/&\[([^\]]+)\]/);
      return (m ? m[1] : s).toUpperCase();
    };
    const rawClean = (v) => {
      const s = String(v ?? '').trim();
      const m = s.match(/&\[([^\]]+)\]/);
      return m ? m[1] : s;
    };

    let filteredExisting = existingRows;
    const tv = (this._targetVersion || '').trim().toUpperCase();
    const td = (this._targetDate    || '').trim().toUpperCase();
    if (tv && existingRows[0]?.Version !== undefined) {
      filteredExisting = filteredExisting.filter(r => cleanId(r.Version) === tv);
    }
    if (td && existingRows[0]?.Date !== undefined) {
      filteredExisting = filteredExisting.filter(r => cleanId(r.Date) === td);
    }
    if (!filteredExisting.length) return uploadedSacRows;

    const measureIds = new Set(
      (this._sacModelDimensions || [])
        .filter(d => d.isMeasure)
        .map(d => d.id.toUpperCase())
    );

    const activeMeasureCols = measureIds.size > 0
      ? sacCols.filter(c => measureIds.has(c.toUpperCase()))
      : sacCols.filter(c => {
          if (c === 'Version' || c === 'Date') return false;
          const s = uploadedSacRows.find(r => r[c] !== undefined && r[c] !== '');
          return s && !isNaN(parseFloat(s[c]));
        });

    if (!activeMeasureCols.length) return uploadedSacRows;

    const measureSet = new Set(activeMeasureCols.map(c => c.toUpperCase()));
    const keyCols = sacCols.filter(c =>
      !measureSet.has(c.toUpperCase()) && c !== 'Version' && c !== 'Date'
    );

    const toNum = v => parseFloat(String(v ?? 0).replace(/,/g, '')) || 0;

    // Pre-group uploaded rows by composite key to handle duplicate keys in Excel.
    // Measures are summed within each key group before crossing with existing SAC rows.
    const keyOf = row => keyCols.map(k => cleanId(row[k])).join('||');
    const groupedMap = new Map();
    for (const row of uploadedSacRows) {
      const k = keyOf(row);
      if (!groupedMap.has(k)) {
        groupedMap.set(k, { ...row });
      } else {
        const agg = groupedMap.get(k);
        for (const mCol of activeMeasureCols) {
          agg[mCol] = String(toNum(agg[mCol]) + toNum(row[mCol]));
        }
      }
    }
    const deduplicatedRows = Array.from(groupedMap.values());

    const matchedExistingIdx = new Set();

    // 1. Process deduplicated uploaded rows: accumulate (append) or replace (update)
    const mergedRows = deduplicatedRows.map(uploaded => {
      const exIdx = filteredExisting.findIndex(ex =>
        keyCols.every(k => cleanId(ex[k]) === cleanId(uploaded[k]))
      );
      if (exIdx === -1) return uploaded; // new row — insert as-is

      matchedExistingIdx.add(exIdx);
      const existing = filteredExisting[exIdx];
      const result = { ...uploaded };

      if (this._importMethod === 'append') {
        for (const mCol of activeMeasureCols) {
          const existVal  = toNum(existing[mCol]);
          const uploadVal = toNum(uploaded[mCol]);
          result[mCol] = String(existVal + uploadVal);
          result['_prevVal_' + mCol] = existVal;
        }
        result._wasAccumulated = true;
      }
      // update mode: uploaded values already win — no change needed, existing key was just matched
      return result;
    });

    // 2. Preserve all existing SAC rows that were NOT in the uploaded Excel
    //    Without this DIS would erase them (it replaces the whole Version+Date block)
    filteredExisting.forEach((ex, idx) => {
      if (matchedExistingIdx.has(idx)) return;
      const preserved = {};
      sacCols.forEach(col => {
        if (col === 'Version')   preserved[col] = this._targetVersion || '';
        else if (col === 'Date') preserved[col] = this._targetDate ? String(this._targetDate) : '';
        else                     preserved[col] = rawClean(ex[col]);
      });
      mergedRows.push({ ...preserved, _wasPreserved: true });
    });

    return mergedRows;
  }

  _createNewValidationRule() {
    const col = this._newRuleForm.col || this._requiredColumns[0] || 'ID';
    const severity = this._newRuleForm.severity || 'BLOCKING';
    const semaphore = this._newRuleForm.semaphore || 'RED';
    const type = this._newRuleForm.type || 'IN_LIST';
    const param = (this._newRuleForm.param || '').trim();
    const min = (this._newRuleForm.min || '').trim();
    const max = (this._newRuleForm.max || '').trim();
    const autoFix = (this._newRuleForm.autoFix || '').trim();
    const scopeFiles = (this._newRuleForm.scopeFiles || 'ALL').trim() || 'ALL';
    const startDate = (this._newRuleForm.startDate || '').trim();
    const endDate = (this._newRuleForm.endDate || '').trim();
    let desc = (this._newRuleForm.desc || '').trim();

    if ((type === 'IN_LIST' || type === 'STARTS_WITH' || type === 'REGEX' || type === 'ASSISTED_CODE') && !param) {
      this._notify('Please specify validation parameter or assisted code formula.', 'error'); return;
    }
    if (!desc) desc = col + ' rule [' + type + '] ' + param;

    const newRule = { id: (function() { try { return 'RULE-' + crypto.randomUUID().split('-')[0].toUpperCase(); } catch(e) { return 'RULE-' + Math.floor(100000 + Math.random() * 900000); } })(), col, severity, semaphore, type, param, min, max, autoFix, scopeFiles, startDate, endDate, active: true, desc };
    this._validationRules.push(newRule);
    this._saveRules();
    this._logAction('RULE_CREATED', col + ' [' + severity + ' / ' + semaphore + ']', desc + ' (Scope: ' + scopeFiles + ')', '', param || type);
    Object.assign(this._newRuleForm, { param: '', min: '', max: '', autoFix: '', desc: '' });
    this._showInlineRuleCreator = false;
    this._validateRows();
    this._notify('Rule created for column ' + col + ' (Scope: ' + scopeFiles + ').', 'success');
  }

  _applyBulkFill(onlyEmpty) {
    const col = this._requiredColumns.includes(this._bulkCol) ? this._bulkCol : (this._requiredColumns[0] || 'ID');
    this._bulkCol = col;
    const val = this._bulkVal.trim();
    if (!col || !val) { this._notify('Enter a value to apply in Bulk Fill.', 'error'); return; }
    let updated = 0;
    this._getFilteredRows().forEach(({ row }) => {
      const current = String(row[col] ?? '').trim();
      if (!onlyEmpty || current === '') {
        if (current !== val) {
          this._recordCellModification(row, col, current || '(Blank)', val);
          row[col] = val;
          updated++;
        }
      }
    });
    if (updated > 0) this._logAction('BULK_FILL', 'Column [' + col + '] (' + updated + ' rows)', onlyEmpty ? 'Bulk filled empty cells' : 'Bulk overwrote visible cells', onlyEmpty ? '(Empty)' : '(Multiple)', val);
    this._validateRows();
    this._notify('Bulk updated ' + updated + ' row(s) in column ' + col + '.', 'success');
  }

  async _handleFilesSelection(fileList) {
    if (typeof XLSX === 'undefined') { this._notify('Excel engine is still loading...', 'error'); return; }
    const newItemsToParse = [];
    const duplicateNames = [];
    for (const newFile of fileList) {
      if (this._filesQueue.some(item => item.file.name.toLowerCase() === newFile.name.toLowerCase())) {
        duplicateNames.push(newFile.name);
      } else {
        const ext = (newFile.name.split('.').pop() || '').toUpperCase();
        const queueItem = { file: newFile, ext, comment: '', _lastLoggedComment: '', sheets: [], sheetCount: 0, rowCount: 0, parsed: false };
        this._filesQueue.push(queueItem);
        newItemsToParse.push(queueItem);
        this._logAction('FILE_UPLOAD', newFile.name, 'Workbook loaded (' + Math.max(1, Math.round(newFile.size / 1024)) + ' KB, Format: ' + ext + ')', '', 'QUEUED');
      }
    }
    if (newItemsToParse.length > 0) await this._parseFilesInQueue(newItemsToParse);
    if (duplicateNames.length > 0) this._notify('Skipped duplicate file(s): ' + duplicateNames.join(', '), 'error');
  }

  async _reparseAllFilesWithNewConfig() {
    if (this._filesQueue.length === 0) return;
    this._logAction('PARSE_CONFIG_CHANGED', 'Format: ' + this._parseConfig.format, 'Re-parsing workbooks with Header Row #' + this._parseConfig.headerRow, '', 'REPARSED');
    await this._parseFilesInQueue(this._filesQueue);
    this._notify('All files re-parsed with new settings.', 'success');
  }

  _readFileAsArrayBuffer(file) {
    return new Promise((resolve, reject) => {
      const r = new FileReader(); r.onload = (e) => resolve(e.target.result); r.onerror = reject; r.readAsArrayBuffer(file);
    });
  }

  _readFileAsText(file) {
    return new Promise((resolve, reject) => {
      const r = new FileReader(); r.onload = (e) => resolve(e.target.result); r.onerror = reject; r.readAsText(file, 'utf-8');
    });
  }

  _parseDelimitedTextToAOA(text, delimiterSetting) {
    const TAB_CH = String.fromCharCode(9);
    const LF_CH = String.fromCharCode(10);
    const CR_CH = String.fromCharCode(13);
    let sep = delimiterSetting === 'TAB' ? TAB_CH : delimiterSetting;
    const normalized = String(text ?? '').split(CR_CH + LF_CH).join(LF_CH).split(CR_CH).join(LF_CH);
    const lines = normalized.split(LF_CH).filter(l => l.trim() !== '');
    if (lines.length === 0) return [];
    if (sep === 'AUTO') {
      const s = lines[0];
      const counts = {};
      counts[TAB_CH] = s.split(TAB_CH).length - 1;
      counts[';'] = s.split(';').length - 1;
      counts[','] = s.split(',').length - 1;
      counts['|'] = s.split('|').length - 1;
      sep = Object.keys(counts).reduce((a, b) => (counts[a] >= counts[b] ? a : b), ',');
      if (counts[sep] === 0) sep = ',';
    }
    return lines.map(line => {
      const res = []; let cur = ''; let inQ = false;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"') inQ = !inQ;
        else if (ch === sep && !inQ) { res.push(cur.trim()); cur = ''; }
        else cur += ch;
      }
      res.push(cur.trim());
      return res;
    });
  }

  async _parseFilesInQueue(itemsToParse) {
    this._isLoading = true; this._loadingText = 'Parsing sheets & data...'; this._render();
    let detectedHeaders = [...this._headers];
    const headerIdx = Math.max(0, (this._parseConfig.headerRow || 1) - 1);

    for (const item of itemsToParse) {
      try {
        const prevSelectionMap = {};
        (item.sheets || []).forEach(s => { prevSelectionMap[s.name] = s.selected; });
        item.sheets = [];
        let fileRowsCount = 0;
        const isTextFile = ['CSV', 'TXT', 'TSV'].includes(item.ext) || this._parseConfig.format === 'CSV_TXT';

        const buildSheetRows = (aoa, sheetName) => {
          if (aoa.length <= headerIdx) { item.sheets.push({ name: sheetName, selected: false, rows: [] }); return; }
          const sheetHeaders = (aoa[headerIdx] || []).map(h => String(h ?? '').trim().toUpperCase()).filter(Boolean);
          if (detectedHeaders.length === 0 && sheetHeaders.length > 0) detectedHeaders = sheetHeaders;
          const currentHeaders = sheetHeaders.length > 0 ? sheetHeaders : detectedHeaders;
          const rows = aoa.slice(headerIdx + 1).map(row => {
            const obj = { _rowNum: 0, _sourceFile: item.file.name + ' [' + sheetName + ']', _fileOwner: item.file.name, _sheetOwner: sheetName, _isManual: false, _editedCols: {}, _checkedRules: {}, _errors: {}, _alerts: {} };
            currentHeaders.forEach((h, i) => { obj[h] = this._normalizeCellValue(row[i]); });
            this._requiredColumns.forEach(reqCol => { if (obj[reqCol] === undefined) obj[reqCol] = ''; });
            return obj;
          }).filter(r => Object.keys(r).some(k => !k.startsWith('_') && String(r[k]).trim() !== ''));
          item.sheets.push({ name: sheetName, selected: prevSelectionMap[sheetName] !== undefined ? prevSelectionMap[sheetName] : true, rows });
          fileRowsCount += rows.length;
        };

        if (isTextFile) {
          const text = await this._readFileAsText(item.file);
          buildSheetRows(this._parseDelimitedTextToAOA(text, this._parseConfig.delimiter), 'Delimited_Data');
        } else {
          const buffer = await this._readFileAsArrayBuffer(item.file);
          const wb = XLSX.read(new Uint8Array(buffer), { type: 'array' });
          wb.SheetNames.forEach(sheetName => {
            buildSheetRows(XLSX.utils.sheet_to_json(wb.Sheets[sheetName], { header: 1 }), sheetName);
          });
        }
        item.sheetCount = item.sheets.length;
        item.rowCount = fileRowsCount;
        item.parsed = true;
      } catch (err) {
        this._notify('Error reading ' + item.file.name, 'error');
      }
    }
    this._headers = detectedHeaders.length > 0 ? detectedHeaders : this._requiredColumns;
    this._syncRowsFromActiveSheets();
    if (this._step === 1 && this._filesQueue.length > 0) this._step = 2;
    this._isLoading = false;
    this._render();
  }

  _pushAlert(row, col, alertObj) {
    if (!row._alerts[col]) row._alerts[col] = [];
    row._alerts[col].push(alertObj);
    row._errors[col] = '[' + alertObj.severity + '] ' + alertObj.msg;
  }

  _validateRows() {
    if (this._rows.length === 0) return;
    const activeRules = this._validationRules.filter(r => r.active);
    const todayIso = new Date().toISOString().slice(0, 10);
    const valueCountsPerCol = {};
    activeRules.filter(r => r.type === 'UNIQUE').forEach(r => {
      valueCountsPerCol[r.col] = {};
      this._rows.forEach(row => {
        const val = String(row[r.col] ?? '').trim();
        if (val) valueCountsPerCol[r.col][val] = (valueCountsPerCol[r.col][val] || 0) + 1;
      });
    });

    this._rows.forEach(row => {
      row._errors = {}; row._alerts = {};
      if (!row._checkedRules) row._checkedRules = {};

      this._requiredColumns.forEach(col => {
        if (row[col] === undefined || String(row[col]).trim() === '') {
          this._pushAlert(row, col, { ruleId: 'SYS-MANDATORY', severity: 'BLOCKING', semaphore: 'RED', msg: 'Mandatory field', autoFix: '' });
        }
      });

      activeRules.forEach(rule => {
        const col = rule.col;
        if (!this._requiredColumns.includes(col)) return;
        const scope = (rule.scopeFiles || 'ALL').trim();
        if (scope.toUpperCase() !== 'ALL') {
          const owner = String(row._fileOwner || '').trim().toLowerCase();
          const targets = scope.split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
          if (!targets.some(t => owner === t || owner.includes(t))) return;
        }
        if (rule.startDate && todayIso < rule.startDate) return;
        if (rule.endDate && todayIso > rule.endDate) return;

        const rawVal = String(row[col] ?? '').trim();
        if (!rawVal && rule.type !== 'ASSISTED_CODE') return;
        const severity = rule.severity || 'BLOCKING';
        const semaphore = rule.semaphore || (severity === 'BLOCKING' ? 'RED' : (severity === 'PREVENTIVE' ? 'AMBER' : (severity === 'CHECK' ? 'PURPLE' : 'BLUE')));
        if ((severity === 'CHECK' || severity === 'PREVENTIVE') && row._checkedRules[col + '__' + rule.id]) return;

        let failed = false;
        let failMsg = rule.desc || 'Validation failed';

        if (rule.type === 'UNIQUE' && rawVal && valueCountsPerCol[col] && valueCountsPerCol[col][rawVal] > 1) {
          failed = true; failMsg = 'Duplicate value not allowed';
        } else if (rule.type === 'IN_LIST') {
          const allowed = rule.param.split(',').map(s => s.trim()).filter(Boolean);
          if (allowed.length > 0 && !allowed.includes(rawVal)) { failed = true; failMsg = 'Allowed: ' + allowed.join(', '); }
        } else if (rule.type === 'NUMERIC_RANGE') {
          const num = Number(rawVal);
          if (isNaN(num)) { failed = true; failMsg = 'Must be numeric'; }
          else {
            if (rule.min !== '' && !isNaN(Number(rule.min)) && num < Number(rule.min)) { failed = true; failMsg = 'Min threshold: ' + rule.min; }
            if (rule.max !== '' && !isNaN(Number(rule.max)) && num > Number(rule.max)) { failed = true; failMsg = 'Max threshold: ' + rule.max; }
          }
        } else if (rule.type === 'STARTS_WITH' && !rawVal.toUpperCase().startsWith(rule.param.toUpperCase())) {
          failed = true; failMsg = 'Must start with ' + rule.param;
        } else if (rule.type === 'REGEX') {
          try { if (!(new RegExp(rule.param)).test(rawVal)) { failed = true; failMsg = 'Pattern mismatch (' + rule.param + ')'; } } catch (e) { failed = true; failMsg = 'Invalid regex: ' + e.message; }
        } else if (rule.type === 'ASSISTED_CODE') {
          try { if (!this._evalAssistedCode(rule.param, row, col, rule.id + '_p')) { failed = true; failMsg = rule.desc || ('Formula failed: ' + rule.param); } }
          catch (e) { failed = true; failMsg = 'Code syntax error: ' + e.message; }
        }
        if (failed) this._pushAlert(row, col, { ruleId: rule.id, severity, semaphore, msg: failMsg, autoFix: rule.autoFix || '' });
      });
    });
  }

  _getRowSeverities(row) {
    const set = new Set();
    Object.values(row._alerts || {}).forEach(arr => (arr || []).forEach(a => set.add(a.severity)));
    return set;
  }

  _getAlertStats() {
    let blockingRows = 0, preventiveRows = 0, checkRows = 0, infoRows = 0, fixableCells = 0;
    this._rows.forEach(r => {
      const sevs = this._getRowSeverities(r);
      if (sevs.has('BLOCKING')) blockingRows++;
      if (sevs.has('PREVENTIVE')) preventiveRows++;
      if (sevs.has('CHECK')) checkRows++;
      if (sevs.has('INFO')) infoRows++;
      Object.values(r._alerts || {}).forEach(arr => { if ((arr || []).some(a => a.autoFix)) fixableCells++; });
    });
    const cleanRows = this._rows.filter(r => this._getRowSeverities(r).size === 0).length;
    return { blockingRows, preventiveRows, checkRows, infoRows, cleanRows, fixableCells };
  }

  _downloadTemplate() {
    if (typeof XLSX === 'undefined') return;
    const sampleRow = this._requiredColumns.map(col => col === 'ID' ? 'PLN_1001' : (col === 'COMPANY' ? '1000' : (col === 'COSTCENTER' ? 'CC_IT_01' : (col === 'H1' ? '25000' : (col === 'CAPITALIZED' ? 'Y' : 'SAMPLE_DESC')))));
    const ws = XLSX.utils.aoa_to_sheet([this._requiredColumns, sampleRow]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Planning_Template');
    XLSX.writeFile(wb, 'SAC_Planning_Template.xlsx');
    this._notify('Official Excel template downloaded.', 'success');
  }

  _exportCleanExcel() {
    if (typeof XLSX === 'undefined') return;
    if (this._rows.length === 0) { this._notify('No data rows to export.', 'info'); return; }
    const header = ['SOURCE_FILE', ...this._requiredColumns];
    const data = this._rows.map(r => [r._sourceFile, ...this._requiredColumns.map(c => r[c] ?? '')]);
    const ws = XLSX.utils.aoa_to_sheet([header, ...data]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Consolidated_Data');
    XLSX.writeFile(wb, 'SAC_Consolidated_Planning.xlsx');
    this._notify('Consolidated data exported to Excel.', 'success');
  }

  _downloadConfiguredAuditReport(recordsList, filePrefix, forcedFormat = null) {
    const TAB_CH = String.fromCharCode(9);
    const LF_CH = String.fromCharCode(10);
    const cfg = this._auditExportConfig;
    const format = forcedFormat || cfg.format || 'XLSX';
    const chosenCols = cfg.selectedCols && cfg.selectedCols.length > 0 ? cfg.selectedCols : this._requiredColumns.slice(0, cfg.numCols || this._requiredColumns.length);

    let effectiveRecords = recordsList && recordsList.length > 0 ? recordsList : [];
    if (effectiveRecords.length === 0 && this._rows.length > 0) {
      effectiveRecords = [{
        id: 'LIVE-DRAFT',
        loadStrategy: this._loadStrategy,
        semaphoreStatus: 'DRAFT',
        timestamp: new Date().toLocaleString(),
        user: this._currentUser,
        file: 'Current Uncommitted Session',
        snapshotRows: this._rows,
        changeLog: this._currentSessionLogs,
        filesDetails: []
      }];
    }

    const baseHeaders = ['LOAD_ID', 'LOAD_STRATEGY', 'IMPORT_METHOD', 'SEMAPHORE_STATUS', 'TIMESTAMP', 'SAP_USER', 'ROW_NUM', 'SOURCE_WORKBOOK_SHEET'];
    if (cfg.includeComments) baseHeaders.push('BUSINESS_COMMENTS');
    if (cfg.includeAuditDetail) baseHeaders.push('AUDIT_TRACEABILITY_STATE', 'CELL_MODIFICATION_HISTORY');
    const finalHeaders = [...baseHeaders, ...chosenCols];

    const dataRows = [];
    const allChangeLogs = [];

    effectiveRecords.forEach(rec => {
      (rec.snapshotRows || []).forEach(r => {
        const editedCols = r._editedCols || {};
        const editSummary = Object.keys(editedCols).map(c => c + ': ' + editedCols[c].from + ' -> ' + editedCols[c].to).join(' | ');
        const stateLabel = r._isManual ? 'NEW / CLONED IN WIDGET' : (Object.keys(editedCols).length > 0 ? 'EDITED (' + Object.keys(editedCols).length + ' cols)' : 'ORIGINAL EXCEL');
        const rowArr = [rec.id, rec.loadStrategy || 'FULL', rec.importMethod || 'replace', rec.semaphoreStatus || 'GREEN', rec.timestamp, rec.user, r._rowNum, r._sourceFile];
        if (cfg.includeComments) rowArr.push(r._fileComment || rec.file || 'No comment');
        if (cfg.includeAuditDetail) rowArr.push(stateLabel, editSummary || 'No changes');
        chosenCols.forEach(col => rowArr.push(r[col] ?? ''));
        dataRows.push(rowArr);
      });
      if (cfg.includeAuditDetail && rec.changeLog) {
        rec.changeLog.forEach(l => allChangeLogs.push([rec.id, rec.loadStrategy || 'FULL', rec.importMethod || 'replace', rec.timestamp, rec.user, l.time, l.type, l.target, l.detail, l.oldVal, l.newVal]));
      }
    });

    if (format === 'CSV' || format === 'TXT' || typeof XLSX === 'undefined') {
      const isTxt = format === 'TXT';
      const sep = isTxt ? TAB_CH : ',';
      const ext = isTxt ? 'txt' : 'csv';
      const fmtCell = (v) => isTxt ? String(v ?? '').replace(/\s+/g, ' ') : '"' + String(v ?? '').replace(/"/g, '""') + '"';

      let content = finalHeaders.map(fmtCell).join(sep) + LF_CH;
      dataRows.forEach(r => { content += r.map(fmtCell).join(sep) + LF_CH; });

      if (cfg.includeAuditDetail && allChangeLogs.length > 0) {
        content += LF_CH + '--- AUDIT ACTIVITY LOG ---' + LF_CH;
        const logHeaders = ['LOAD_ID', 'LOAD_STRATEGY', 'IMPORT_METHOD', 'LOAD_DATE', 'SAP_USER', 'EVENT_TIME', 'ACTION_TYPE', 'TARGET', 'DESCRIPTION', 'PREVIOUS_VALUE', 'NEW_VALUE'];
        content += logHeaders.map(fmtCell).join(sep) + LF_CH;
        allChangeLogs.forEach(l => { content += l.map(fmtCell).join(sep) + LF_CH; });
      }

      const blob = new Blob([content], { type: 'text/plain;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filePrefix + '_' + chosenCols.length + 'Cols.' + ext;
      a.click();
      URL.revokeObjectURL(url);
      this._notify('Audit report exported as .' + ext.toUpperCase() + ' (' + chosenCols.length + ' columns).', 'success');
      return;
    }

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([finalHeaders, ...dataRows]), 'Audit_Snapshot_Data');

    if (cfg.includeComments) {
      const filesHeader = ['LOAD_ID', 'LOAD_STRATEGY', 'TIMESTAMP', 'WORKBOOK_NAME', 'SIZE_KB', 'SELECTED_SHEETS', 'COMMITTED_ROWS', 'BUSINESS_COMMENT'];
      const filesRows = [];
      effectiveRecords.forEach(rec => {
        (rec.filesDetails || []).forEach(f => filesRows.push([rec.id, rec.strategy || rec.loadStrategy || 'FULL', rec.timestamp, f.name, f.sizeKB || 1, (f.selectedSheetNames || []).join(', '), f.rows, f.comment || 'No comment']));
      });
      if (filesRows.length > 0) XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([filesHeader, ...filesRows]), 'Workbooks_&_Comments');
    }

    if (cfg.includeAuditDetail && allChangeLogs.length > 0) {
      const logHeader = ['LOAD_ID', 'LOAD_STRATEGY', 'IMPORT_METHOD', 'LOAD_DATE', 'SAP_USER', 'EVENT_TIME', 'ACTION_TYPE', 'TARGET', 'DESCRIPTION', 'PREVIOUS_VALUE', 'NEW_VALUE'];
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([logHeader, ...allChangeLogs]), 'Audit_Activity_Log');
    }

    XLSX.writeFile(wb, filePrefix + '_' + chosenCols.length + 'Cols.xlsx');
    this._notify('Audit Report exported as .XLSX (' + chosenCols.length + ' columns).', 'success');
  }

  _exportAuditRecordJson(rec) {
    if (!rec) return;
    const blob = new Blob([JSON.stringify(rec, null, 2)], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = rec.id + '_Audit_Certificate.json'; a.click();
    URL.revokeObjectURL(url);
    this._notify('Audit certificate ' + rec.id + ' downloaded.', 'success');
  }

  _exportErrorLog() {
    const LF_CH = String.fromCharCode(10);
    const csvCell = (v) => '"' + String(v ?? '').replace(/"/g, '""') + '"';
    let csv = 'SourceFile,Row,ID,Column,Alert Severity,Semaphore,Rule ID,Alert Description' + LF_CH;
    let count = 0;
    this._rows.forEach(r => {
      Object.keys(r._alerts || {}).forEach(col => {
        (r._alerts[col] || []).forEach(a => {
          count++;
          csv += [r._sourceFile, r._rowNum, r.ID || '', col, a.severity, a.semaphore, a.ruleId, a.msg].map(csvCell).join(',') + LF_CH;
        });
      });
    });
    if (count === 0) { this._notify('No validation alerts to export — grid looks clean!', 'info'); return; }
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'SAC_Validation_Alerts_Log.csv'; a.click();
    URL.revokeObjectURL(url);
    this._notify('Validation alerts exported: ' + count + ' row(s).', 'success');
  }

  _getFilteredRows() {
    const q = this._searchQuery.trim().toLowerCase();
    return this._rows.map((row, origIdx) => ({ row, origIdx })).filter(({ row }) => {
      const sevs = this._getRowSeverities(row);
      if (this._issueFilter === 'correct' && sevs.size > 0) return false;
      if (['BLOCKING', 'PREVENTIVE', 'CHECK', 'INFO'].includes(this._issueFilter) && !sevs.has(this._issueFilter)) return false;
      if (q) {
        return String(row._sourceFile ?? '').toLowerCase().includes(q) || this._requiredColumns.some(col => String(row[col] ?? '').toLowerCase().includes(q));
      }
      return true;
    });
  }

  _renderSemaphoreDot(sem) {
    const colors = { RED: '#BB0000', AMBER: '#E9730C', PURPLE: '#6D28D9', BLUE: '#0070F2', GREEN: '#107E3E' };
    const bg = colors[sem] || '#107E3E';
    return '<span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:' + bg + ';margin-right:4px;box-shadow:0 0 4px ' + bg + ';" title="Semaphore: ' + sem + '"></span>';
  }

  _renderSeverityBadge(sev, sem) {
    const dot = this._renderSemaphoreDot(sem);
    if (sev === 'BLOCKING') return '<span class="sev-badge sev-blocking">' + dot + ' Blocking</span>';
    if (sev === 'PREVENTIVE') return '<span class="sev-badge sev-preventive">' + dot + ' Preventive</span>';
    if (sev === 'CHECK') return '<span class="sev-badge sev-check">' + dot + ' Check</span>';
    return '<span class="sev-badge sev-info">' + dot + ' Info</span>';
  }

  _renderChangelogModal() {
    if (!this._showChangelog) return '';
    const rows = _EPM_CHANGELOG.map(entry => {
      const isLatest = entry.v === _EPM_VERSION;
      return `
        <div style="border:1px solid ${isLatest ? '#107E3E' : '#D9E0E6'};border-radius:8px;padding:12px 14px;background:${isLatest ? '#F5FAF5' : '#FAFBFC'};">
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">
            <span style="background:${isLatest ? '#107E3E' : '#556B82'};color:#FFF;border-radius:12px;padding:2px 10px;font-size:11px;font-weight:700;">v${entry.v}</span>
            <span style="font-size:12px;color:#8A9BB0;">${entry.date}</span>
            ${isLatest ? '<span style="background:#107E3E;color:#FFF;border-radius:8px;padding:1px 7px;font-size:10px;font-weight:600;">LATEST</span>' : ''}
          </div>
          <div style="font-size:13px;font-weight:600;color:#1D2D3E;margin-bottom:5px;">${this._esc(entry.title)}</div>
          <ul style="margin:0;padding-left:16px;">
            ${entry.items.map(i => `<li style="font-size:12px;color:#3D4F5F;line-height:1.5;">${this._esc(i)}</li>`).join('')}
          </ul>
        </div>`;
    }).join('');

    const roadmapItems = [
      { quarter: 'Q4 2026', status: 'done', color: '#107E3E', items: [
        { icon: '✅', title: 'refreshData() tras carga', desc: 'Implementado en la historia SAC: ExcelUploaderPro_1 → onDataReady llama a Table_1.getDataSource().refreshData() — sin perder filtros ni sesión.' },
        { icon: '✅', title: 'targetVersion / targetDate como propiedades SAC', desc: 'v3.11.9: get targetVersion() y get targetDate() expuestos como propiedades legibles. El script onPublishRequested puede leer ExcelUploaderPro_1.targetVersion y pasarlos a DataAction_1.' },
        { icon: '✅', title: 'Version + Date en filtro de acumulación', desc: 'v3.11.1: _accumulateWithExisting filtra existingRows por targetVersion y targetDate antes de acumular — evita mezclar datos de otros meses o versiones.' },
        { icon: '✅', title: 'Optimización localStorage audit', desc: 'v3.11.11: snapshots completos solo en las 5 últimas cargas; registros anteriores conservan solo metadatos. Resuelto QuotaExceededError en ficheros grandes.' },
        { icon: '✅', title: 'Barra de acciones rápidas en la cabecera', desc: 'v3.12.x: botones 🔄 Refresh, 🚀 Sync to SAC y 📢 Publish siempre visibles en la barra superior, sin necesidad de navegar a ninguna pestaña.' },
        { icon: '✅', title: 'Navegación por teclado en selector de modelos', desc: 'v3.12.1: corregido shadow.activeElement (antes document.activeElement devolvía el host), ↑↓ y Enter funcionan correctamente dentro del shadow DOM.' },
        { icon: '✅', title: 'Append seguro sin existingDataInfo', desc: 'v3.13.0: banner ámbar de advertencia en el modal de confirmación cuando se usa modo Append sin haber recibido existingDataInfo del modelo SAC.' },
        { icon: '✅', title: 'Persistencia de configuración por historia SAC', desc: 'v3.13.0: claves de localStorage con namespace story:{storyId}:{key} para que cada historia tenga su propia configuración. Migración automática de claves legacy.' },
        { icon: '✅', title: 'Joule AI Copilot — Claude Sonnet 5.5 via SAP BTP AI Core', desc: 'v3.14.0–v3.19.1: Joule deja de ser una pestaña y se convierte en un panel deslizante siempre accesible desde la cabecera. Configuración con 2 propiedades en SAC Builder: aiServiceKey (JSON completo de la Service Key BTP) + aiDeploymentId. OAuth2 client_credentials automático con caché de token. Formato Anthropic nativo (bedrock-2023-05-31) sobre Claude Sonnet 5.5. Ejecuta acciones reales: crear reglas de validación, navegar entre pestañas, aplicar autofixes, configurar transformaciones y responder preguntas sobre los datos.' },
      ]},
      { quarter: 'Q1 2027', status: 'next', color: '#0064D9', items: [
        { icon: '🔀', title: 'Disparar DataAction automáticamente tras carga', desc: 'Llamar a Table_1.getDataSource().triggerDataAction("DataAction_1") desde onDataReady para ejecutar distribuciones o cálculos derivados sin acción manual en la historia SAC.' },
        { icon: '🔎', title: 'Delta automático', desc: 'Detectar qué filas cambiaron respecto a la última carga y subir solo el delta, reduciendo el volumen enviado a DIS y el tiempo de carga.' },
      ]},
      { quarter: 'Q2 2027', status: 'planned', color: '#E76500', items: [
        { icon: '🗺️', title: 'Galería de plantillas de mapeo', desc: 'Perfiles predefinidos de mapeo de columnas para los modelos SAC más comunes (CAPEX, OPEX, Headcount). Cargar en un clic desde el wizard.' },
        { icon: '🤖', title: 'Mapeo de columnas asistido por IA', desc: 'Sugerir automáticamente el mapeo columna-dimensión usando el nombre y los valores de muestra del Excel contra las dimensiones del modelo SAC.' },
        { icon: '📊', title: 'Upload a múltiples modelos', desc: 'Subir a más de un modelo SAC en la misma sesión desde distintas pestañas del Excel, con confirmación individual por modelo.' },
        { icon: '🧪', title: 'Modo simulación (dry-run)', desc: 'Validar el payload contra el endpoint DIS sin confirmarlo — devuelve qué filas fallarían y por qué sin modificar el modelo SAC.' },
      ]},
      { quarter: 'Q3 2027', status: 'idea', color: '#8A9BB0', items: [
        { icon: '🔗', title: 'Integración con SAC Data Actions', desc: 'Configurar desde el Builder qué Data Action lanzar al finalizar la carga, sin necesitar script en la historia.' },
        { icon: '🔔', title: 'Notificaciones SAC Teams / email', desc: 'Enviar resumen de carga a un canal de Teams o email configurado, con enlace directo al Audit Monitor.' },
        { icon: '🌐', title: 'Soporte multi-tenant', desc: 'Cambiar entre tenants SAC distintos desde la configuración del widget sin editar la historia.' },
      ]},
    ];

    const roadmapHtml = roadmapItems.map(group => {
      const statusLabel = group.status === 'done' ? '✅ Completado' : group.status === 'next' ? '⚡ En progreso' : group.status === 'planned' ? '📋 Planificado' : '💡 Idea';
      return `
        <div style="margin-bottom:14px;">
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;">
            <span style="background:${group.color};color:#FFF;border-radius:12px;padding:2px 12px;font-size:11px;font-weight:700;">${group.quarter}</span>
            <span style="font-size:11px;color:#8A9BB0;">${statusLabel}</span>
          </div>
          <div style="display:flex;flex-direction:column;gap:7px;">
            ${group.items.map(item => `
              <div style="border:1px solid #D9E0E6;border-left:3px solid ${group.color};border-radius:6px;padding:9px 12px;background:#FAFBFC;">
                <div style="font-size:13px;font-weight:600;color:#1D2D3E;margin-bottom:3px;">${item.icon} ${this._esc(item.title)}</div>
                <div style="font-size:11px;color:#556B82;line-height:1.5;">${this._esc(item.desc)}</div>
              </div>`).join('')}
          </div>
        </div>`;
    }).join('');

    const isChangelog = (this._changelogTab || 'changelog') === 'changelog';
    const tabStyle = (active) => `padding:7px 18px;border-radius:16px;border:none;font-size:12px;font-weight:${active?'700':'500'};cursor:pointer;background:${active?'#1D2D3E':'transparent'};color:${active?'#FFF':'#556B82'};transition:all .15s;`;

    return `
      <div class="help-modal-overlay">
        <div class="help-modal-card">
          <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #D9E0E6;padding-bottom:12px;margin-bottom:14px;">
            <div style="display:flex;align-items:center;gap:10px;">
              <span style="background:#107E3E;color:#FFF;width:28px;height:28px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-weight:800;font-size:14px;">★</span>
              <div>
                <h3 style="margin:0;color:#1D2D3E;font-size:16px;">Excel Planning Uploader Pro</h3>
                <span style="font-size:11px;color:#556B82;">v${_EPM_VERSION} · Version history &amp; Roadmap</span>
              </div>
            </div>
            <button class="btn" id="closeChangelogBtn" type="button">✕ Close</button>
          </div>
          <div style="display:flex;gap:4px;background:#F0F2F5;border-radius:20px;padding:3px;margin-bottom:14px;width:fit-content;">
            <button id="tabChangelogBtn" type="button" style="${tabStyle(isChangelog)}">📋 What's New</button>
            <button id="tabRoadmapBtn"   type="button" style="${tabStyle(!isChangelog)}">🗺️ Roadmap</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:10px;max-height:400px;overflow:auto;">
            ${isChangelog ? rows : roadmapHtml}
          </div>
        </div>
      </div>`;
  }

  _renderHelpModal() {
    if (!this._showHelpModal) return '';
    return `
      <div class="help-modal-overlay">
        <div class="help-modal-card">
          <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #D9E0E6;padding-bottom:12px;margin-bottom:14px;">
            <div style="display:flex;align-items:center;gap:10px;">
              <span style="background:#0070F2;color:#FFF;width:28px;height:28px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-weight:800;">?</span>
              <div>
                <h3 style="margin:0;color:#1D2D3E;font-size:16px;">📘 Interactive Help Guide — Excel Planning Uploader Pro</h3>
                <span style="font-size:11px;color:#556B82;">Full/Delta Load · Sheet Selector · Scoped Rules · Semaphores · Audit Exports · Joule AI</span>
              </div>
            </div>
            <button class="btn" id="closeHelpModalBtn" type="button">✕ Close Help</button>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;max-height:420px;overflow:auto;">
            <div class="help-step-box">
              <div class="help-step-title">🔄 1. Full vs. Delta Load & File Formats</div>
              <p style="margin:4px 0 0;font-size:12px;line-height:1.45;">Select <strong>FULL LOAD</strong> (complete replacement) or <strong>DELTA LOAD</strong> (incremental adjustments). Drag & drop multiple Excel/CSV/TXT files and configure delimiters and European decimals.</p>
            </div>
            <div class="help-step-box">
              <div class="help-step-title">📑 2. Sheet Selector & Business Comments</div>
              <p style="margin:4px 0 0;font-size:12px;line-height:1.45;">In Step 2, check/uncheck which individual sheets (tabs) inside each workbook to consolidate, attach business audit comments, and add/remove model columns.</p>
            </div>
            <div class="help-step-box">
              <div class="help-step-title">🚦 3. Semaphores, File Scope & Temporal Rules</div>
              <p style="margin:4px 0 0;font-size:12px;line-height:1.45;">Assign color semaphores (🟢🟡🔴🟣), clone rules (<strong>📋 Clone</strong>), target specific workbooks (<strong>ALL</strong> or filenames), set validity dates, and run <strong>Assisted Code Auto-Fix</strong> (<strong>✨</strong>).</p>
            </div>
            <div class="help-step-box">
              <div class="help-step-title">🛡️ 4. Audit Monitor & XLSX / CSV / TXT Exports</div>
              <p style="margin:4px 0 0;font-size:12px;line-height:1.45;">In <strong>🛡️ Audit Monitor</strong>, export directly to <strong>.XLSX</strong>, <strong>.CSV</strong>, or <strong>.TXT</strong>, or open <strong>⚙️ Configure Export</strong> to pick exact column counts, comments, and cell modification logs.</p>
            </div>
            <div class="help-step-box" style="grid-column:1/-1;">
              <div class="help-step-title">🤖 5. Joule AI Copilot — SAP BTP AI Core</div>
              <p style="margin:4px 0 0;font-size:12px;line-height:1.45;">Click the <strong>Joule button</strong> in the widget header to open the AI panel. Configure two properties in <strong>SAC Builder → Builder panel</strong>: <code style="background:#F0F3F5;padding:1px 4px;border-radius:3px;">aiServiceKey</code> (paste the full BTP Service Key JSON) and <code style="background:#F0F3F5;padding:1px 4px;border-radius:3px;">aiDeploymentId</code> (your AI Core Deployment ID). Joule can <strong>create validation rules</strong>, <strong>navigate between tabs</strong>, <strong>apply auto-fixes</strong>, <strong>configure transformations</strong>, and answer questions about your data — all in natural language.</p>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  _renderAuditExportConfigurator(availableCols, isSingleRecord = false) {
    if (!this._auditExportConfig.open) return '';
    const cfg = this._auditExportConfig;
    return `
      <div style="background:#F0F6FF;border:1px solid #0070F2;border-radius:8px;padding:14px 16px;margin-bottom:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px;">
          <div style="font-weight:800;color:#005CB9;font-size:13px;">
            ⚙️ Custom Audit Export Configuration ${isSingleRecord ? '(Load ' + this._esc(this._selectedAuditId) + ')' : '(Global Audit Log)'}
          </div>
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <div>
              <label style="font-size:10px;font-weight:700;color:#556B82;margin-right:4px;">COLUMNS COUNT (1 - ${availableCols.length}):</label>
              <input type="number" id="auditNumColsInp" class="input-std" style="width:56px;font-weight:700;" min="1" max="${availableCols.length}" value="${cfg.numCols}" />
            </div>
            <div>
              <label style="font-size:10px;font-weight:700;color:#556B82;margin-right:4px;">EXPORT FORMAT:</label>
              <select id="auditExpFormatSel" class="input-std">
                <option value="XLSX" ${cfg.format === 'XLSX' ? 'selected' : ''}>📊 Excel Workbook (.xlsx)</option>
                <option value="CSV" ${cfg.format === 'CSV' ? 'selected' : ''}>📄 CSV Comma-Separated (.csv)</option>
                <option value="TXT" ${cfg.format === 'TXT' ? 'selected' : ''}>📝 Text Tab-Delimited (.txt)</option>
              </select>
            </div>
            <button class="btn btn-success" id="runConfiguredAuditDownloadBtn" type="button">
              📥 Download Custom Audit (${cfg.selectedCols.length} cols • .${cfg.format})
            </button>
          </div>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:16px;align-items:center;padding-top:8px;border-top:1px dashed #B3D4FF;margin-bottom:10px;">
          <label style="display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:700;color:#1D2D3E;cursor:pointer;">
            <input type="checkbox" id="auditIncCommentsChk" ${cfg.includeComments ? 'checked' : ''} />
            <span>💬 Include Business Comments & Workbook Metadata</span>
          </label>
          <label style="display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:700;color:#1D2D3E;cursor:pointer;">
            <input type="checkbox" id="auditIncDetailChk" ${cfg.includeAuditDetail ? 'checked' : ''} />
            <span>🛠️ Include Full Audit Trail (Row State, Previous Values & Activity Log)</span>
          </label>
        </div>
        <div style="display:flex;align-items:center;flex-wrap:wrap;gap:6px;">
          <span style="font-size:11px;font-weight:700;color:#556B82;margin-right:4px;">Selected Columns (${cfg.selectedCols.length}/${availableCols.length}):</span>
          ${availableCols.map(col => {
            const isChecked = cfg.selectedCols.includes(col);
            return '<label class="sheet-pill-chk ' + (isChecked ? 'sheet-active' : '') + '"><input type="checkbox" class="audit-exp-col-chk" data-col="' + this._esc(col) + '" ' + (isChecked ? 'checked' : '') + ' style="margin:0;" /><span>' + this._esc(col) + '</span></label>';
          }).join('')}
        </div>
      </div>
    `;
  }

  _renderRuleCreatorForm() {
    const t = this._newRuleForm.type, sev = this._newRuleForm.severity, sem = this._newRuleForm.semaphore;
    const loadedFileNames = this._filesQueue.map(f => f.file.name);
    return `
      <div style="background:#F8FAFC;border:1px solid #B3D4FF;border-radius:8px;padding:16px;margin-top:10px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
          <div style="font-weight:800;color:#005CB9;font-size:13px;">➕ Create Validation Rule, Semaphore, Workbook Scope & Temporal Validity</div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
            <span style="font-size:11px;font-weight:700;color:#556B82;">💻 1-Click Templates:</span>
            <button class="icon-btn assisted-snippet-btn" data-preset="cc_company_block" type="button">🛑 Company/CC</button>
            <button class="icon-btn assisted-snippet-btn" data-preset="budget_prev" type="button">⚠️ Budget</button>
            <button class="icon-btn assisted-snippet-btn" data-preset="capex_check" type="button">🔎 CAPEX</button>
            <button class="icon-btn assisted-snippet-btn" data-preset="upper_info" type="button">ℹ️ Uppercase</button>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:10px;">
          <div>
            <label style="display:block;font-size:10px;font-weight:700;color:#556B82;margin-bottom:3px;">🧱 COLUMN</label>
            <select id="ruleColSel" class="input-std" style="width:100%;">${this._requiredColumns.map(c => '<option value="' + this._esc(c) + '" ' + (this._newRuleForm.col === c ? 'selected' : '') + '>' + this._esc(c) + '</option>').join('')}</select>
          </div>
          <div>
            <label style="display:block;font-size:10px;font-weight:700;color:#556B82;margin-bottom:3px;">⚡ ALERT SEVERITY</label>
            <select id="ruleSeveritySel" class="input-std" style="width:100%;font-weight:700;">
              <option value="BLOCKING" ${sev === 'BLOCKING' ? 'selected' : ''}>🛑 Blocking (Blocks Sync)</option>
              <option value="PREVENTIVE" ${sev === 'PREVENTIVE' ? 'selected' : ''}>⚠️ Preventive (Sign-off)</option>
              <option value="CHECK" ${sev === 'CHECK' ? 'selected' : ''}>🔎 Check (Verify Cell)</option>
              <option value="INFO" ${sev === 'INFO' ? 'selected' : ''}>ℹ️ Info (Guidance)</option>
            </select>
          </div>
          <div>
            <label style="display:block;font-size:10px;font-weight:700;color:#556B82;margin-bottom:3px;">🚦 SEMAPHORE COLOR</label>
            <select id="ruleSemaphoreSel" class="input-std" style="width:100%;font-weight:700;">
              <option value="RED" ${sem === 'RED' ? 'selected' : ''}>🔴 Red Signal</option>
              <option value="AMBER" ${sem === 'AMBER' ? 'selected' : ''}>🟡 Amber Signal</option>
              <option value="PURPLE" ${sem === 'PURPLE' ? 'selected' : ''}>🟣 Purple Signal</option>
              <option value="BLUE" ${sem === 'BLUE' ? 'selected' : ''}>🔵 Blue Signal</option>
            </select>
          </div>
          <div>
            <label style="display:block;font-size:10px;font-weight:700;color:#556B82;margin-bottom:3px;">🧠 LOGIC TYPE</label>
            <select id="ruleTypeSel" class="input-std" style="width:100%;">
              <option value="IN_LIST" ${t === 'IN_LIST' ? 'selected' : ''}>Master Data List</option>
              <option value="NUMERIC_RANGE" ${t === 'NUMERIC_RANGE' ? 'selected' : ''}>Numeric Range</option>
              <option value="STARTS_WITH" ${t === 'STARTS_WITH' ? 'selected' : ''}>Starts With Prefix</option>
              <option value="REGEX" ${t === 'REGEX' ? 'selected' : ''}>Regex Pattern</option>
              <option value="UNIQUE" ${t === 'UNIQUE' ? 'selected' : ''}>Unique (No Duplicates)</option>
              <option value="ASSISTED_CODE" ${t === 'ASSISTED_CODE' ? 'selected' : ''}>💻 Assisted Code (JS)</option>
            </select>
          </div>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end;margin-bottom:10px;">
          ${t === 'IN_LIST' || t === 'STARTS_WITH' || t === 'REGEX' || t === 'ASSISTED_CODE' ? `
            <div style="flex:2;min-width:220px;">
              <label style="display:block;font-size:10px;font-weight:700;color:#005CB9;margin-bottom:3px;">PARAMETER / ASSISTED FORMULA (value, num, row.COL)</label>
              <input type="text" id="ruleParamInp" class="input-std" style="width:100%;box-sizing:border-box;" placeholder="e.g. 1000, 2000 or JS expression" value="${this._esc(this._newRuleForm.param)}" />
            </div>
          ` : ''}
          ${t === 'NUMERIC_RANGE' ? `
            <div><label style="display:block;font-size:10px;font-weight:700;color:#556B82;margin-bottom:3px;">MIN VALUE</label><input type="number" id="ruleMinInp" class="input-std" style="width:90px;" placeholder="0" value="${this._esc(this._newRuleForm.min)}" /></div>
            <div><label style="display:block;font-size:10px;font-weight:700;color:#556B82;margin-bottom:3px;">MAX VALUE</label><input type="number" id="ruleMaxInp" class="input-std" style="width:90px;" placeholder="100000" value="${this._esc(this._newRuleForm.max)}" /></div>
          ` : ''}
          <div style="flex:1;min-width:170px;">
            <label style="display:block;font-size:10px;font-weight:700;color:#107E3E;margin-bottom:3px;">✨ AUTO-FIX EXPRESSION</label>
            <input type="text" id="ruleAutoFixInp" class="input-std" style="width:100%;box-sizing:border-box;font-family:monospace;" placeholder="e.g. '1000' or value.trim()" value="${this._esc(this._newRuleForm.autoFix)}" />
          </div>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end;padding-top:8px;border-top:1px dashed #B3D4FF;">
          <div style="flex:1;min-width:200px;">
            <label style="display:block;font-size:10px;font-weight:700;color:#556B82;margin-bottom:3px;">📂 TARGET WORKBOOKS SCOPE ('ALL' OR FILENAMES)</label>
            <input type="text" id="ruleScopeFilesInp" class="input-std" style="width:100%;box-sizing:border-box;" placeholder="ALL or file1.xlsx, file2.xlsx" value="${this._esc(this._newRuleForm.scopeFiles || 'ALL')}" />
            ${loadedFileNames.length > 0 ? '<div style="margin-top:4px;display:flex;gap:4px;flex-wrap:wrap;"><button type="button" class="icon-btn scope-quick-pill" data-scope-val="ALL" style="font-size:10px;padding:1px 6px;">ALL</button>' + loadedFileNames.map(fn => '<button type="button" class="icon-btn scope-quick-pill" data-scope-val="' + this._esc(fn) + '" style="font-size:10px;padding:1px 6px;">+' + this._esc(fn) + '</button>').join('') + '</div>' : ''}
          </div>
          <div><label style="display:block;font-size:10px;font-weight:700;color:#556B82;margin-bottom:3px;">📅 VALID FROM</label><input type="date" id="ruleStartDateInp" class="input-std" value="${this._esc(this._newRuleForm.startDate)}" /></div>
          <div><label style="display:block;font-size:10px;font-weight:700;color:#556B82;margin-bottom:3px;">📅 VALID UNTIL</label><input type="date" id="ruleEndDateInp" class="input-std" value="${this._esc(this._newRuleForm.endDate)}" /></div>
          <div style="flex:1;min-width:180px;"><label style="display:block;font-size:10px;font-weight:700;color:#556B82;margin-bottom:3px;">💬 DESCRIPTION</label><input type="text" id="ruleDescInp" class="input-std" style="width:100%;box-sizing:border-box;" placeholder="Rule description..." value="${this._esc(this._newRuleForm.desc)}" /></div>
          <div><button class="btn" id="saveNewRuleBtn" type="button">💾 Save Rule</button></div>
        </div>
      </div>
    `;
  }

  _renderValidationRulesTab() {
    return `
      <div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;flex-wrap:wrap;gap:10px;">
          <div>
            <h3 style="margin:0;color:#1D2D3E;">⚙️ Validation Rules, Semaphores, File Scope & Temporal Validity</h3>
            <p style="margin:4px 0 0;color:#556B82;font-size:12px;">Clone rules across workbooks, assign multi-file scopes, set temporal validity windows, and configure color semaphores.</p>
          </div>
          <button class="btn btn-ghost" id="resetDefaultRulesBtn" type="button">↺ Restore Default Rules</button>
        </div>
        ${this._renderRuleCreatorForm()}
        <div style="margin-top:18px;border:1px solid #D9E0E6;border-radius:8px;overflow:hidden;background:#FFFFFF;">
          <table>
            <thead>
              <tr>
                <th style="width:55px;text-align:center;">Active</th>
                <th style="width:100px;">🧱 Column</th>
                <th style="width:110px;">🚦 Signal</th>
                <th style="width:115px;">⚡ Severity</th>
                <th style="width:180px;">📂 Workbook Scope</th>
                <th style="width:140px;">📅 Temporal Validity</th>
                <th>💻 Logic & Assisted Code</th>
                <th style="width:110px;text-align:center;">Actions</th>
              </tr>
            </thead>
            <tbody>
              ${this._validationRules.map(r => `
                <tr style="${!r.active ? 'opacity:0.55;background:#F8FAFC;' : ''}">
                  <td style="text-align:center;"><label class="fiori-switch"><input type="checkbox" class="toggle-rule-chk" data-rule-id="${this._esc(r.id)}" ${r.active ? 'checked' : ''} /><span class="fiori-slider"></span></label></td>
                  <td><span class="col-pill">${this._esc(r.col)}</span></td>
                  <td>${this._renderSemaphoreDot(r.semaphore || 'RED')} <strong style="font-size:11px;">${this._esc(r.semaphore || 'RED')}</strong></td>
                  <td>${this._renderSeverityBadge(r.severity || 'BLOCKING', r.semaphore || 'RED')}</td>
                  <td>
                    ${this._editingScopeRuleId === r.id ? `
                      <div style="display:flex;gap:4px;"><input type="text" id="scopeInp_${this._esc(r.id)}" class="input-std" style="width:115px;padding:3px 6px;font-size:11px;" value="${this._esc(r.scopeFiles || 'ALL')}" /><button class="btn inline-scope-save-btn" data-rule-id="${this._esc(r.id)}" type="button" style="padding:3px 8px;font-size:10px;">Save</button></div>
                    ` : `
                      <div style="display:flex;align-items:center;gap:6px;"><code style="background:#F0F6FF;color:#005CB9;padding:2px 6px;border-radius:4px;font-size:11px;">${this._esc(r.scopeFiles || 'ALL')}</code><button class="icon-btn edit-scope-btn" data-rule-id="${this._esc(r.id)}" type="button" style="padding:1px 5px;font-size:10px;">✎</button></div>
                    `}
                  </td>
                  <td style="font-size:11px;color:#556B82;">${r.startDate || r.endDate ? '📅 ' + this._esc(r.startDate || 'Any') + ' -> ' + this._esc(r.endDate || 'Any') : '♾️ Permanent'}</td>
                  <td style="font-family:monospace;font-size:11px;color:#1D2D3E;"><strong>${this._esc(r.type)}</strong>: ${this._esc(r.param || r.desc)}${r.autoFix ? '<div style="color:#107E3E;font-size:10px;">✨ Auto-Fix: ' + this._esc(r.autoFix) + '</div>' : ''}</td>
                  <td style="text-align:center;"><div class="row-actions"><button class="icon-btn copy-rule-btn" data-rule-id="${this._esc(r.id)}" type="button">📋 Clone</button><button class="icon-btn icon-btn-del delete-rule-btn" data-rule-id="${this._esc(r.id)}" type="button">✕</button></div></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  _renderFormatConfigBar(showReparseBtn = false) {
    return `
      <div class="toolbar-box" style="background:#F8FAFC;border:1px solid #B3D4FF;">
        <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;">
          <span style="font-weight:800;color:#005CB9;font-size:12px;">🛠️ Format & Delimiter Settings:</span>
          <div>
            <label style="font-size:10px;font-weight:700;color:#556B82;margin-right:4px;">📄 FORMAT:</label>
            <select id="cfgFormat" class="input-std">
              <option value="AUTO" ${this._parseConfig.format === 'AUTO' ? 'selected' : ''}>Auto-Detect (.xlsx, .xls, .csv, .txt)</option>
              <option value="XLSX" ${this._parseConfig.format === 'XLSX' ? 'selected' : ''}>Excel Workbook (.xlsx / .xls / .xlsm)</option>
              <option value="CSV_TXT" ${this._parseConfig.format === 'CSV_TXT' ? 'selected' : ''}>Flat File / CSV / Text (.csv / .txt)</option>
            </select>
          </div>
          <div>
            <label style="font-size:10px;font-weight:700;color:#556B82;margin-right:4px;">⇥ TABULADOR / DELIMITER:</label>
            <select id="cfgDelimiter" class="input-std">
              <option value="AUTO" ${this._parseConfig.delimiter === 'AUTO' ? 'selected' : ''}>Auto-Detect</option>
              <option value="TAB" ${this._parseConfig.delimiter === 'TAB' ? 'selected' : ''}>Tab (TAB)</option>
              <option value=";" ${this._parseConfig.delimiter === ';' ? 'selected' : ''}>Semicolon (;)</option>
              <option value="," ${this._parseConfig.delimiter === ',' ? 'selected' : ''}>Comma (,)</option>
              <option value="|" ${this._parseConfig.delimiter === '|' ? 'selected' : ''}>Pipe (|)</option>
            </select>
          </div>
          <div>
            <label style="font-size:10px;font-weight:700;color:#556B82;margin-right:4px;">🔢 DECIMALS:</label>
            <select id="cfgNumFormat" class="input-std">
              <option value="STD" ${this._parseConfig.numberFormat === 'STD' ? 'selected' : ''}>Standard (1,234.56)</option>
              <option value="EU" ${this._parseConfig.numberFormat === 'EU' ? 'selected' : ''}>European (1.234,56 -> 1234.56)</option>
            </select>
          </div>
          <div>
            <label style="font-size:10px;font-weight:700;color:#556B82;margin-right:4px;">📏 HEADER ROW:</label>
            <input type="number" id="cfgHeaderRow" class="input-std" style="width:52px;" min="1" max="20" value="${this._parseConfig.headerRow}" />
          </div>
        </div>
        ${showReparseBtn ? '<button class="btn btn-ghost" id="reparseFilesBtn" type="button" style="font-size:11px;padding:6px 12px;">↻ Apply & Re-Parse Files</button>' : ''}
      </div>
    `;
  }

  _renderAuditExportButtonsBar(loadId = '') {
    return `
      <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
        <button class="btn btn-ghost direct-audit-exp-btn" data-fmt="XLSX" data-load-id="${this._esc(loadId)}" type="button" style="font-size:11px;padding:6px 10px;">📊 Export .XLSX</button>
        <button class="btn btn-ghost direct-audit-exp-btn" data-fmt="CSV" data-load-id="${this._esc(loadId)}" type="button" style="font-size:11px;padding:6px 10px;">📄 Export .CSV</button>
        <button class="btn btn-ghost direct-audit-exp-btn" data-fmt="TXT" data-load-id="${this._esc(loadId)}" type="button" style="font-size:11px;padding:6px 10px;">📝 Export .TXT</button>
        <button class="btn" id="toggleAuditExportCfgBtn" type="button" style="font-size:11px;padding:6px 12px;">
          ⚙️ ${this._auditExportConfig.open ? 'Close Custom Export' : 'Configure Export'}
        </button>
      </div>
    `;
  }

  _renderAuditMonitor() {
    if (this._selectedAuditId) {
      const rec = this._history.find(h => h.id === this._selectedAuditId);
      if (!rec) { this._selectedAuditId = null; }
      else {
        const cols = rec.columns || this._requiredColumns;
        const snapshotRows = rec.snapshotRows || [];
        const changeLog = rec.changeLog || [];
        const filesDetails = rec.filesDetails || [];
        const appliedRules = rec.appliedRules || [];
        const q = this._auditSearchQuery.trim().toLowerCase();
        const filteredSnapshot = snapshotRows.filter(r => !q || String(r._sourceFile ?? '').toLowerCase().includes(q) || cols.some(c => String(r[c] ?? '').toLowerCase().includes(q)));
        const modifiedRowsCount = snapshotRows.filter(r => r._isManual || Object.keys(r._editedCols || {}).length > 0).length;

        return `
          <div class="audit-detail-view">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;flex-wrap:wrap;gap:10px;">
              <div style="display:flex;align-items:center;gap:10px;">
                <button class="btn btn-ghost" id="backToAuditListBtn" type="button">← Back to Audit Monitor</button>
                <div>
                  <div style="font-size:11px;color:#556B82;font-weight:600;">🛡️ Audit Monitor / Execution Drill-Down</div>
                  <div style="font-size:16px;font-weight:800;color:#1D2D3E;">Load ID: ${this._esc(rec.id)} <span style="background:#E6F9EC;color:#107E3E;padding:3px 10px;border-radius:12px;font-size:11px;margin-left:6px;">${this._renderSemaphoreDot(rec.semaphoreStatus || 'GREEN')} ${this._esc(rec.status)}</span></div>
                </div>
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                ${this._renderAuditExportButtonsBar(rec.id)}
                <button class="btn btn-ghost" id="exportAuditJsonBtn" type="button" style="font-size:11px;padding:6px 10px;">📜 .JSON</button>
              </div>
            </div>

            ${this._renderAuditExportConfigurator(cols, true)}

            <div class="metrics-bar" style="grid-template-columns:repeat(7,1fr);">
              <div class="metric-box"><div class="metric-title">🔄 Load Strategy</div><div class="metric-val" style="font-size:13px;color:#0064D9;">${this._esc(rec.loadStrategy || 'FULL')} · ${this._esc({'replace':'🗑️ Replace','update':'✏️ Update','append':'➕ Append'}[rec.importMethod] || rec.importMethod || '🗑️ Replace')}</div></div>
              <div class="metric-box"><div class="metric-title">🏷️ Version</div><div class="metric-val" style="font-size:13px;color:#1D3A6E;">${this._esc(rec.targetVersion || '—')}</div></div>
              <div class="metric-box"><div class="metric-title">📅 Period</div><div class="metric-val" style="font-size:13px;color:#5B21B6;">${this._esc(rec.targetDate || '—')}</div></div>
              <div class="metric-box"><div class="metric-title">🕒 Timestamp</div><div class="metric-val" style="font-size:13px;">${this._esc(rec.timestamp)}</div></div>
              <div class="metric-box kpi-ok"><div class="metric-title">✅ Committed Rows</div><div class="metric-val" style="color:#107E3E;">${rec.rows}</div></div>
              <div class="metric-box"><div class="metric-title">✎ Rows Modified</div><div class="metric-val" style="color:#0064D9;">${modifiedRowsCount}</div></div>
              <div class="metric-box"><div class="metric-title">🛠️ Tracked Actions</div><div class="metric-val">${changeLog.length} events</div></div>
            </div>

            ${rec.disStatus ? `<div style="margin:8px 0 4px;padding:12px 16px;border-radius:8px;font-size:13px;font-weight:700;border:2px solid ${rec.disStatus === 'OK' ? '#107E3E' : rec.disStatus === 'PARTIAL' ? '#E9730C' : '#BB0000'};background:${rec.disStatus === 'OK' ? '#E6F9EC' : rec.disStatus === 'PARTIAL' ? '#FFF8E1' : '#FFF0F0'};color:${rec.disStatus === 'OK' ? '#107E3E' : rec.disStatus === 'PARTIAL' ? '#7A5A00' : '#BB0000'};">
              <div style="display:flex;align-items:center;gap:10px;">
                ${rec.disStatus === 'OK' ? this._renderSemaphoreDot('GREEN') + ' SAC DIS: LOAD COMPLETE' + (rec.disWrittenRows != null ? ' — <strong>' + rec.disWrittenRows + ' rows written to model</strong>' : '') : ''}
                ${rec.disStatus === 'PARTIAL' ? this._renderSemaphoreDot('AMBER') + ' SAC DIS: PARTIAL LOAD — ' + (rec.disWrittenRows != null ? '<strong>' + rec.disWrittenRows + ' written</strong>, ' : '') + '<strong>' + (rec.disFailedRows || '?') + ' rejected</strong> by model' : ''}
                ${rec.disStatus === 'ERROR' ? this._renderSemaphoreDot('RED') + ' SAC DIS ERROR: ' + this._esc(rec.disError || 'Unknown error') : ''}
                ${rec.disStatus === 'PENDING' ? this._renderSemaphoreDot('BLUE') + ' SAC DIS: Pending confirmation' : ''}
              </div>
              ${(rec.disStatus === 'PARTIAL' || rec.disStatus === 'ERROR') && rec.disError ? `<div style="margin-top:6px;padding:8px 10px;border-radius:6px;background:rgba(0,0,0,0.05);font-size:11px;font-weight:600;font-family:monospace;white-space:pre-wrap;line-height:1.5;">${this._esc(rec.disError)}</div>` : ''}
            </div>` : ''}

            ${rec.disStatus === 'OK' ? `
            <div style="margin:8px 0 4px;padding:14px 18px;border-radius:8px;background:linear-gradient(135deg,#E6F9EC,#EBF7FF);border:2px solid #107E3E;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
              <div style="display:flex;align-items:center;gap:12px;">
                <span style="font-size:22px;line-height:1;">✅</span>
                <div>
                  <div style="font-size:13px;font-weight:800;color:#107E3E;">Data loaded successfully into SAC</div>
                  <div style="font-size:11px;color:#1D6B2E;margin-top:3px;">Refresh the SAC table to see the new values, then publish when ready.</div>
                </div>
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <button class="btn" id="refreshTableBtn" type="button" style="background:#0070F2;color:#FFF;padding:8px 16px;font-size:12px;font-weight:700;border-radius:6px;white-space:nowrap;border:none;cursor:pointer;">↺ Refresh SAC Table</button>
                <button class="btn" id="publishVersionBtn" type="button" style="background:#107E3E;color:#FFF;padding:8px 16px;font-size:12px;font-weight:700;border-radius:6px;white-space:nowrap;border:none;cursor:pointer;">📢 Publish Version</button>
              </div>
            </div>
            ` : ''}

            <div class="subtabs-bar">
              <button class="audit-subtab ${this._auditDetailSubTab === 'dataTab' ? 'active' : ''}" data-subtab="dataTab" type="button">📊 Consolidated Data Snapshot (${snapshotRows.length})</button>
              <button class="audit-subtab ${this._auditDetailSubTab === 'changesTab' ? 'active' : ''}" data-subtab="changesTab" type="button">🛠️ User Edits, Auto-Fixes & Checks (${changeLog.length})</button>
              <button class="audit-subtab ${this._auditDetailSubTab === 'filesTab' ? 'active' : ''}" data-subtab="filesTab" type="button">📁 Workbooks, Rules & SAC Payload (${filesDetails.length})</button>
            </div>

            ${this._auditDetailSubTab === 'dataTab' ? `
              <div class="toolbar-box" style="margin-bottom:10px;">
                <div style="display:flex;align-items:center;gap:8px;"><span style="font-weight:700;font-size:12px;">🔍 Inspect Committed Rows:</span><input type="text" id="auditSearchInput" class="input-std" style="width:240px;" placeholder="Search ID, cost center, sheet..." value="${this._esc(this._auditSearchQuery)}" /></div>
              </div>
              <div class="tbl-wrap">
                <table>
                  <thead><tr><th style="width:32px;">#</th><th style="width:120px;">🏷️ Traceability</th><th>📂 Source Workbook & Sheet</th><th>💬 Business Comment</th>${cols.map(c => '<th>' + this._esc(c) + '</th>').join('')}</tr></thead>
                  <tbody>
                    ${filteredSnapshot.map(r => {
                      const editedCols = r._editedCols || {};
                      const hasEdits = Object.keys(editedCols).length > 0;
                      return `
                        <tr style="${r._isManual ? 'background:#F5F9FF;' : ''}">
                          <td style="color:#556B82;font-weight:600;font-size:11px;">${r._rowNum}</td>
                          <td>${r._isManual ? '<span style="background:#EBF5FF;color:#005CB9;border:1px solid #B3D4FF;padding:2px 8px;border-radius:10px;font-size:10px;font-weight:700;">★ New / Cloned</span>' : (hasEdits ? '<span style="background:#FFF8E6;color:#B45309;border:1px solid #FCD34D;padding:2px 8px;border-radius:10px;font-size:10px;font-weight:700;">✎ Edited (' + Object.keys(editedCols).length + ')</span>' : '<span style="background:#F0F3F6;color:#556B82;padding:2px 8px;border-radius:10px;font-size:10px;font-weight:600;">Original Excel</span>')}</td>
                          <td style="font-size:11px;color:#0064D9;font-weight:700;">${this._esc(r._sourceFile)}</td>
                          <td style="font-size:11px;color:#556B82;">${this._esc(r._fileComment || 'No comment')}</td>
                          ${cols.map(col => {
                            const editInfo = editedCols[col];
                            return '<td style="' + (editInfo ? 'background:#FFFBEB;border-left:3px solid #F59E0B;' : '') + '"><div style="font-weight:' + (editInfo ? '700' : '400') + ';">' + this._esc(r[col] ?? '') + '</div>' + (editInfo ? '<div style="font-size:10px;color:#B45309;">Was: <strike>' + this._esc(editInfo.from) + '</strike></div>' : '') + '</td>';
                          }).join('')}
                        </tr>
                      `;
                    }).join('')}
                  </tbody>
                </table>
              </div>
            ` : ''}

            ${this._auditDetailSubTab === 'changesTab' ? `
              <div class="tbl-wrap">
                <table>
                  <thead><tr><th style="width:90px;">🕒 Time</th><th style="width:140px;">⚡ Action Type</th><th style="width:180px;">🎯 Target</th><th>📝 Audit Description</th><th style="width:140px;">⏪ Previous Value</th><th style="width:140px;">⏩ Committed Value</th></tr></thead>
                  <tbody>
                    ${changeLog.length > 0 ? changeLog.map(log => `
                      <tr>
                        <td style="font-size:11px;color:#556B82;font-weight:600;">${this._esc(log.time)}</td>
                        <td><span style="background:#FFF8E6;color:#B45309;padding:3px 8px;border-radius:6px;font-weight:700;font-size:10px;">${this._esc(log.type)}</span></td>
                        <td style="font-weight:700;">${this._esc(log.target)}</td>
                        <td>${this._esc(log.detail)}</td>
                        <td style="color:#BB0000;font-family:monospace;font-size:11px;">${this._esc(log.oldVal || '—')}</td>
                        <td style="color:#107E3E;font-weight:700;font-family:monospace;font-size:11px;">${this._esc(log.newVal || '—')}</td>
                      </tr>
                    `).join('') : '<tr><td colspan="6" style="text-align:center;padding:28px;color:#556B82;">No manual edits were required during this load.</td></tr>'}
                  </tbody>
                </table>
              </div>
            ` : ''}

            ${this._auditDetailSubTab === 'filesTab' ? `
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;">
                <div style="background:#FFFFFF;border:1px solid #D9E0E6;border-radius:8px;padding:16px;">
                  <h4 style="margin:0 0 12px;color:#1D2D3E;">📂 Consolidated Source Workbooks & Scoped Rules</h4>
                  ${filesDetails.map(f => '<div class="file-card-item" style="margin-bottom:8px;"><div><div style="font-weight:700;color:#0064D9;">📄 ' + this._esc(f.name) + ' (' + (f.sizeKB || 1) + ' KB)</div><div style="font-size:11px;color:#556B82;">Strategy: <strong>' + this._esc(f.strategy || rec.loadStrategy) + '</strong> • ' + f.sheets + ' sheet(s) • ' + f.rows + ' rows</div><div style="font-size:12px;margin-top:6px;background:#F8FAFC;padding:6px 10px;border-radius:6px;border-left:3px solid #0070F2;">💬 <strong>Comment:</strong> ' + this._esc(f.comment) + '</div></div></div>').join('')}
                  ${appliedRules.length > 0 ? '<div style="margin-top:12px;padding-top:12px;border-top:1px solid #D9E0E6;"><div style="font-weight:700;font-size:12px;margin-bottom:6px;">🚦 Active Validation Rules Executed (' + appliedRules.length + '):</div><div style="display:flex;flex-wrap:wrap;gap:6px;">' + appliedRules.map(ar => '<span style="background:#F8FAFC;border:1px solid #D9E0E6;padding:3px 8px;border-radius:6px;font-size:10px;font-weight:600;">' + this._renderSemaphoreDot(ar.semaphore) + ' <strong>' + this._esc(ar.col) + '</strong> [' + this._esc(ar.scopeFiles) + ']</span>').join('') + '</div></div>' : ''}
                </div>
                <div style="background:#FFFFFF;border:1px solid #D9E0E6;border-radius:8px;padding:16px;">
                  <h4 style="margin:0 0 12px;color:#1D2D3E;">💻 Synchronized SAC JSON Payload</h4>
                  <pre style="background:#132337;color:#74D8FF;padding:12px;border-radius:6px;font-size:11px;max-height:220px;overflow:auto;margin:0;">${this._esc(rec.payloadJson || '[]')}</pre>
                </div>
              </div>
            ` : ''}
          </div>
        `;
      }
    }

    return `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;flex-wrap:wrap;gap:10px;">
        <div>
          <h3 style="margin:0;color:#1D2D3E;">🛡️ Audit Monitor & Multi-Format Export Center</h3>
          <p style="margin:4px 0 0;color:#556B82;font-size:12px;">Click on any execution row to inspect committed rows and modifications, or export audit reports in <strong>.XLSX</strong>, <strong>.CSV</strong>, or <strong>.TXT</strong>.</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
          ${this._renderAuditExportButtonsBar('')}
          ${this._history.length > 0 ? '<button class="btn btn-danger" id="clearHistoryBtn" type="button" style="font-size:11px;padding:6px 12px;">🗑️ Clear History</button>' : ''}
        </div>
      </div>

      ${this._renderAuditExportConfigurator(this._requiredColumns, false)}

      <div style="border:1px solid #D9E0E6;border-radius:8px;overflow:hidden;background:#FFFFFF;">
        <table>
          <thead>
            <tr>
              <th>🆔 Load ID</th>
              <th>🔄 Strategy</th>
              <th>🏷️ Version</th>
              <th>📅 Period</th>
              <th>👤 SAP User</th>
              <th>📂 Workbooks, Selected Sheets & Comments</th>
              <th>📊 Rows</th>
              <th>✎ User Edits</th>
              <th>🕒 Timestamp</th>
              <th>🚦 Semaphore & Status</th>
              <th style="text-align:right;">📥 Quick Export & Inspect</th>
            </tr>
          </thead>
          <tbody>
            ${this._history.length > 0 ? this._history.map(h => `
              <tr class="audit-row-link" data-load-id="${this._esc(h.id)}" style="cursor:pointer;">
                <td><strong style="color:#0064D9;text-decoration:underline;">${this._esc(h.id)}</strong></td>
                <td><span style="background:#EBF5FF;color:#005CB9;padding:2px 8px;border-radius:10px;font-weight:700;font-size:11px;">${this._esc(h.loadStrategy || 'FULL')}</span>${h.importMethod && h.importMethod !== 'replace' ? ' <span style="background:#FFF3E0;color:#E65100;padding:2px 7px;border-radius:10px;font-weight:700;font-size:10px;">' + this._esc({'update':'✏️ Update','append':'➕ Append'}[h.importMethod] || h.importMethod) + '</span>' : ' <span style="background:#F0FFF4;color:#166534;padding:2px 7px;border-radius:10px;font-weight:700;font-size:10px;">🗑️ Replace</span>'}</td>
                <td><span style="background:#F0F4FF;color:#1D3A6E;padding:2px 8px;border-radius:10px;font-size:11px;font-weight:600;">${this._esc(h.targetVersion || '—')}</span></td>
                <td><span style="background:#F5F0FF;color:#5B21B6;padding:2px 8px;border-radius:10px;font-size:11px;font-weight:600;">${this._esc(h.targetDate || '—')}</span></td>
                <td>${this._esc(h.user)}</td>
                <td>${this._esc(h.file)}</td>
                <td><strong>${h.rows}</strong> rows</td>
                <td>${(h.editsCount || 0) > 0 ? '<span style="background:#FFF8E6;color:#B45309;border:1px solid #FCD34D;padding:2px 8px;border-radius:10px;font-weight:700;font-size:11px;">✎ ' + h.editsCount + ' action(s)</span>' : '<span style="color:#556B82;font-size:11px;">Direct (0 edits)</span>'}</td>
                <td>${this._esc(h.timestamp)}</td>
                <td>
                  ${h.disStatus === 'ERROR'
                    ? `<span style="background:#FFF0F0;color:#BB0000;padding:4px 10px;border-radius:12px;font-weight:700;font-size:11px;display:inline-flex;align-items:center;">❌ ${this._esc(h.status)}</span>
                       <div style="font-size:10px;color:#BB0000;margin-top:3px;max-width:260px;white-space:normal;line-height:1.3;">${this._esc(h.disError || 'Error DIS desconocido')}</div>`
                    : h.disStatus === 'PARTIAL'
                    ? `<span style="background:#FFF8E1;color:#7A5A00;padding:4px 10px;border-radius:12px;font-weight:700;font-size:11px;display:inline-flex;align-items:center;">⚠️ ${this._esc(h.status)}</span>`
                    : h.disStatus === 'PENDING'
                    ? `<span style="background:#F0F4FF;color:#0052CC;padding:4px 10px;border-radius:12px;font-weight:700;font-size:11px;display:inline-flex;align-items:center;">⏳ ${this._esc(h.status)}</span>`
                    : `<span style="background:#E6F9EC;color:#107E3E;padding:4px 10px;border-radius:12px;font-weight:700;font-size:11px;display:inline-flex;align-items:center;">${this._renderSemaphoreDot(h.semaphoreStatus || 'GREEN')} ${this._esc(h.status)}</span>`
                  }
                </td>
                <td style="text-align:right;white-space:nowrap;">
                  <button class="icon-btn direct-audit-exp-btn" data-fmt="XLSX" data-load-id="${this._esc(h.id)}" type="button" title="Export Excel .XLSX">📊 .XLSX</button>
                  <button class="icon-btn direct-audit-exp-btn" data-fmt="CSV" data-load-id="${this._esc(h.id)}" type="button" title="Export .CSV">📄 .CSV</button>
                  <button class="icon-btn direct-audit-exp-btn" data-fmt="TXT" data-load-id="${this._esc(h.id)}" type="button" title="Export .TXT">📝 .TXT</button>
                  <button class="btn btn-ghost" type="button" style="padding:4px 10px;font-size:11px;margin-left:4px;">🔍 Details →</button>
                </td>
              </tr>
            `).join('') : `
              <tr><td colspan="11" style="text-align:center;padding:36px;color:#556B82;">No planning loads registered yet. Use the export buttons above to download a template/draft audit report or complete an upload in the Wizard.</td></tr>
            `}
          </tbody>
        </table>
      </div>
    `;
  }

  _render() {
    const totalRows = this._rows.length;
    const stats = this._getAlertStats();
    const validPercent = totalRows > 0 ? Math.round(((totalRows - stats.blockingRows) / totalRows) * 100) : 100;
    const filteredRows = this._getFilteredRows();
    const activeRulesCount = this._validationRules.filter(r => r.active).length;

    let globalSemaphore = 'GREEN', globalSemaphoreText = 'GREEN (Ready)';
    if (stats.blockingRows > 0) { globalSemaphore = 'RED'; globalSemaphoreText = 'RED (Blocking)'; }
    else if (stats.preventiveRows > 0) { globalSemaphore = 'AMBER'; globalSemaphoreText = 'AMBER (Sign-Off)'; }
    else if (stats.checkRows > 0) { globalSemaphore = 'PURPLE'; globalSemaphoreText = 'PURPLE (Check)'; }

    this._shadow.innerHTML = `
      <style>
        :host { display:block; font-family:"72","72full",-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif; font-size:13px; color:#1D2D3E; background:#F5F6F7; padding:16px; box-sizing:border-box; height:100%; overflow:auto; }
        .main-card { background:#FFFFFF; border:1px solid #D9E0E6; border-radius:12px; box-shadow:0 8px 24px rgba(29,45,62,0.07); overflow:hidden; position:relative; }
        .busy-overlay { position:absolute; inset:0; background:rgba(255,255,255,0.9); backdrop-filter:blur(2px); display:flex; flex-direction:column; align-items:center; justify-content:center; z-index:100; }
        .spinner { width:40px; height:40px; border:4px solid #E5E9EC; border-top-color:#0070F2; border-radius:50%; animation:spin 0.75s linear infinite; margin-bottom:12px; }
        @keyframes spin { to { transform:rotate(360deg); } }
        .help-modal-overlay { position:fixed; inset:0; background:rgba(19,35,55,0.62); backdrop-filter:blur(2px); display:flex; align-items:center; justify-content:center; z-index:250; padding:20px; }
        .help-modal-card { background:#FFFFFF; border:1px solid #D9E0E6; border-top:4px solid #0070F2; border-radius:12px; max-width:820px; width:100%; padding:20px 24px; box-shadow:0 16px 40px rgba(0,0,0,0.22); }
        .help-step-box { background:#F8FAFC; border:1px solid #D9E0E6; border-left:4px solid #0070F2; border-radius:8px; padding:12px 14px; }
        .help-step-title { font-weight:800; color:#005CB9; font-size:13px; }
        .sap-header { display:flex; align-items:center; justify-content:space-between; background:linear-gradient(90deg,#132337 0%,#1F3652 100%); color:#FFFFFF; padding:12px 24px; border-bottom:3px solid #0070F2; }
        .sap-brand { display:flex; align-items:center; gap:14px; }
        .sap-logo-img { height:28px; width:auto; display:block; filter:drop-shadow(0 2px 4px rgba(0,0,0,0.25)); }
        .sap-title-wrap { display:flex; flex-direction:column; }
        .sap-title { font-size:15px; font-weight:700; color:#FFFFFF; }
        .sap-subtitle { font-size:11px; color:#A9B8C8; font-weight:500; }
        .sap-badge-env { background:rgba(0,184,241,0.16); border:1px solid rgba(0,184,241,0.45); color:#74D8FF; padding:4px 10px; border-radius:20px; font-size:11px; font-weight:600; }
        .help-icon-btn { background:rgba(255,255,255,0.14); border:1px solid rgba(255,255,255,0.35); color:#FFFFFF; padding:5px 12px; border-radius:20px; font-size:12px; font-weight:700; cursor:pointer; display:inline-flex; align-items:center; gap:6px; }
        .help-icon-btn:hover { background:#0070F2; border-color:#74D8FF; }
        .fiori-switch-wrap { display:inline-flex; align-items:center; gap:8px; cursor:pointer; user-select:none; }
        .fiori-switch { position:relative; display:inline-block; width:38px; height:20px; }
        .fiori-switch input { opacity:0; width:0; height:0; }
        .fiori-slider { position:absolute; cursor:pointer; inset:0; background-color:#788FA6; transition:0.2s; border-radius:20px; }
        .fiori-slider:before { position:absolute; content:""; height:14px; width:14px; left:3px; bottom:3px; background-color:#FFFFFF; transition:0.2s; border-radius:50%; box-shadow:0 1px 3px rgba(0,0,0,0.25); }
        .fiori-switch input:checked + .fiori-slider { background-color:#0070F2; }
        .fiori-switch input:checked + .fiori-slider:before { transform:translateX(18px); }
        .toast-banner { display:flex; align-items:center; justify-content:space-between; padding:10px 24px; font-weight:600; font-size:12px; color:#FFFFFF; }
        .toast-info { background:#0070F2; } .toast-success { background:#107E3E; } .toast-error { background:#BB0000; } .toast-warning { background:#E76500; }
        .nav-tabs { display:flex; background:#FFFFFF; border-bottom:1px solid #D9E0E6; padding:0 24px; gap:8px; }
        .nav-tab { padding:13px 18px; cursor:pointer; font-weight:700; color:#556B82; border-bottom:3px solid transparent; font-size:13px; transition:all 0.2s; display:inline-flex; align-items:center; gap:7px; }
        .nav-tab:hover { color:#0070F2; }
        .nav-tab.active { color:#0070F2; border-bottom-color:#0070F2; background:linear-gradient(180deg,transparent 0%,rgba(0,112,242,0.05) 100%); }
        .tab-content { padding:24px; background:#F5F6F7; }
        .subtabs-bar { display:flex; gap:8px; margin-bottom:14px; border-bottom:1px solid #D9E0E6; padding-bottom:10px; }
        .audit-subtab { padding:8px 14px; border-radius:6px; border:1px solid #D9E0E6; background:#FFFFFF; color:#556B82; font-weight:700; font-size:12px; cursor:pointer; }
        .audit-subtab.active { background:#0070F2; color:#FFFFFF; border-color:#0070F2; }
        .wizard-steps { display:grid; grid-template-columns:repeat(3,1fr); gap:12px; margin-bottom:20px; }
        .step-item { display:flex; align-items:center; gap:12px; background:#FFFFFF; border:1px solid #D9E0E6; border-radius:10px; padding:12px 16px; cursor:pointer; transition:all 0.2s ease; }
        .step-item:hover { border-color:#0070F2; transform:translateY(-1px); }
        .step-item.active { border-color:#0070F2; background:#F0F6FF; }
        .step-item.completed { border-color:#107E3E; }
        .step-num { width:26px; height:26px; border-radius:50%; background:#E5E9EC; color:#556B82; display:flex; align-items:center; justify-content:center; font-size:12px; font-weight:700; }
        .step-item.active .step-num { background:#0070F2; color:#FFFFFF; }
        .step-item.completed .step-num { background:#107E3E; color:#FFFFFF; }
        .step-label-title { font-weight:700; font-size:12px; color:#1D2D3E; }
        .step-label-sub { font-size:11px; color:#556B82; }
        .strategy-bar-card { background:#FFFFFF; border:1px solid #D9E0E6; border-radius:10px; padding:12px 18px; margin-bottom:14px; display:flex; align-items:center; gap:16px; flex-wrap:wrap; }
        .btn {padding:8px 16px; font-size:12px; font-weight:600; border-radius:6px; cursor:pointer; border:1px solid #0070F2; background:#0070F2; color:#FFFFFF; transition:all 0.15s ease; display:inline-flex; align-items:center; gap:6px; }
        .btn:hover { background:#005CB9; }
        .btn-ghost { background:#FFFFFF; color:#0064D9; border-color:#BCC8D4; }
        .btn-ghost:hover { background:#F0F6FF; border-color:#0070F2; }
        .btn-danger { background:#FFFFFF; color:#BB0000; border-color:#F5C6C6; }
        .btn-danger:hover { background:#FEEAEA; border-color:#BB0000; }
        .btn-success { background:#107E3E; border-color:#107E3E; color:#FFFFFF; }
        .btn-success:hover { background:#0C6230; }
        .drop-zone { border:2px dashed #0070F2; border-radius:12px; padding:36px 24px; text-align:center; background:#FFFFFF; display:flex; flex-direction:column; align-items:center; gap:12px; }
        .drop-zone.drag-active { background:#F0F6FF; border-color:#005CB9; }
        .upload-icon-circle { width:54px; height:54px; border-radius:50%; background:#EBF5FF; color:#0070F2; display:flex; align-items:center; justify-content:center; font-size:24px; }
        .file-label-btn { padding:9px 20px; background:#0070F2; color:#FFFFFF; font-weight:700; font-size:13px; border-radius:6px; cursor:pointer; display:inline-block; }
        .metrics-bar { display:grid; grid-template-columns:repeat(6,1fr); gap:10px; margin-bottom:14px; }
        .metric-box { background:#FFFFFF; border:1px solid #D9E0E6; border-left:4px solid #0070F2; padding:10px 12px; border-radius:8px; }
        .metric-box.kpi-ok { border-left-color:#107E3E; } .metric-box.kpi-err { border-left-color:#BB0000; } .metric-box.kpi-prev { border-left-color:#E9730C; } .metric-box.kpi-chk { border-left-color:#6D28D9; }
        .metric-title { font-size:10px; color:#556B82; margin-bottom:4px; font-weight:700; text-transform:uppercase; }
        .metric-val { font-size:17px; font-weight:800; color:#1D2D3E; }
        .dist-bar { display:flex; height:8px; border-radius:4px; overflow:hidden; background:#FEEAEA; margin-bottom:16px; border:1px solid #D9E0E6; }
        .dist-ok { background:linear-gradient(90deg,#107E3E,#16A34A); height:100%; transition:width 0.35s ease; }
        .toolbar-box { background:#FFFFFF; border:1px solid #D9E0E6; border-radius:8px; padding:10px 14px; margin-bottom:12px; display:flex; flex-wrap:wrap; gap:12px; align-items:center; justify-content:space-between; }
        .input-std { border:1px solid #BCC8D4; border-radius:6px; padding:6px 10px; font-size:12px; color:#1D2D3E; outline:none; }
        .input-std:focus { border-color:#0070F2; box-shadow:0 0 0 2px rgba(0,112,242,0.15); }
        .chips-row { display:flex; flex-wrap:wrap; gap:10px; margin-bottom:12px; align-items:center; justify-content:space-between; }
        .chips-left { display:flex; gap:6px; align-items:center; flex-wrap:wrap; }
        .chip { padding:5px 12px; border-radius:16px; font-size:11px; font-weight:700; cursor:pointer; border:1px solid #D9E0E6; background:#FFFFFF; color:#32363A; }
        .chip-all.active-chip { background:#1D2D3E; color:#FFFFFF; border-color:#1D2D3E; }
        .chip-ok.active-chip { background:#107E3E; color:#FFFFFF; border-color:#107E3E; }
        .chip-err.active-chip { background:#BB0000; color:#FFFFFF; border-color:#BB0000; }
        .chip-prev.active-chip { background:#E9730C; color:#FFFFFF; border-color:#E9730C; }
        .chip-chk.active-chip { background:#6D28D9; color:#FFFFFF; border-color:#6D28D9; }
        .chip-info.active-chip { background:#0070F2; color:#FFFFFF; border-color:#0070F2; }
        .sev-badge { display:inline-flex; align-items:center; gap:4px; padding:3px 8px; border-radius:12px; font-size:10px; font-weight:800; }
        .sev-blocking { background:#FEEAEA; color:#BB0000; border:1px solid #F5C6C6; }
        .sev-preventive { background:#FFF4E5; color:#B45309; border:1px solid #FCD34D; }
        .sev-check { background:#F5F3FF; color:#6D28D9; border:1px solid #DDD6FE; }
        .sev-info { background:#EBF5FF; color:#005CB9; border:1px solid #B3D4FF; }
        td.cell-sev-BLOCKING { background:#FFF2F2; border-left:3px solid #BB0000; }
        td.cell-sev-PREVENTIVE { background:#FFFBEB; border-left:3px solid #E9730C; }
        td.cell-sev-CHECK { background:#FAF5FF; border-left:3px solid #6D28D9; }
        td.cell-sev-INFO { background:#F0F7FF; border-left:3px solid #0070F2; }
        .alert-line { display:flex; align-items:center; justify-content:space-between; gap:6px; margin-top:3px; padding:2px 5px; border-radius:4px; font-size:10px; font-weight:700; }
        .alert-line-BLOCKING { color:#BB0000; background:rgba(187,0,0,0.06); }
        .alert-line-PREVENTIVE { color:#B45309; background:rgba(233,115,12,0.08); }
        .alert-line-CHECK { color:#6D28D9; background:rgba(109,40,217,0.08); }
        .alert-line-INFO { color:#005CB9; background:rgba(0,112,242,0.08); }
        .mini-fix-btn { border:1px solid #107E3E; background:#E6F9EC; color:#107E3E; font-size:9px; font-weight:800; padding:1px 5px; border-radius:4px; cursor:pointer; }
        .mini-fix-btn:hover { background:#107E3E; color:#FFFFFF; }
        .mini-chk-btn { border:1px solid #6D28D9; background:#F5F3FF; color:#6D28D9; font-size:9px; font-weight:800; padding:1px 5px; border-radius:4px; cursor:pointer; }
        .mini-chk-btn:hover { background:#6D28D9; color:#FFFFFF; }
        .tbl-wrap { max-height:360px; overflow:auto; border:1px solid #D9E0E6; border-radius:8px; background:#FFFFFF; }
        table { width:100%; border-collapse:collapse; font-size:12px; text-align:left; }
        th { background:#F0F3F6; padding:10px 12px; border-bottom:2px solid #D9E0E6; position:sticky; top:0; font-weight:700; color:#1D2D3E; white-space:nowrap; z-index:5; }
        tbody tr:hover { background:#F8FAFC; }
        td { padding:8px 10px; border-bottom:1px solid #EDF0F2; vertical-align:top; }
        .editable-cell { outline:none; border:1px solid transparent; border-bottom:1px dashed #0070F2; display:inline-block; min-width:65px; padding:2px 5px; border-radius:4px; }
        .editable-cell:focus { background:#FFFFFF; border:1px solid #0070F2; }
        .th-content { display:flex; align-items:center; justify-content:space-between; gap:6px; }
        .remove-col-btn { background:none; border:none; color:#BB0000; font-weight:700; cursor:pointer; font-size:11px; }
        .row-actions { display:flex; gap:4px; justify-content:center; }
        .icon-btn { border:1px solid #D9E0E6; background:#FFFFFF; border-radius:4px; cursor:pointer; font-size:11px; padding:3px 7px; font-weight:700; }
        .icon-btn:hover { border-color:#0070F2; color:#0070F2; background:#F0F6FF; }
        .icon-btn-del { border-color:#F5C6C6; color:#BB0000; background:#FEEAEA; }
        .wizard-footer { display:flex; justify-content:space-between; align-items:center; margin-top:20px; border-top:1px solid #D9E0E6; padding-top:16px; flex-wrap:wrap; gap:10px; }
        .file-card-item { background:#FFFFFF; border:1px solid #D9E0E6; border-left:4px solid #0070F2; border-radius:8px; padding:14px 16px; margin-bottom:12px; }
        .sheet-pill-chk { display:inline-flex; align-items:center; gap:6px; padding:4px 10px; border-radius:6px; font-size:11px; font-weight:600; cursor:pointer; border:1px solid #BCC8D4; background:#F8FAFC; }
        .sheet-pill-chk.sheet-active { background:#EBF5FF; border-color:#0070F2; color:#005CB9; }
        .col-pill { display:inline-flex; align-items:center; gap:6px; background:#EBF5FF; color:#005CB9; padding:5px 12px; border-radius:6px; font-weight:700; font-size:11px; border:1px solid #B3D4FF; }

        /* ── Visible scrollbars ─────────────────────────────────────────── */
        :host { scrollbar-width: thin; scrollbar-color: #788FA6 #E5E9EC; }
        :host::-webkit-scrollbar { width: 8px; height: 8px; }
        :host::-webkit-scrollbar-track { background: #E5E9EC; border-radius: 4px; }
        :host::-webkit-scrollbar-thumb { background: #788FA6; border-radius: 4px; }
        :host::-webkit-scrollbar-thumb:hover { background: #556B82; }
        .tbl-wrap { scrollbar-width: thin; scrollbar-color: #0070F2 #D9E0E6; }
        .tbl-wrap::-webkit-scrollbar { width: 7px; height: 7px; }
        .tbl-wrap::-webkit-scrollbar-track { background: #EDF0F2; border-radius: 4px; }
        .tbl-wrap::-webkit-scrollbar-thumb { background: #0070F2; border-radius: 4px; box-shadow: inset 0 0 0 1px rgba(0,112,242,.3); }
        .tbl-wrap::-webkit-scrollbar-thumb:hover { background: #005CB9; }
        .tbl-wrap::-webkit-scrollbar-corner { background: #EDF0F2; }
        .help-modal-card div { scrollbar-width: thin; scrollbar-color: #788FA6 #E5E9EC; }
        .help-modal-card div::-webkit-scrollbar { width: 6px; }
        .help-modal-card div::-webkit-scrollbar-track { background: #F0F3F6; border-radius: 3px; }
        .help-modal-card div::-webkit-scrollbar-thumb { background: #788FA6; border-radius: 3px; }
        pre::-webkit-scrollbar { width: 6px; height: 6px; }
        pre::-webkit-scrollbar-track { background: #0D1B2A; border-radius: 3px; }
        pre::-webkit-scrollbar-thumb { background: #0070F2; border-radius: 3px; }
        pre::-webkit-scrollbar-thumb:hover { background: #74D8FF; }
        .quick-action-bar { display:flex; align-items:center; justify-content:space-between; padding:8px 24px; background:#FFFFFF; border-bottom:1px solid #E5E9EC; gap:12px; flex-wrap:wrap; }
        .qab-status { display:flex; align-items:center; gap:8px; min-width:0; overflow:hidden; }
        .qab-status-text { font-size:12px; color:#556B82; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
        .sem-dot-sm { width:9px; height:9px; border-radius:50%; flex-shrink:0; }
        .sem-dot-sm.sem-GREEN  { background:#107E3E; box-shadow:0 0 0 3px rgba(16,126,62,.18); }
        .sem-dot-sm.sem-RED    { background:#BB0000; box-shadow:0 0 0 3px rgba(187,0,0,.18); }
        .sem-dot-sm.sem-AMBER  { background:#E9730C; box-shadow:0 0 0 3px rgba(233,115,12,.18); }
        .sem-dot-sm.sem-PURPLE { background:#6D28D9; box-shadow:0 0 0 3px rgba(109,40,217,.18); }
        .btn-qab { padding:7px 14px; font-size:12px; font-weight:700; border-radius:6px; cursor:pointer; border:none; display:inline-flex; align-items:center; gap:5px; white-space:nowrap; transition:all 0.15s ease; }
        .btn-qab-sync { background:#0070F2; color:#FFFFFF; }
        .btn-qab-sync:hover { background:#005CB9; }
        .btn-qab-sync:disabled { opacity:0.4; cursor:not-allowed; }
        .btn-qab-publish { background:#107E3E; color:#FFFFFF; }
        .btn-qab-publish:hover { background:#0C6230; }
        .btn-qab-refresh { background:#FFFFFF; color:#0070F2; border:1px solid #BCC8D4; }
        .btn-qab-refresh:hover { background:#F0F6FF; border-color:#0070F2; }
      </style>

      <div class="main-card">
        ${this._isLoading ? '<div class="busy-overlay"><div class="spinner"></div><div style="font-weight:700;color:#1D2D3E;">' + this._esc(this._loadingText) + '</div></div>' : ''}
        ${this._renderHelpModal()}
        ${this._renderChangelogModal()}

        <div class="sap-header">
          <div class="sap-brand">
            <img class="sap-logo-img" src="${this._sapLogoUri}" alt="SAP Logo" />
            <div class="sap-title-wrap">
              <div class="sap-title">Excel Planning Uploader Pro</div>
              <div class="sap-subtitle">Multi-Sheet Consolidation · Transform &amp; Convert · Alert Semaphores · v${_EPM_VERSION}${
                this._sacModelState === 'connecting' ? ' &nbsp;|&nbsp; <span style="color:#A9B8C8;font-weight:600;">⏳ Conectando…</span>' :
                this._sacModelState === 'ok'         ? ' &nbsp;|&nbsp; <span style="color:#5BBFFF;font-weight:700;">📊 ' + this._esc(this._sacModelName || this._sacModelId) + '</span>' :
                this._sacModelState === 'error'      ? ' &nbsp;|&nbsp; <span style="color:#E67E22;font-weight:600;" title="' + this._esc(this._sacModelName) + '">⚠️ ' + this._esc((this._sacModelName || 'Modelo no encontrado').slice(0, 60)) + '</span>' :
                ''
              }</div>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:12px;">
            <a href="https://help.sap.com/docs/SAP_ANALYTICS_CLOUD" target="_blank" rel="noopener" class="sap-badge-env" style="text-decoration:none;" title="SAP Analytics Cloud — Help Portal">☁️ SAP Analytics Cloud</a>
            <button id="jouFab" type="button" title="Joule AI Copilot — Asistente IA" style="display:inline-flex;align-items:center;gap:7px;background:${this._jouPanelOpen ? 'rgba(0,112,242,0.22)' : 'rgba(255,255,255,0.08)'};border:1px solid ${this._jouPanelOpen ? '#74BAFF' : 'rgba(255,255,255,0.18)'};border-radius:20px;padding:5px 12px 5px 7px;cursor:pointer;color:#FFFFFF;font-size:12px;font-weight:700;font-family:inherit;transition:all .18s;white-space:nowrap;">
              <svg width="20" height="20" viewBox="0 0 34 34" xmlns="http://www.w3.org/2000/svg"><circle cx="17" cy="17" r="17" fill="#0057B8"/>${[0,45,90,135,180,225,270,315].map(a=>{const r=13,ri=8.5,rad=a*Math.PI/180,x1=17+ri*Math.cos(rad),y1=17+ri*Math.sin(rad),x2=17+r*Math.cos(rad),y2=17+r*Math.sin(rad);return '<line x1="'+x1.toFixed(1)+'" y1="'+y1.toFixed(1)+'" x2="'+x2.toFixed(1)+'" y2="'+y2.toFixed(1)+'" stroke="#fff" stroke-width="'+(a%90===0?2.5:1.5)+'" stroke-linecap="round"/>';}).join('')}<circle cx="17" cy="17" r="4.5" fill="#fff"/></svg>
              Joule${this._jouLoading ? ' ·&nbsp;<span style="opacity:.7;font-weight:400;">pensando…</span>' : ''}
            </button>
            <button class="help-icon-btn" id="toggleChangelogBtn" type="button" title="What's New — version history">
              <span style="background:#107E3E;color:#FFF;width:18px;height:18px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:11px;font-weight:900;">★</span>
              <span>What's New</span>
            </button>
            <button class="help-icon-btn" id="toggleHelpBtn" type="button" title="Interactive Help Guide">
              <span style="background:#0070F2;color:#FFF;width:18px;height:18px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:11px;font-weight:900;">?</span>
              <span>Help</span>
            </button>
          </div>
        </div>

        <div class="quick-action-bar">
          <div class="qab-status">
            <span class="sem-dot-sm sem-${globalSemaphore}"></span>
            <span style="font-weight:700;font-size:12px;color:#1D2D3E;">${totalRows} row${totalRows !== 1 ? 's' : ''}</span>
            <span class="qab-status-text">· ${globalSemaphoreText}</span>
            ${this._targetVersion
              ? `<span class="qab-status-text" style="color:#0064D9;font-weight:600;">· Version: <b>${this._esc(this._targetVersion)}</b> · Period: <b>${this._esc(this._targetDate)}</b></span>`
              : `<span class="qab-status-text" style="color:#788FA6;">· No target version set</span>`
            }
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <button class="btn-qab btn-qab-refresh" id="topRefreshBtn" type="button"
              title="Refresh the SAC table (fires dataReady event)">
              🔄 Refresh
            </button>
            <button class="btn-qab btn-qab-sync" id="topSyncBtn" type="button"
              ${totalRows === 0 ? 'disabled' : ''}
              ${stats.blockingRows > 0 ? 'style="opacity:0.55;"' : ''}
              title="${totalRows === 0 ? 'Load an Excel file first' : stats.blockingRows > 0 ? 'Resolve ' + stats.blockingRows + ' blocking error(s) first' : 'Upload ' + totalRows + ' row(s) to SAC · ' + this._loadStrategy}">
              🚀 Sync to SAC
            </button>
            <button class="btn-qab btn-qab-publish" id="topPublishBtn" type="button"
              title="${this._targetVersion ? 'Publish version ' + this._esc(this._targetVersion) + ' to SAC' : 'Publish planning version to SAC'}">
              📢 Publish
            </button>
          </div>
        </div>

        ${this._toast ? '<div class="toast-banner toast-' + this._toast.type + '"><span>' + this._esc(this._toast.msg) + '</span></div>' : ''}

        <div class="nav-tabs">
          <div class="nav-tab ${this._activeTab === 'uploaderTab' ? 'active' : ''}" data-target="uploaderTab">🚀 Planning Upload Wizard</div>
          <div class="nav-tab ${this._activeTab === 'rulesTab' ? 'active' : ''}" data-target="rulesTab">⚙️ Validation Rules & Assisted Code (${activeRulesCount})</div>
          <div class="nav-tab ${this._activeTab === 'transformTab' ? 'active' : ''}" data-target="transformTab">🔄 Transform &amp; Convert</div>
          <div class="nav-tab ${this._activeTab === 'monitorTab' ? 'active' : ''}" data-target="monitorTab">🛡️ Audit Monitor (${this._history.length})</div>
        </div>

        <div id="uploaderTab" class="tab-content" style="display:${this._activeTab === 'uploaderTab' ? 'block' : 'none'};">
          <div class="wizard-steps">
            <div class="step-item ${this._step === 1 ? 'active' : (this._filesQueue.length > 0 ? 'completed' : '')}" data-step="1">
              <div class="step-num">${this._filesQueue.length > 0 && this._step > 1 ? '✓' : '1'}</div>
              <div>
                <div class="step-label-title">📂 Full/Delta & Files</div>
                <div class="step-label-sub">Strategy, multi-Excel & CSV</div>
              </div>
            </div>
            <div class="step-item ${this._step === 2 ? 'active' : (this._step > 2 ? 'completed' : '')}" data-step="2">
              <div class="step-num">${this._step > 2 ? '✓' : '2'}</div>
              <div>
                <div class="step-label-title">📑 Sheets & Semaphores</div>
                <div class="step-label-sub">Tabs, scope & rules</div>
              </div>
            </div>
            <div class="step-item ${this._step === 3 ? 'active' : ''}" data-step="3">
              <div class="step-num">3</div>
              <div>
                <div class="step-label-title">✨ Grid & Auto-Fix</div>
                <div class="step-label-sub">Resolution & SAC sync</div>
              </div>
            </div>
          </div>

          <div class="strategy-bar-card">
            <div style="display:flex;align-items:center;gap:10px;">
              <span style="font-size:11px;font-weight:700;color:#556B82;text-transform:uppercase;letter-spacing:.5px;">⚙️ Import Method</span>
            </div>
            ${(() => {
              const isPrivate = this._sacImportType === 'privateFactData';
              const METHODS = [
                {
                  id: 'replace', icon: '🗑️', label: 'Replace',
                  desc: 'Clears all existing data for the target Version+Period, then writes the uploaded file. Safest option for a full monthly re-upload.',
                  note: null
                },
                {
                  id: 'update', icon: '✏️', label: 'Update',
                  desc: 'Updates rows whose dimension keys match the uploaded data, inserts new ones, preserves all other existing rows.',
                  note: null
                },
                {
                  id: 'append', icon: '➕', label: 'Append',
                  desc: isPrivate
                    ? 'Accumulates Excel values to existing SAC data: existing + uploaded → final value sent to DIS. New rows are inserted; rows not in the Excel are preserved. Use when uploading increments, not final totals.'
                    : 'Accumulates measure values for matching dimension keys (adds to existing amounts).',
                  note: null
                },
              ];
              const active = METHODS.find(m => m.id === this._importMethod) || METHODS[0];
              return `
              <div style="width:100%;padding:4px 0 8px 0;">
                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
                  <div style="display:flex;gap:6px;">
                    ${METHODS.map(m => {
                      const isActive   = this._importMethod === m.id;
                      return `<button class="method-btn" data-method="${m.id}" type="button"
                        style="padding:7px 18px;border-radius:20px;border:2px solid ${isActive ? '#0064D9' : '#D9E0E6'};background:${isActive ? '#EBF5FF' : '#FFF'};color:${isActive ? '#0064D9' : '#556B82'};font-size:12px;font-weight:${isActive ? '800' : '600'};cursor:pointer;transition:all .15s;">
                        ${m.icon} ${m.label}
                      </button>`;
                    }).join('')}
                  </div>
                </div>
                <span style="font-size:11px;color:#556B82;font-style:italic;">${active.desc}</span>
                ${active.note ? `<div style="margin-top:5px;padding:5px 10px;border-radius:6px;background:#FFF3CD;border:1px solid #FFCD39;font-size:11px;color:#856404;font-style:normal;">${active.note}</div>` : ''}
              </div>`;
            })()}
            <div style="width:100%;display:flex;align-items:flex-end;gap:14px;flex-wrap:wrap;padding-top:12px;border-top:1px dashed #D9E0E6;margin-top:4px;">
              <span style="font-weight:800;color:#1D2D3E;font-size:12px;padding-bottom:2px;">🎯 SAC Load Target:</span>
              <div>
                <label style="font-size:10px;font-weight:700;color:#556B82;display:block;margin-bottom:3px;">VERSION</label>
                <input list="sacVersionList" id="targetVersionInp" class="input-std" style="width:170px;"
                  placeholder="public.Actual" value="${this._esc(this._targetVersion)}" />
                <datalist id="sacVersionList">
                  <option value="public.Actual">
                  <option value="public.Budget">
                  <option value="public.Forecast">
                  <option value="public.Plan">
                </datalist>
              </div>
              <div>
                <label style="font-size:10px;font-weight:700;color:#556B82;display:block;margin-bottom:3px;">PERIOD (YYYYMM)</label>
                <input type="text" id="targetDateInp" class="input-std" style="width:110px;"
                  placeholder="e.g. 202601" maxlength="7" value="${this._esc(this._targetDate)}" />
              </div>
              <div style="position:relative;">
                <div style="display:flex;gap:10px;align-items:flex-end;">
                  <div>
                    <label style="font-size:10px;font-weight:700;color:#556B82;display:block;margin-bottom:3px;">MODEL ID ⭐</label>
                    <div style="display:flex;gap:4px;align-items:center;">
                      <input type="text" id="sacModelIdInp" class="input-std" style="width:180px;"
                        placeholder="PLAN_CAPEX_PLANNING" value="${this._esc(this._sacModelId)}" title="SAC planning model technical name — required for DIS write-back" />
                      <button id="browseModelsBtn" class="btn btn-ghost" type="button" style="padding:5px 9px;font-size:11px;white-space:nowrap;" title="Browse available models in SAC">
                        ${this._sacModelsLoading ? '⏳' : '🔍 SAC'}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label style="font-size:10px;font-weight:700;color:#556B82;display:block;margin-bottom:3px;">MODEL NAME</label>
                    <input type="text" id="sacModelDescDisplay"
                      style="width:200px;background:#FFF;color:${this._sacModelDesc ? '#1D2D3E' : '#A9B8C8'};border:1px solid #D9E0E6;border-radius:4px;padding:5px 8px;font-size:12px;font-family:inherit;"
                      value="${this._esc(this._sacModelDesc || '')}"
                      placeholder="Auto-fills on connect…"
                      title="Model friendly name — editable, saved locally" />
                  </div>
                </div>
                ${this._showModelPicker ? (() => {
                  const filterTerm = (this._modelPickerFilter || '').toLowerCase();
                  const matches = (m) =>
                    (m.description || '').toLowerCase().includes(filterTerm) ||
                    (m.name        || '').toLowerCase().includes(filterTerm) ||
                    (m.id          || '').toLowerCase().includes(filterTerm);
                  const filtered = filterTerm ? this._sacModels.filter(matches) : this._sacModels;

                  // group: planning (privateFactData) first, then rest
                  const planning = filtered.filter(m => m.importType === 'privateFactData');
                  const other    = filtered.filter(m => m.importType !== 'privateFactData');

                  const renderRow = (m) => {
                    const isActive = (m.name || m.id) === this._sacModelId;
                    const badge    = m.importType === 'privateFactData'
                      ? '<span style="flex-shrink:0;font-size:10px;background:#E8F5E9;color:#2E7D32;padding:2px 7px;border-radius:10px;font-weight:600;">Planning</span>'
                      : m.importType === 'factData'
                        ? '<span style="flex-shrink:0;font-size:10px;background:#EBF5FF;color:#005CB9;padding:2px 7px;border-radius:10px;font-weight:600;">Actual</span>'
                        : m.importType
                          ? `<span style="flex-shrink:0;font-size:10px;background:#F5F5F5;color:#556B82;padding:2px 7px;border-radius:10px;font-weight:600;">${this._esc(m.importType)}</span>`
                          : '';
                    return `<div class="sac-model-pick-row"
                        tabindex="0"
                        data-model-id="${this._esc(m.id)}"
                        data-model-name="${this._esc(m.name || m.id)}"
                        data-model-desc="${this._esc(m.description || '')}"
                        data-import-type="${this._esc(m.importType || 'privateFactData')}"
                        style="padding:8px 14px;cursor:pointer;border-bottom:1px solid #F0F4F8;display:flex;justify-content:space-between;align-items:center;gap:8px;outline:none;${isActive ? 'background:#EBF5FF;' : ''}">
                        <div style="min-width:0;flex:1;">
                          <div style="font-weight:${isActive ? '800' : '700'};font-size:12px;color:${isActive ? '#003F8A' : '#0064D9'};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" title="${this._esc(m.name || m.id)}">${isActive ? '✓ ' : ''}${this._esc(m.name || m.id)}</div>
                          ${m.description ? `<div style="font-size:11px;color:#556B82;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" title="${this._esc(m.description)}">${this._esc(m.description)}</div>` : ''}
                          <div style="font-size:9px;color:#B0BEC5;font-family:monospace;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" title="${this._esc(m.id)}">${this._esc(m.id)}</div>
                        </div>
                        ${badge}
                      </div>`;
                  };

                  const renderGroup = (title, color, items) => items.length === 0 ? '' : `
                    <div style="padding:4px 12px;font-size:10px;font-weight:700;color:${color};background:#FAFBFC;border-bottom:1px solid #F0F4F8;letter-spacing:.5px;text-transform:uppercase;">${title} (${items.length})</div>
                    ${items.map(renderRow).join('')}`;

                  return `
                  <div id="modelPickerDropdown" style="position:absolute;z-index:9999;top:calc(100% + 4px);left:0;min-width:480px;max-height:420px;display:flex;flex-direction:column;background:#fff;border:1px solid #0070F2;border-radius:8px;box-shadow:0 8px 24px rgba(0,0,0,0.18);">
                    <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 14px;border-bottom:1px solid #E9EEF3;background:#F0F4FA;border-radius:8px 8px 0 0;flex-shrink:0;">
                      <span style="font-weight:700;font-size:12px;color:#1D2D3E;">📋 SAC DIS Models — <span style="color:#0064D9;">${filtered.length}</span> of ${this._sacModels.length}</span>
                      <button id="closeModelPickerBtn" type="button" style="background:none;border:none;cursor:pointer;font-size:16px;color:#556B82;padding:0 4px;line-height:1;" title="Close (Esc)">✕</button>
                    </div>
                    <div style="padding:8px 10px;border-bottom:1px solid #E9EEF3;flex-shrink:0;">
                      <input type="text" id="modelPickerFilterInp" placeholder="🔍  Search by name, description or ID…"
                        value="${this._esc(this._modelPickerFilter)}"
                        autocomplete="off" spellcheck="false"
                        style="width:100%;box-sizing:border-box;border:1px solid #0070F2;border-radius:6px;padding:7px 10px;font-size:13px;outline:none;font-family:inherit;background:#FAFCFF;" />
                    </div>
                    <div style="overflow-y:auto;flex:1;min-height:60px;">
                    ${this._sacModelsLoading
                      ? '<div style="padding:24px;text-align:center;color:#556B82;font-size:13px;">⏳ Loading models…</div>'
                      : filtered.length === 0
                        ? `<div style="padding:24px;text-align:center;color:#BB0000;font-size:12px;">${filterTerm ? '🔍 No results for "<b>' + this._esc(filterTerm) + '</b>"' : '⚠️ No models available — check DIS permissions'}</div>`
                        : renderGroup('📋 Planning', '#2E7D32', planning) + renderGroup('📊 Actual / Other', '#005CB9', other)
                    }
                    </div>
                    ${!this._sacModelsLoading ? `<div style="padding:5px 14px;border-top:1px solid #E9EEF3;background:#FAFBFC;border-radius:0 0 8px 8px;flex-shrink:0;display:flex;justify-content:space-between;align-items:center;">
                      <span style="font-size:10px;color:#8A9BB0;">↑↓ navigate · Enter select · Esc close</span>
                      <button id="refreshModelsBtn" type="button" style="background:none;border:1px solid #C0CDD8;border-radius:4px;padding:2px 8px;font-size:10px;color:#556B82;cursor:pointer;">↺ Refresh</button>
                    </div>` : ''}
                  </div>`;
                })() : ''}
              </div>
            </div>
            ${/* ── Column Mapping Panel ── */ ''}
            ${(() => {
              const mapping  = this._columnMapping || {};
              const excluded = new Set(this._disExcludedCols || []);
              const reqCols  = this._requiredColumns || [];
              if (reqCols.length === 0) return '';

              const mappedCnt  = reqCols.filter(c => !excluded.has(c) && mapping[c]).length;
              const excludedCnt= reqCols.filter(c => excluded.has(c)).length;
              const sameCnt    = reqCols.length - mappedCnt - excludedCnt;

              const hBg    = '#F0F4F8';
              const hLabel = `🔗 Column Mapping — ${mappedCnt > 0 ? mappedCnt + ' renamed · ' : ''}${excludedCnt > 0 ? excludedCnt + ' excluded · ' : ''}${sameCnt} same name`;

              return `<div style="width:100%;margin-top:10px;border:1px solid #D9E0E6;border-radius:6px;overflow:hidden;background:#FAFBFC;">
                <div id="sacDimPanelHeader"
                  style="display:flex;align-items:center;justify-content:space-between;padding:7px 12px;background:${hBg};cursor:pointer;user-select:none;">
                  <span style="font-size:11px;font-weight:700;color:#1D2D3E;">${hLabel}</span>
                  <span style="font-size:11px;color:#556B82;">${this._sacDimPanelOpen ? '▲ collapse' : '▼ expand'}</span>
                </div>
                ${this._sacDimPanelOpen ? `<div>
                  <table style="width:100%;border-collapse:collapse;font-size:12px;">
                    <thead>
                      <tr style="background:#EBF2FA;border-bottom:2px solid #C5D9EB;">
                        <th style="padding:6px 12px;text-align:left;font-weight:700;color:#1D2D3E;font-size:11px;width:40%;">📄 File Column</th>
                        <th style="padding:6px 4px;text-align:center;color:#9CB0C4;font-size:13px;width:5%;">→</th>
                        <th style="padding:6px 8px;text-align:left;font-weight:700;color:#1D2D3E;font-size:11px;">📊 SAC Dimension Name</th>
                        <th style="width:32px;padding:6px 4px;"></th>
                      </tr>
                    </thead>
                    <tbody>
                      ${/* Auto-filled rows: Version and Date from SAC Load Target */ ''}
                      ${(this._targetVersion || this._targetDate) ? `
                        ${this._targetVersion ? `<tr style="border-bottom:1px solid #F0F4F8;background:#F0FAF4;">
                          <td style="padding:5px 12px;">
                            <span style="display:inline-block;background:#D6F5E3;color:#0A5C2B;font-family:monospace;font-weight:700;font-size:11px;padding:2px 8px;border-radius:4px;border:1px solid #A3E6BF;">Version</span>
                          </td>
                          <td style="padding:5px 4px;text-align:center;color:#9CB0C4;font-size:17px;">→</td>
                          <td style="padding:3px 8px;">
                            <span style="display:inline-flex;align-items:center;gap:5px;font-size:11px;color:#0A5C2B;font-weight:600;">
                              <span style="background:#107E3E;color:#fff;border-radius:3px;padding:1px 6px;font-size:10px;font-family:monospace;">${this._esc(this._targetVersion)}</span>
                              <span style="color:#556B82;font-weight:400;">← SAC Load Target</span>
                            </span>
                          </td>
                          <td style="padding:3px 6px;text-align:center;color:#556B82;font-size:12px;" title="Auto-filled from VERSION field">🔒</td>
                        </tr>` : ''}
                        ${this._targetDate ? `<tr style="border-bottom:1px solid #F0F4F8;background:#F0FAF4;">
                          <td style="padding:5px 12px;">
                            <span style="display:inline-block;background:#D6F5E3;color:#0A5C2B;font-family:monospace;font-weight:700;font-size:11px;padding:2px 8px;border-radius:4px;border:1px solid #A3E6BF;">Date</span>
                          </td>
                          <td style="padding:5px 4px;text-align:center;color:#9CB0C4;font-size:17px;">→</td>
                          <td style="padding:3px 8px;">
                            <span style="display:inline-flex;align-items:center;gap:5px;font-size:11px;color:#0A5C2B;font-weight:600;">
                              <span style="background:#107E3E;color:#fff;border-radius:3px;padding:1px 6px;font-size:10px;font-family:monospace;">${this._esc(String(this._targetDate))}</span>
                              <span style="color:#556B82;font-weight:400;">← SAC Load Target</span>
                            </span>
                          </td>
                          <td style="padding:3px 6px;text-align:center;color:#556B82;font-size:12px;" title="Auto-filled from PERIOD field">🔒</td>
                        </tr>` : ''}
                      ` : ''}
                      ${reqCols.map((col, i) => {
                        const isExcl = excluded.has(col);
                        const val    = mapping[col] || '';
                        return `<tr style="border-bottom:1px solid #F0F4F8;background:${i % 2 === 0 ? '#fff' : '#F7FAFD'};">
                          <td style="padding:5px 12px;">
                            <span style="display:inline-block;background:#E8F4FF;color:#003F8A;font-family:monospace;font-weight:700;font-size:11px;padding:2px 8px;border-radius:4px;border:1px solid #B8D8F8;">${this._esc(col)}</span>
                          </td>
                          <td style="padding:5px 4px;text-align:center;color:#9CB0C4;font-size:17px;">→</td>
                          <td style="padding:3px 8px;">
                            ${isExcl
                              ? `<span style="display:inline-block;background:#EBF5FF;color:#005CB9;font-size:11px;font-weight:700;padding:3px 10px;border-radius:4px;border:1px solid #B3D4F0;">⊘ Excluded from DIS</span>`
                              : `<input type="text" data-mapping-col="${this._esc(col)}" value="${this._esc(val)}"
                                  placeholder="(same name as file)"
                                  style="width:100%;border:1px solid #C0CDD8;border-radius:4px;padding:4px 8px;font-size:11px;font-family:monospace;background:#FFF;color:#1D2D3E;outline:none;box-sizing:border-box;" />`
                            }
                          </td>
                          <td style="padding:3px 6px;text-align:center;white-space:nowrap;">
                            <button type="button" data-toggle-excl-col="${this._esc(col)}" title="${isExcl ? 'Include in DIS' : 'Exclude from DIS'}"
                              style="background:none;border:1px solid ${isExcl ? '#B3D4F0' : '#DDE3E9'};border-radius:3px;cursor:pointer;padding:2px 5px;font-size:10px;color:${isExcl ? '#005CB9' : '#556B82'};line-height:1;white-space:nowrap;">${isExcl ? '+ Include' : '⊘ Excl.'}</button>
                            ${val || isExcl ? `<button type="button" data-clear-col="${this._esc(col)}" title="Clear mapping/exclusion" style="background:none;border:1px solid #FFBDBC;border-radius:3px;cursor:pointer;padding:2px 5px;font-size:10px;color:#BB0000;margin-left:3px;line-height:1;">✕</button>` : ''}
                          </td>
                        </tr>`;
                      }).join('')}
                    </tbody>
                  </table>
                  <div style="padding:7px 10px;display:flex;align-items:center;gap:8px;border-top:1px solid #D9E0E6;background:#F0F4F8;">
                    <span style="font-size:10px;color:#556B82;">Leave blank = use file column name as-is in CSV header.</span>
                    <div style="margin-left:auto;display:flex;gap:8px;">
                      <button id="autoMapAllBtn" class="btn btn-secondary" type="button" style="font-size:11px;padding:4px 12px;white-space:nowrap;" title="Apply default aliases: ID→CAPEX_ITEM, H1→AMOUNT, DESCRIPTION→excluded">⚡ Defaults</button>
                      <button id="applyMappingBtn" class="btn btn-primary" type="button" style="font-size:11px;padding:4px 12px;white-space:nowrap;">💾 Apply</button>
                    </div>
                  </div>
                </div>` : ''}
              </div>`;
            })()}
            <div style="width:100%;display:flex;align-items:flex-end;gap:14px;flex-wrap:wrap;padding-top:10px;">
              ${this._targetVersion && this._targetDate
                ? (this._sacModelId
                    ? '<span class="sac-target-badge" style="background:#E6F9EC;color:#107E3E;border:1px solid #A3E6BF;padding:5px 14px;border-radius:20px;font-size:11px;font-weight:700;">✅ ' + this._esc(this._targetVersion) + ' · ' + this._esc(this._targetDate) + ' → ' + this._esc(this._sacModelId) + '</span>'
                    : '<span class="sac-target-badge" style="background:#E6F9EC;color:#107E3E;border:1px solid #A3E6BF;padding:5px 14px;border-radius:20px;font-size:11px;font-weight:700;">✅ ' + this._esc(this._targetVersion) + ' · ' + this._esc(this._targetDate) + ' <span style=\'color:#B45309\'>(no Model ID — event only)</span></span>'
                  )
                : '<span class="sac-target-badge" style="background:#FFF8E6;color:#B45309;border:1px solid #FCD34D;padding:5px 14px;border-radius:20px;font-size:11px;font-weight:700;">⚠️ Set Version and Period before synchronizing</span>'
              }
            </div>
          </div>

          ${this._step === 1 ? `
            ${this._renderFormatConfigBar(false)}
            <div class="drop-zone" id="dropZone">
              <div class="upload-icon-circle">☁️</div>
              <h3 style="margin:0;color:#1D2D3E;font-size:16px;">📥 Drag & drop two or more planning files here</h3>
              <p style="margin:0;color:#556B82;font-size:12px;max-width:560px;">Support for multiple workbooks, individual sheet selection, CSV/TXT delimiters, and scoped validation rules with semaphores.</p>
              <div style="margin-top:8px;">
                <label class="file-label-btn" for="fileInput">📂 Browse & Select Files</label>
                <input type="file" id="fileInput" multiple accept=".xlsx, .xls, .xlsm, .csv, .txt" ${!this._xlsxReady ? 'disabled' : ''} style="display:none;" />
              </div>
              <div style="margin-top:6px;">
                <button class="btn btn-ghost" id="downloadTemplateBtn" type="button" ${!this._xlsxReady ? 'disabled' : ''}>📥 Download Official Planning Template (.xlsx)</button>
              </div>
            </div>
          ` : ''}

          ${this._step === 2 ? `
            <div>
              ${this._renderFormatConfigBar(true)}
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:8px;">
                <div>
                  <h3 style="margin:0;color:#1D2D3E;">📚 Loaded Workbooks & Sheet Selector (${this._filesQueue.length} file(s)) — Mode: <span style="color:#005CB9;">${this._loadStrategy}</span></h3>
                  <span style="font-size:11px;color:#556B82;">Check or uncheck the sheets inside each workbook that you want to include in the consolidation:</span>
                </div>
                <div style="display:flex;gap:8px;">
                  <label class="btn" for="fileInput" style="cursor:pointer;">➕ Add More Files<input type="file" id="fileInput" multiple accept=".xlsx, .xls, .xlsm, .csv, .txt" style="display:none;" /></label>
                  ${this._filesQueue.length > 0 ? '<button class="btn btn-danger" id="clearAllFilesBtn" type="button">🗑️ Remove All Files</button>' : ''}
                </div>
              </div>

              <div style="margin-bottom:20px;">
                ${this._filesQueue.map((item, fIdx) => {
                  const activeSheetCount = (item.sheets || []).filter(s => s.selected).length;
                  const activeRowCount = (item.sheets || []).filter(s => s.selected).reduce((acc, s) => acc + s.rows.length, 0);
                  return `
                    <div class="file-card-item">
                      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
                        <div>
                          <div style="font-weight:800;color:#0064D9;font-size:13px;">📄 ${this._esc(item.file.name)} <span style="background:#EBF5FF;color:#005CB9;font-size:10px;padding:2px 6px;border-radius:4px;margin-left:6px;">${this._esc(item.ext)}</span></div>
                          <div style="font-size:11px;color:#556B82;margin-top:2px;"><strong>${activeSheetCount}</strong> of ${item.sheetCount} sheet(s) selected • <strong>${activeRowCount}</strong> active planning rows</div>
                        </div>
                        <div style="display:flex;align-items:center;gap:8px;">
                          <input type="text" class="input-std file-comment-input" style="width:250px;" data-index="${fIdx}" placeholder="💬 Business audit comment..." value="${this._esc(item.comment || '')}" />
                          <button class="btn btn-danger remove-file-btn" data-index="${fIdx}" type="button" style="padding:6px 12px;">✕ Remove</button>
                        </div>
                      </div>
                      <div style="margin-top:10px;padding-top:10px;border-top:1px dashed #D9E0E6;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">
                        <div style="display:flex;align-items:center;flex-wrap:wrap;gap:6px;">
                          <span style="font-size:11px;font-weight:700;color:#1D2D3E;margin-right:4px;">📑 Sheets:</span>
                          ${(item.sheets || []).map((sh, sIdx) => '<label class="sheet-pill-chk ' + (sh.selected ? 'sheet-active' : '') + '"><input type="checkbox" class="sheet-toggle-chk" data-fidx="' + fIdx + '" data-sidx="' + sIdx + '" ' + (sh.selected ? 'checked' : '') + ' style="margin:0;" /><span>' + this._esc(sh.name) + ' <strong>(' + sh.rows.length + ')</strong></span></label>').join('')}
                        </div>
                        <div style="display:flex;gap:4px;">
                          <button class="icon-btn select-all-sheets-btn" data-fidx="${fIdx}" data-mode="all" type="button">☑ Select All</button>
                          <button class="icon-btn select-all-sheets-btn" data-fidx="${fIdx}" data-mode="none" type="button">☐ None</button>
                        </div>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>

              <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;">
                <div style="background:#FFFFFF;border:1px solid #D9E0E6;border-radius:8px;padding:16px;">
                  <div style="font-weight:700;color:#1D2D3E;margin-bottom:10px;">🧱 Active Model Columns (Required Schema):</div>
                  <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px;">
                    ${this._requiredColumns.map(c => '<span class="col-pill">' + this._esc(c) + (c !== 'ID' ? '<button class="remove-col-btn" data-col="' + this._esc(c) + '" title="Remove column">✕</button>' : '') + '</span>').join('')}
                  </div>
                  ${this._showAddColModal ? '<div style="display:flex;gap:8px;align-items:center;"><input type="text" id="newColInput" class="input-std" placeholder="COLUMN_NAME" /><button class="btn" id="confirmAddColBtn" type="button">Save</button><button class="btn btn-ghost" id="cancelAddColBtn" type="button">Cancel</button></div>' : '<button class="btn btn-ghost" id="openAddColBtn" type="button">➕ Add Mandatory Column</button>'}
                </div>

                <div style="background:#FFFFFF;border:1px solid #D9E0E6;border-radius:8px;padding:16px;">
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                    <div style="font-weight:700;color:#1D2D3E;">🚦 Active Rules, Semaphores & Scopes (${activeRulesCount}):</div>
                    <div style="display:flex;gap:6px;">
                      <button class="btn btn-ghost" id="toggleInlineRuleBtn" type="button" style="padding:4px 10px;font-size:11px;">${this._showInlineRuleCreator ? 'Close Form' : '➕ New Rule'}</button>
                      <button class="btn btn-ghost" id="goToRulesTabBtn" type="button" style="padding:4px 10px;font-size:11px;">⚙️ Rules Manager →</button>
                    </div>
                  </div>
                  <div style="display:flex;flex-wrap:wrap;gap:6px;">
                    ${this._validationRules.map(r => '<span style="display:inline-flex;align-items:center;gap:6px;background:#F8FAFC;border:1px solid #D9E0E6;padding:4px 8px;border-radius:6px;font-size:11px;font-weight:600;"><input type="checkbox" class="toggle-rule-chk" data-rule-id="' + this._esc(r.id) + '" ' + (r.active ? 'checked' : '') + ' style="margin:0;" />' + this._renderSemaphoreDot(r.semaphore || 'RED') + '<strong>' + this._esc(r.col) + '</strong> [' + this._esc(r.scopeFiles || 'ALL') + ']<button class="remove-col-btn delete-rule-btn" data-rule-id="' + this._esc(r.id) + '">✕</button></span>').join('')}
                  </div>
                </div>
              </div>
              ${this._showInlineRuleCreator ? this._renderRuleCreatorForm() : ''}
            </div>
            <div class="wizard-footer">
              <button class="btn btn-ghost" id="prevStepBtn" type="button">← Back</button>
              <button class="btn" id="nextStep3Btn" type="button">✨ Validate & Edit ${totalRows} Rows →</button>
            </div>
          ` : ''}

          ${this._step === 3 ? `
            <div>
              <div class="metrics-bar">
                <div class="metric-box"><div class="metric-title">🔄 Strategy & Signal</div><div class="metric-val" style="font-size:12px;color:#0064D9;display:flex;align-items:center;margin-top:3px;">${this._renderSemaphoreDot(globalSemaphore)} ${this._loadStrategy} • ${globalSemaphoreText}</div></div>
                <div class="metric-box kpi-ok"><div class="metric-title">🟢 Clean Rows</div><div class="metric-val" style="color:#107E3E;">${stats.cleanRows}</div></div>
                <div class="metric-box kpi-err"><div class="metric-title">🔴 Blocking</div><div class="metric-val" style="color:#BB0000;">${stats.blockingRows}</div></div>
                <div class="metric-box kpi-prev"><div class="metric-title">🟡 Preventive</div><div class="metric-val" style="color:#E9730C;">${stats.preventiveRows}</div></div>
                <div class="metric-box kpi-chk"><div class="metric-title">🟣 Check</div><div class="metric-val" style="color:#6D28D9;">${stats.checkRows}</div></div>
                <div class="metric-box"><div class="metric-title">🔵 Info</div><div class="metric-val" style="color:#0070F2;">${stats.infoRows}</div></div>
              </div>

              <div class="dist-bar"><div class="dist-ok" style="width:${validPercent}%;"></div></div>

              <div class="toolbar-box">
                <div style="display:flex;align-items:center;gap:8px;"><span style="font-weight:700;font-size:12px;">🔍 Quick Search:</span><input type="text" id="searchInput" class="input-std" style="width:190px;" placeholder="Filter by ID, text, sheet..." value="${this._esc(this._searchQuery)}" /></div>
                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                  <span style="font-weight:700;font-size:12px;">⚡ Bulk Fill:</span>
                  <select id="bulkColSelect" class="input-std">${this._requiredColumns.map(c => '<option value="' + this._esc(c) + '" ' + (this._bulkCol === c ? 'selected' : '') + '>' + this._esc(c) + '</option>').join('')}</select>
                  <input type="text" id="bulkValInput" class="input-std" style="width:110px;" placeholder="Value (e.g. 1000)" value="${this._esc(this._bulkVal)}" />
                  <button class="btn btn-ghost" id="applyBulkEmptyBtn" type="button" style="padding:5px 10px;font-size:11px;">Fill Empty</button>
                  <button class="btn btn-ghost" id="applyBulkAllBtn" type="button" style="padding:5px 10px;font-size:11px;">Overwrite Visible</button>
                </div>
              </div>

              ${this._showAddColModal ? '<div class="toolbar-box" style="justify-content:flex-start;"><span style="font-weight:700;">🧱 Column Name:</span><input type="text" id="newColInput" class="input-std" placeholder="E.g. CURRENCY" /><button class="btn" id="confirmAddColBtn" type="button">Add Column</button><button class="btn btn-ghost" id="cancelAddColBtn" type="button">Cancel</button></div>' : ''}
              ${this._showInlineRuleCreator ? this._renderRuleCreatorForm() : ''}

              <div class="chips-row">
                <div class="chips-left">
                  <div class="chip chip-all ${this._issueFilter === 'all' ? 'active-chip' : ''}" data-filter="all">📋 All (${totalRows})</div>
                  <div class="chip chip-ok ${this._issueFilter === 'correct' ? 'active-chip' : ''}" data-filter="correct">🟢 Clean (${stats.cleanRows})</div>
                  <div class="chip chip-err ${this._issueFilter === 'BLOCKING' ? 'active-chip' : ''}" data-filter="BLOCKING">🔴 Blocking (${stats.blockingRows})</div>
                  <div class="chip chip-prev ${this._issueFilter === 'PREVENTIVE' ? 'active-chip' : ''}" data-filter="PREVENTIVE">🟡 Preventive (${stats.preventiveRows})</div>
                  <div class="chip chip-chk ${this._issueFilter === 'CHECK' ? 'active-chip' : ''}" data-filter="CHECK">🟣 Check (${stats.checkRows})</div>
                  <div class="chip chip-info ${this._issueFilter === 'INFO' ? 'active-chip' : ''}" data-filter="INFO">🔵 Info (${stats.infoRows})</div>
                </div>
                <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
                  ${stats.fixableCells > 0 ? '<button class="btn btn-success" id="autoFixAllBtn" type="button" style="font-size:11px;padding:6px 12px;">✨ Auto-Fix All (' + stats.fixableCells + ')</button>' : ''}
                  <button class="btn btn-ghost" id="addRowBtn" type="button" style="font-size:11px;padding:6px 12px;">➕ Add Row</button>
                  <button class="btn btn-ghost" id="openAddColBtn" type="button" style="font-size:11px;padding:6px 12px;">🧱 Add Column</button>
                  <button class="btn btn-ghost" id="toggleInlineRuleBtn" type="button" style="font-size:11px;padding:6px 12px;">⚙️ + Rule</button>
                  <button class="btn btn-ghost" id="exportCleanBtn" type="button" style="font-size:11px;padding:6px 12px;">📤 Export (.xlsx)</button>
                  ${(stats.blockingRows + stats.preventiveRows + stats.checkRows + stats.infoRows) > 0 ? '<button class="btn btn-danger" id="downloadLogBtn" type="button" style="font-size:11px;padding:6px 12px;">📥 Alerts Log (.csv)</button>' : ''}
                </div>
              </div>

              <div class="tbl-wrap">
                <table>
                  <thead>
                    <tr>
                      <th style="width:28px;">#</th>
                      <th style="width:76px;text-align:center;">🛠️ Actions</th>
                      <th>📂 Source Workbook & Sheet</th>
                      ${this._requiredColumns.map(h => '<th><div class="th-content"><span>' + this._esc(h) + '</span><button class="remove-col-btn" data-col="' + this._esc(h) + '">✕</button></div></th>').join('')}
                    </tr>
                  </thead>
                  <tbody>
                    ${filteredRows.map(({ row, origIdx }) => `
                      <tr>
                        <td style="color:#556B82;font-size:11px;font-weight:600;">${row._rowNum}</td>
                        <td><div class="row-actions"><button class="icon-btn dup-row-btn" data-orig-idx="${origIdx}" title="Clone row" type="button">⧉</button><button class="icon-btn icon-btn-del remove-row-btn" data-orig-idx="${origIdx}" title="Delete row" type="button">✕</button></div></td>
                        <td style="font-size:11px;color:#0064D9;font-weight:700;">${this._esc(row._sourceFile)}</td>
                        ${this._requiredColumns.map(col => {
                          const cellAlerts = (row._alerts && row._alerts[col]) || [];
                          const editedInfo = row._editedCols && row._editedCols[col];
                          let topSev = '';
                          if (cellAlerts.some(a => a.severity === 'BLOCKING')) topSev = 'BLOCKING';
                          else if (cellAlerts.some(a => a.severity === 'PREVENTIVE')) topSev = 'PREVENTIVE';
                          else if (cellAlerts.some(a => a.severity === 'CHECK')) topSev = 'CHECK';
                          else if (cellAlerts.some(a => a.severity === 'INFO')) topSev = 'INFO';
                          return '<td class="' + (topSev ? 'cell-sev-' + topSev : '') + '" style="' + (!topSev && editedInfo ? 'background:#FFFBEB;' : '') + '">' +
                            '<span class="editable-cell" contenteditable="true" data-orig-idx="' + origIdx + '" data-col="' + this._esc(col) + '">' + this._esc(row[col] ?? '') + '</span>' +
                            cellAlerts.map(a => '<div class="alert-line alert-line-' + a.severity + '"><span>' + this._renderSemaphoreDot(a.semaphore) + ' ' + this._esc(a.msg) + '</span><span style="display:inline-flex;gap:3px;">' + (a.autoFix ? '<button class="mini-fix-btn cell-autofix-btn" data-orig-idx="' + origIdx + '" data-col="' + this._esc(col) + '" data-rule-id="' + this._esc(a.ruleId) + '" type="button">✨ Fix</button>' : '') + ((a.severity === 'CHECK' || a.severity === 'PREVENTIVE') ? '<button class="mini-chk-btn cell-check-ok-btn" data-orig-idx="' + origIdx + '" data-col="' + this._esc(col) + '" data-rule-id="' + this._esc(a.ruleId) + '" type="button">✓ OK</button>' : '') + '</span></div>').join('') +
                            (cellAlerts.length === 0 && editedInfo ? '<span style="display:block;font-size:9px;color:#B45309;font-weight:600;margin-top:2px;">✎ Edited (was: ' + this._esc(editedInfo.from || 'Blank') + ')</span>' : '') +
                            (function() { const ci = row._convLog && row._convLog[col]; return (!editedInfo && ci) ? '<span style="display:block;font-size:9px;color:#0064D9;font-weight:600;margin-top:2px;">🔄 ' + ci.mode + ': ' + ci.from + '</span>' : ''; })() +
                            '</td>';
                        }).join('')}
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            </div>
            <div class="wizard-footer">
              <button class="btn btn-ghost" id="prevStepBtn" type="button">← Back</button>
              <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;">
                ${stats.blockingRows === 0 && (stats.preventiveRows > 0 || stats.checkRows > 0) ? '<label style="display:flex;align-items:center;gap:6px;background:#FFF8E6;border:1px solid #FCD34D;color:#B45309;padding:6px 12px;border-radius:6px;font-size:11px;font-weight:700;cursor:pointer;"><input type="checkbox" id="ackNonBlockingChk" ' + (this._acknowledgeNonBlocking ? 'checked' : '') + ' style="margin:0;" /><span>Confirm review of ' + stats.preventiveRows + ' preventive and ' + stats.checkRows + ' check alerts</span></label>' : ''}
                <button class="btn btn-ghost" id="exitBtn" type="button">🔄 Reset Queue</button>
                <button class="btn" id="finishBtn" type="button" ${stats.blockingRows > 0 ? 'style="opacity:0.55;"' : ''}>🚀 Consolidate & Synchronize with SAC (${this._loadStrategy})</button>
              </div>
            </div>
          ` : ''}
        </div>

        <div id="transformTab" class="tab-content" style="display:${this._activeTab === 'transformTab' ? 'block' : 'none'};">
          ${this._renderTransformConvertTab()}
        </div>

        <div id="rulesTab" class="tab-content" style="display:${this._activeTab === 'rulesTab' ? 'block' : 'none'};">
          ${this._renderValidationRulesTab()}
        </div>

        <div id="monitorTab" class="tab-content" style="display:${this._activeTab === 'monitorTab' ? 'block' : 'none'};">
          ${this._renderAuditMonitor()}
        </div>

      <!-- Joule slide panel (triggered from header button) -->
      <div id="jouPanel" style="position:absolute;top:0;right:0;width:360px;height:100%;background:#fff;border-left:1px solid #E8ECF0;box-shadow:-4px 0 24px rgba(0,0,0,.12);transform:${this._jouPanelOpen ? 'translateX(0)' : 'translateX(100%)'};transition:transform .28s cubic-bezier(.4,0,.2,1);z-index:99;display:flex;flex-direction:column;overflow:hidden;">
        ${this._renderJoulePanel()}
      </div>
      </div>
    `;


    this._bindEvents();

    // ── Transform & Convert handlers ──────────────────────────────────────────
    const shadow = this._shadow;
    const runTransformBtn = shadow.getElementById('runTransformBtn');
    if (runTransformBtn) {
      runTransformBtn.addEventListener('click', () => {
        this._applyTransformAndConvert();
        this._validateRows();
        this._notify('Transform & Convert applied to ' + this._rows.length + ' row(s).', 'success');
      });
    }

    shadow.querySelectorAll('.trf-src-sel').forEach(sel => {
      sel.addEventListener('change', (e) => {
        const dim = e.target.dataset.dim;
        if (!this._transformMap[dim]) this._transformMap[dim] = {};
        this._transformMap[dim].source = e.target.value;
        this._saveTransformMap();
      });
    });

    shadow.querySelectorAll('.trf-fixed-inp').forEach(inp => {
      inp.addEventListener('input', (e) => {
        const dim = e.target.dataset.dim;
        if (!this._transformMap[dim]) this._transformMap[dim] = {};
        this._transformMap[dim].fixed = e.target.value;
        this._saveTransformMap();
      });
    });

    shadow.querySelectorAll('.conv-dim-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        this._convTabActiveCol = e.currentTarget.dataset.dim;
        this._render();
      });
    });

    shadow.querySelectorAll('.conv-fallback-sel').forEach(sel => {
      sel.addEventListener('change', (e) => {
        const dim = e.target.dataset.dim;
        this._convTables[dim + '__fallback'] = e.target.value;
        this._saveConvTables();
        this._render();
      });
    });

    shadow.querySelectorAll('.conv-default-inp').forEach(inp => {
      inp.addEventListener('input', (e) => {
        const dim = e.target.dataset.dim;
        this._convTables[dim + '__default'] = e.target.value;
        this._saveConvTables();
      });
    });

    // Inline rule field editing
    shadow.querySelectorAll('.conv-rule-mode, .conv-rule-src, .conv-rule-tgt, .conv-rule-start, .conv-rule-end').forEach(inp => {
      inp.addEventListener('change', (e) => {
        const dim  = e.target.dataset.dim;
        const rIdx = parseInt(e.target.dataset.ridx, 10);
        if (!this._convTables[dim] || !this._convTables[dim][rIdx]) return;
        const rule = this._convTables[dim][rIdx];
        const cl   = [...e.target.classList];
        if (cl.includes('conv-rule-mode'))  { rule.mode   = e.target.value; }
        if (cl.includes('conv-rule-src'))   { rule.source = e.target.value; }
        if (cl.includes('conv-rule-tgt'))   { rule.target = e.target.value; }
        if (cl.includes('conv-rule-start')) { rule.sliceStart = e.target.value !== '' ? Number(e.target.value) : undefined; }
        if (cl.includes('conv-rule-end'))   { rule.sliceEnd   = e.target.value !== '' ? Number(e.target.value) : undefined; }
        this._saveConvTables();
        this._render();
      });
    });

    shadow.querySelectorAll('.conv-del-rule-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const dim  = e.currentTarget.dataset.dim;
        const rIdx = parseInt(e.currentTarget.dataset.ridx, 10);
        if (this._convTables[dim]) {
          this._convTables[dim].splice(rIdx, 1);
          this._saveConvTables();
          this._render();
        }
      });
    });

    const addConvRuleBtn = shadow.getElementById('addConvRuleBtn');
    if (addConvRuleBtn) {
      addConvRuleBtn.addEventListener('click', () => {
        const dim      = addConvRuleBtn.dataset.dim;
        const mode     = (shadow.getElementById('newConvMode')?.value  || 'EXACT').toUpperCase();
        const src      = (shadow.getElementById('newConvSrc')?.value   || '').trim();
        const tgt      = (shadow.getElementById('newConvTgt')?.value   || '').trim();
        const startVal = shadow.getElementById('newConvStart')?.value  || '';
        const endVal   = shadow.getElementById('newConvEnd')?.value    || '';
        if (!this._convTables[dim]) this._convTables[dim] = [];
        const newRule = { mode, source: src, target: tgt };
        if (mode === 'SLICE') {
          if (startVal !== '') newRule.sliceStart = Number(startVal);
          if (endVal   !== '') newRule.sliceEnd   = Number(endVal);
        }
        this._convTables[dim].push(newRule);
        this._saveConvTables();
        this._notify('Rule added for ' + dim + '.', 'success');
      });
    }

    const convImportBtn  = shadow.getElementById('convImportBtn');
    const convFileInput  = shadow.getElementById('convFileInput');
    if (convImportBtn && convFileInput) {
      convImportBtn.addEventListener('click',  () => convFileInput.click());
      convFileInput.addEventListener('change', (e) => {
        if (e.target.files && e.target.files[0]) {
          this._importConversionFile(e.target.files[0]);
          e.target.value = '';
        }
      });
    }

  }
}

if (!customElements.get('custom-excel-uploader-pro')) {
  customElements.define('custom-excel-uploader-pro', ExcelUploaderPro);
}
} // end double-load guard