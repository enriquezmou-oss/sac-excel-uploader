# Changelog — Excel Planning Uploader Pro

All notable changes to this project are documented here.
Format: **[version] — date — summary**

---

## [3.19.3] — 2026-12-17

### Patch · 6 bug fixes + 6 mejoras de calidad

#### 🐛 Bugs corregidos

- **B1 — Builder Panel no registrado** — `webcomponent.json` ahora incluye la entrada `"kind": "builder"` apuntando a `excel-uploader-builder.js`. Sin esta entrada SAC Application Builder nunca cargaba el panel de configuración personalizado.
- **B2 — Builder desconectado del widget** — Añadidos setters en el widget principal para las propiedades que el builder emite vía `propertiesChanged`: `requiredColumns`, `expectedSheetName`, `uniqueKeyColumns`, `numericColumns`, `periodColumns`, `pageSize`, `strictColumns`, `strictOrder`, `allowPartialUpload`, `allowUserRules`. SAC ya puede propagar los cambios del builder al widget en tiempo de diseño.
- **B3 — Joule nunca veía las transformaciones configuradas** — `_jouBuildContext()` usaba propiedades inexistentes (`m.prefix`, `m.suffix`, `m.uppercase`…) para detectar transformaciones. El `_transformMap` solo almacena `{fixed, source}`. Corregido usando el mismo check que `_renderTransformConvertTab()`.
- **B4 — Números enteros EU con miles no se convertían** — El regex `/^-?\d{1,3}(\.\d{3})*(,\d+)$/` exigía parte decimal. Valores como `1.234` (EU = 1234) no pasaban. Ahora `(,\d*)?` hace la parte decimal opcional; además `.replace(',', '.')` cambiado a `.replace(/,/g, '.')`.
- **B5 — CSRF fetch sin comprobación de status** — `_callDISApi()` usaba el token aunque el GET de CSRF devolviera 401/403. Ahora lanza un error descriptivo inmediato ("CSRF fetch HTTP 401 — No DIS permissions").
- **B6 — Panel Joule bloqueado en "pensando…" tras error OAuth2** — `_aiGetToken()`: `resp.json()` sin `try/catch` lanzaba `SyntaxError` si XSUAA devolvía HTML. El flag `_jouLoading` quedaba `true` y el panel se bloqueaba. Añadido `.catch()` con mensaje claro; también verificación de que `access_token` existe en la respuesta.

#### ✨ Mejoras de calidad

- **M1 — Eliminar side-effect en `_jouBuildContext()`** — `_validateRows()` se llamaba como efecto lateral dentro de un método de construcción de contexto. Reemplazado por `_getAlertStats()` directo (los alertas siempre están frescos tras cada mutación de datos).
- **M2 — `max_tokens` 1500 → 4096** — Cadenas de tool-use con múltiples acciones + texto de confirmación podían superar 1500 tokens. Claude truncaba silenciosamente.
- **M3 — Re-fetch CSRF en upload 403** — En tenants SAC de dos pasos (job `READY_FOR_DATA`), el token CSRF puede invalidarse entre la creación del job y la subida de datos. Si el upload devuelve 403, el widget obtiene un token nuevo y reintenta automáticamente.
- **M5 — Validación `aiServiceKey` inmediata** — El setter de `aiServiceKey` ahora detecta si el valor no es JSON válido y activa `_jouServiceKeyInvalid`. El panel Joule muestra un aviso ámbar antes del primer mensaje ("El JSON debe empezar por `{"clientid":`").
- **M6 — Setters `targetVersion` / `targetDate`** — Ahora son bidireccionales: los scripts SAC pueden establecer `ExcelUploaderPro_1.targetVersion = "Budget_2027"` directamente, sin que el usuario tenga que configurarlo dentro del widget.
- **webcomponent.json v3.19.3** — Añadidas 10 nuevas propiedades declaradas: `requiredColumns`, `expectedSheetName`, `uniqueKeyColumns`, `numericColumns`, `periodColumns`, `pageSize`, `strictColumns`, `strictOrder`, `allowPartialUpload`, `allowUserRules`.

---

## [3.19.0] — 2026-12-16

### Feature · Joule: Claude Sonnet 5.5 via SAP AI Core — formato Anthropic nativo

El deployment `d91e28ad2955c3aa` sirve **Claude Sonnet 5.5** con el formato Anthropic Bedrock, no OpenAI. El widget ahora usa el formato correcto.

#### Cambios técnicos
- Endpoint: `/v2/inference/deployments/{id}/invoke` (antes `/chat/completions`)
- Header: `AI-Resource-Group: default` (obligatorio)
- Request body: `{anthropic_version: "bedrock-2023-05-31", system, messages, tools, max_tokens}`
- `_jouTools()`: formato Anthropic `{name, description, input_schema}` — eliminado el wrapper `{type:"function", function:{...}}`
- Mensajes de tool use: `tool_use` en `content[]` del assistant, `tool_result` en `content[]` del user
- `getApiMessages()`: descarta historial hasta encontrar `role:'user'` con content string
- Rendering: salta mensajes con `content` array (tool_use/tool_result internos)

---

## [3.18.0] — 2026-12-16

### Feature · Joule: SAP BTP AI Core — 2 propiedades, OAuth2 automático

#### Configuración simplificada
Joule abandona Groq y se integra con **SAP BTP AI Core** mediante solo **2 propiedades** en SAC Builder:

| Propiedad | Qué pegar |
|-----------|-----------|
| `aiServiceKey` | El JSON completo de la Service Key de BTP (campo `credentials` del binding) |
| `aiDeploymentId` | El Deployment ID del modelo en SAP AI Core |

El widget extrae automáticamente `clientid`, `clientsecret`, `url` (XSUAA) y `AI_API_URL` del JSON.

#### OAuth2 automático
- Token `client_credentials` se obtiene automáticamente al primer mensaje.
- Se cachea en memoria y se renueva 60 s antes de que expire.
- Setter de `aiServiceKey` invalida el token cacheado.

#### Endpoint
`{AI_API_URL}/v2/inference/deployments/{deploymentId}/chat/completions` — formato OpenAI-compatible, igual que antes.

#### Cambios en el widget
- Eliminada la propiedad `aiApiKey` (Groq). Sustituida por `aiServiceKey` + `aiDeploymentId`.
- Añadido método `_aiGetToken()` para el flujo OAuth2.
- Config banner actualizado: explica las 2 propiedades.
- Panel Joule: "Powered by SAP BTP AI Core".

---

## [3.17.1] — 2026-12-15

### Patch · 2 bug fixes

- **Tool orphaning en Joule** — `getApiMessages()` descartaba mensajes `role:'tool'` huérfanos al inicio del slice de historial (-20). Un corte a mitad de un par `assistant(tool_calls)→tool` causaba HTTP 400 permanente en Groq. Fix: descarta mensajes `tool` del principio del slice hasta encontrar un `user` o `assistant`.
- **Append mode — falso positivo** — `appendNoData` era `true` cuando `existingDataInfo` estaba configurado pero el modelo SAC tenía 0 filas para ese periodo/versión (rows = []). Fix: comprueba `=== null` en vez de `!rows?.length`, distinguiendo "bridge no conectado" de "modelo vacío".

---

## [3.17.0] — 2026-12-14

### Bug fix · Joule: migración a Groq — fix CORS bloqueante

#### 🔑 Problema raíz
- **NVIDIA NIM** (`integrate.api.nvidia.com`) **no envía cabeceras CORS** (`Access-Control-Allow-Origin`), por lo que el navegador bloqueaba silenciosamente cada llamada al API desde SAC. El error visible en Joule era "Failed to fetch".

#### ✅ Solución — Groq (Llama 3.3 70B)
- Joule migra a **Groq** (`api.groq.com`) con el modelo `qwen/qwen3.8-27b` (Qwen3).
- Groq envía `Access-Control-Allow-Origin: *` en las respuestas CORS → funciona desde el navegador SAC.
- Groq es **completamente gratuito** (registro en [console.groq.com](https://console.groq.com), sin tarjeta de crédito).
- Mismo formato OpenAI-compatible → cero cambios en la UX o en el comportamiento de las herramientas.
- La propiedad del widget sigue siendo `aiApiKey` (misma clave, diferente proveedor).
- Config banner actualizado: instrucciones y enlace a `console.groq.com`.
- Panel Joule: "Powered by Groq".

---

## [3.16.0] — 2026-12-14

### Feature release · Joule migrado a NVIDIA NIM (OpenAI-compatible)

#### 🤖 NVIDIA NIM — Mistral Large con function calling
- Joule migra de **Google Gemini** a **NVIDIA NIM** (`integrate.api.nvidia.com`) con el modelo `mistralai/mistral-large-4-1t-a52b`.
- API OpenAI-compatible: funciona con cualquier proveedor que implemente el estándar OpenAI Chat Completions (Groq, together.ai, etc.).
- Formato de mensajes actualizado a `{role:'user'|'assistant'|'tool', content}`.
- Tool use en formato OpenAI: `tools=[{type:'function',function:{...}}]`, `tool_calls` en la respuesta del assistant, mensajes `role:'tool'` para resultados.
- Propiedad renombrada: **`aiGeminiKey` → `aiApiKey`** en el widget y en `webcomponent.json`.
- Config banner actualizado: muestra `aiApiKey` y enlace a [build.nvidia.com](https://build.nvidia.com).
- Panel Joule: "Powered by NVIDIA NIM".

---

## [3.15.1] — 2026-12-14

### Patch · Joule: 3 mejoras de calidad

- **apply_autofixes stats reales** — ahora reporta cuántas celdas corrigió (`fixableCells` antes/después); antes devolvía siempre el mismo mensaje genérico.
- **History trimming** — `_jouSend()` envía a Gemini como máximo los últimos 20 mensajes para prevenir token overflow en conversaciones largas. El historial completo sigue visible en el panel.
- **Chips siempre visibles** — los chips contextuales de acción rápida permanecen en la barra inferior del panel en todo momento (antes desaparecían tras el primer mensaje).
- **Roadmap corregido** — entrada Joule en Q4 2026 actualizada de `v3.14.0` a `v3.14.0–v3.15.0` con mención a Gemini y botón en header.

---

## [3.15.0] — 2026-12-13

### Feature release · Joule en la cabecera + Gemini 2.0 Flash gratuito

#### 🤖 Google Gemini 2.0 Flash — cero configuración compleja
- Joule migra de **SAP BTP AI Core** (5 propiedades OAuth2) a **Google Gemini 2.0 Flash** — solo requiere la propiedad `aiGeminiKey` con una API key gratuita de [Google AI Studio](https://aistudio.google.com) (1500 req/día, 15 RPM gratis).
- Eliminada la capa de autenticación OAuth2 (`_aiGetToken`); el widget llama directamente a `generativelanguage.googleapis.com`.
- Eliminadas del manifest las propiedades `aiTokenUrl`, `aiClientId`, `aiClientSecret`, `aiDeploymentUrl`, `aiResourceGroup`.

#### 🎨 Botón Joule en la cabecera del widget
- El botón Joule ahora vive en la **cabecera oscura** del widget, junto a los botones "What's New" y "Help", con el logo SAP sun-rays en azul SAP.
- El botón cambia de estilo (highlight + borde azul) cuando el panel está abierto. Muestra "pensando…" durante las llamadas IA.
- Eliminado el FAB flotante `position:absolute` de la esquina inferior derecha.

#### 🔧 Adaptaciones internas a la API Gemini
- Formato de mensajes: `{role, parts:[{text}|{functionCall}|{functionResponse}]}` en vez del formato Anthropic.
- Tool definitions: `parameters` en vez de `input_schema`; envueltas en `function_declarations`.
- Herramientas `run_validation` y `apply_autofixes` incluyen parámetro `dummy` (Gemini no admite `properties: {}`).
- Texto del panel: "Powered by Gemini".

---

## [3.14.0] — 2026-12-13

### Feature release · Joule AI — panel flotante activo con Anthropic tool use

#### ✨ Joule como asistente activo omnipresente
- Joule deja de ser una 5ª pestaña y se convierte en un **panel deslizante desde la derecha**, disponible en todas las pestañas del widget sin interrumpir el flujo de trabajo.
- Nuevo **botón flotante ✨** (`position: absolute; bottom-right` del `main-card`, `z-index: 100`) que abre/cierra el panel desde cualquier pestaña.
- El panel es **overlay** sobre el contenido (`z-index: 99`); el widget sigue siendo funcional con el panel abierto.

#### 🛠️ Anthropic tool use — Joule que actúa
- **`_jouTools()`**: 10 herramientas definidas para la API Anthropic: `navigate_to_tab`, `add_validation_rule`, `delete_validation_rule`, `set_required_columns`, `set_import_method`, `set_target_version`, `set_target_date`, `run_validation`, `apply_autofixes`, `add_conversion_rule`.
- **`_jouExecuteTool(name, input)`**: ejecutor de acciones sobre el estado del widget; devuelve `{ok, summary}` por herramienta.
- **`_jouSend()`**: implementa el loop completo de tool use: primera respuesta AI → herramientas → `tool_results` → segunda respuesta con texto final.
- **Action confirmation cards**: tras cada acción, el último mensaje muestra tarjetas verdes (éxito) o ámbar (error) con el resumen.

#### 🔧 Chips contextuales por pestaña
- Cada pestaña muestra sugerencias de acciones rápidas cuando no hay mensajes: Wizard de carga, Reglas de validación, Transformaciones, Monitor de auditoría.

#### 🐛 Bugs críticos corregidos
- `_jouBuildContext()` usaba el valor de retorno de `_validateRows()` (que es `undefined`) para leer `.blockingRows` → `TypeError` en cada envío. Ahora usa `_getAlertStats()` correctamente.
- `_jouExecuteTool()` case `run_validation` tenía el mismo bug. Corregido.
- `_jouTools()` ahora usa columnas reales del fichero cargado (`this._rows`) como sugerencia al modelo en vez de solo las requeridas.

---

## [3.13.1] — 2026-12-12

### Bug fix · Joule AI — 3 errores en _jouBuildContext

- **`this._requiredCols`** → `this._requiredColumns`: el nombre del campo de instancia es `_requiredColumns` (con la s); `_requiredCols` era `undefined` y el contexto de Joule mostraba siempre "(ninguna)" en columnas requeridas.
- **`this._fileQueue`** → `this._filesQueue`: el campo de instancia es `_filesQueue` (con 's'); `_fileQueue` era `undefined` y el contador de ficheros era siempre 0 en el contexto.
- **`this._computeStats`** → `this._validateRows()`: `_computeStats` no existe como método; el método correcto que calcula `{blockingRows, preventiveRows, checkRows}` es `_validateRows()`. El contexto enviado a Joule ahora incluye el resumen de validación real.
- Roadmap actualizado: las 3 features de v3.13.0 (Append seguro, Persistencia por historia, Joule AI) marcadas como ✅ en Q4 2026. Los 2 items pendientes (DataAction automático, Delta automático) permanecen en Q1 2027.

---

## [3.13.0] — 2026-12-03

### Feature release · Persistencia por historia + Append seguro + Joule AI

#### 💾 Persistencia de configuración por historia SAC
- Añadidos `_storyId()` y `_storyKey()` — extraen el story ID del hash de la URL SAC (`#/story/storys.story/STORYID`) y lo usan como namespace para todos los keys de localStorage.
- `_storageGet`/`_storageSet` ahora escriben y leen bajo `story:{id}:{key}` cuando hay story ID detectado; sin story ID (Builder preview, iframe) se mantiene comportamiento previo con claves globales.
- **Migración automática**: si no existe aún el key namespaced pero sí el global, el valor se promueve al namespace del story en la primera lectura — ninguna configuración existente se pierde.

#### 📌 Append seguro sin existingDataInfo
- El modal de confirmación de Append ahora detecta si `existingDataInfo` no fue proporcionado por la historia SAC.
- Cuando se cumple la condición (`_importMethod === 'append'` y sin `existingDataInfo.rows`), muestra un banner ámbar prominente: advertencia de que DIS puede reemplazar filas existentes silenciosamente y cómo corregirlo.
- El flujo de carga no cambia — la decisión final queda en el usuario.

#### 🤖 Joule AI — nueva 5ª pestaña
- Nueva pestaña **✨ Joule** en la barra de navegación.
- Interfaz de chat completa: burbujas de usuario (azul SAP) y Joule (gris claro), skeleton loader durante la respuesta, renderizado básico de Markdown.
- 4 quick-action chips (solo visibles antes del primer mensaje si hay filas cargadas): 📊 Analiza el fichero · 🚦 Explica los errores · 💡 Recomienda columnas · 🔍 Detecta anomalías.
- Input con soporte Enter/Shift+Enter; botón "Nueva conversación" para resetear el chat.
- **Backend**: SAP BTP AI Core — OAuth2 client credentials → Anthropic Messages API (`bedrock-2023-05-31`), token cacheado en sessionStorage.
- **5 nuevas Builder properties**: `aiTokenUrl`, `aiClientId`, `aiClientSecret`, `aiDeploymentUrl`, `aiResourceGroup`.
- **Sin credenciales configuradas**: la pestaña muestra un banner de onboarding con instrucciones del Builder.
- Joule responde en el idioma de la pregunta. El contexto enviado incluye: modelo SAC, ficheros cargados, columnas, columnas requeridas, modo de carga, versión/periodo, resumen de validación y muestra de 5 filas.

---

## [3.12.6] — 2026-12-03

### Code cleanup · Remove remaining diagnostic console calls

- **Removed `console.log` in `_resolveDISModelId`** — diagnostic "resolved X → GUID" call removed; resolution is tracked by `_sacDISModelId` state.
- **Removed `console.warn` + `console.log` in `_pollJobStatus`** — HTTP error warn on failed poll attempt and per-attempt status log removed. Silent retry is correct behaviour; job failure is surfaced by thrown `Error` on `failStatuses`.
- Zero functional changes — strictly noise removal.

---

## [3.12.5] — 2026-12-02

### Code cleanup · Remove diagnostic console.log noise

- **Removed all development-time `console.log` statements** from three DIS API methods: `_fetchModelDimensions` (5 calls), `_discoverTenantUUID` (4 calls), and `_callDISApi` (10 calls). These were added during development and are not appropriate in a production widget.
- **Removed unused `label` variable** in `_callDISApi` data-upload loop — it was declared but only referenced in a `console.log` that was removed.
- **Fixed double blank line** at `topPublishBtn` event block boundary (cosmetic, left by v3.12.4 dead code removal).
- No bug fixes in this release — cleanup only.

---

## [3.12.4] — 2026-12-02

### Dead code removal · Full audit pass

- **Removed stale header comment** — the file-top JSDoc block contained "Improvements in v2.1.0" and "Improvements in v2.2.0" notes that belonged to ancient versions and were fully superseded by the CHANGELOG.
- **Removed dead CSS** — 8 CSS rules (`.strategy-toggle-group`, `.strategy-btn`, `.strategy-btn:hover`, `.strategy-btn.active`, `.strategy-btn-title`, `.strategy-btn.active .strategy-btn-title`, `.strategy-btn-sub`, `.strategy-btn.active .strategy-btn-sub`) were defined but never referenced in any rendered HTML. The Full/Delta toggle UI was removed in v3.9.5.
- **Removed dead event listener** — `shadow.querySelectorAll('.strategy-btn').forEach(...)` in `_bindEvents()` was attaching click handlers to elements that are never rendered. The `_loadStrategy` property is hardcoded to `'FULL'` in the constructor and was never changed at runtime.
- No bug fixes in this release — the full code audit confirmed all existing code is correct after the 5 bug fixes in v3.12.3.

---

## [3.12.3] — 2026-11-30

### Fix: 5 product bugs · Header + topSyncBtn polish

- **Fix Bug 1 — `_evalAssistedCode` null sentinel** — `!this._compiledRules[key]` could not distinguish "key missing" from "key compiled to null (error)". Replaced with `!(key in this._compiledRules)` guard and explicit `=== null` check so a rule that produced a compile-time error is never recompiled on every validation pass.
- **Fix Bug 2 — model picker active-model sort** — comparison was `(a.name || a.id) === curId`; since `a.name` is a human-readable label it never matched the technical ID. Fixed to `a.id === curId`.
- **Fix Bug 3 — Shadow DOM blur** — `document.activeElement.blur()` was a no-op inside Shadow DOM (returns the shadow host, not the focused inner element). Now uses `this._shadow.activeElement.blur()` first, with `document.activeElement` as fallback.
- **Fix Bug 4 — `_saveHistory()` memory leak** — `this._history` was trimmed only when serialising, so the in-memory array could grow without bound. Now trimmed in-place with `this._history = this._history.slice(0, 30)` before the serialise loop.
- **Fix Bug 5 — model picker stays open on fetch error** — the `catch` block of `_fetchSacModels` now sets `this._showModelPicker = false`, so the picker closes on network error instead of remaining open with an empty list.
- **Polish** — file header comment aligned to `Version: 3.12.3`; `_isLoading` guard moved to the top of the topSyncBtn handler (before any re-render) so a double-click during an active upload is rejected immediately.

---

## [3.12.2] — 2026-11-26

### 🔄 Refresh button in quick-action bar · Roadmap updated

- **Refresh button** — `🔄 Refresh` added to the quick-action bar, always enabled regardless of row count. Fires the `dataReady` SAC event to trigger `Table_1.getDataSource().refreshData()` without uploading new data. Connect `ExcelUploaderPro_1 → onDataReady` to `Table_1.getDataSource().refreshData()` in the story to wire it up.
- **Roadmap** — Q4 2026 marked complete (localStorage trimming, top bar, shadow DOM keyboard fix added). Q1 2027 refreshed (Append safe mode, config persistence). Q2 2027 adds dry-run simulation mode.

---

## [3.12.1] — 2026-11-26

### Fix: model picker keyboard navigation + topSyncBtn double-trigger guard

- **Fix: Shadow DOM keyboard navigation** — `document.activeElement` returns the shadow host for all elements inside a Shadow DOM, so ↑↓/Enter were navigating blind. Changed to `shadow.activeElement` so Arrow and Enter correctly detect the focused `.sac-model-pick-row`.
- **Fix: topSyncBtn double-trigger** — the deferred `finishBtn.click()` inside the 60 ms `setTimeout` now checks `this._isLoading` before firing to prevent a second upload if the first is still running when the timeout expires.

---

## [3.12.0] — 2026-11-26

### Quick action bar: 🚀 Sync, 📢 Publish and status strip at the top

- **Quick-action bar** — a persistent strip between the header and nav tabs, visible on all tabs and at all wizard steps.
- **🚀 Sync to SAC** — runs all pre-flight checks (version, period, blocking alerts, row count) and triggers the DIS upload in one click from anywhere in the widget. Disabled when no rows are loaded; reduced opacity when blocking alerts exist.
- **📢 Publish** — fires the `publishRequested` SAC event immediately from any tab, without navigating to the Audit Monitor. Event detail: `{ modelId, version, date }`.
- **Status strip** — shows row count, global semaphore dot (green/amber/red/purple, updates live), and active Version + Period target.

---

## [3.11.11] — 2026-11-26

### Dead code removed · localStorage audit trimming · `new Function` safety

- Removed dead methods: `_fetchDeltaPreview`, `_fetchExistingDataOData` (replaced by `existingDataInfo` bridge), `_renderPublishModal` / `_showPublishModal` (never triggered).
- Removed dead state: `_dspArtifactSync`, `_deltaPreview`, `loadDeltaPreviewBtn` binding.
- Fixed file header comment (was stuck at `Version: 2.6.0`).
- `_saveHistory()` — full snapshot (`snapshotRows` + `payloadJson`) kept only for the 5 most recent loads; older records stored as metadata-only. Prevents `QuotaExceededError` near the 5 MB `localStorage` limit.
- `_evalAssistedCode()` — `new Function()` compilation wrapped in `try/catch`. A syntax error in an auto-fix expression logs a warning and returns `null` instead of throwing into the render cycle.

---

## [3.11.10] — 2026-11-26

### Model browser: fix Shadow DOM close bug + keyboard navigation + UX

- **Root cause fix** — `document`-level click handler received `e.target = shadow host` for all inner clicks, closing the picker immediately after opening. Fixed by calling `e.stopPropagation()` on the picker container.
- **Keyboard navigation** — ↑↓ move between model rows, Enter selects, Escape closes.
- **Auto-focus** — search input focused when picker opens and after model list loads.
- **Refresh button** — `↺` reloads the model list without closing the picker.
- Planning model detection improved; models sorted active-first, then Planning, then Actual/Other. Picker wider (480 px) with keyboard-hint footer.

---

## [3.11.9] — 2026-11-26

### `targetVersion` + `targetDate` exposed as readable SAC properties

- `get targetVersion` and `get targetDate` read-only properties added — the SAC story `onPublishRequested` handler can read `ExcelUploaderPro_1.targetVersion` and `ExcelUploaderPro_1.targetDate` directly.
- Both properties declared in `webcomponent.json` manifest so SAC Application Builder exposes them in the script editor autocomplete.

---

## [3.11.8] — 2026-11-26

### Fix: 🔍 SAC model browser button opens picker correctly

- **Root cause** — Shadow DOM retargets click events; `document` click handler (picker close) saw `e.target = widget host`, not the inner button — picker opened and closed in the same tick.
- **Fix** — `e.stopPropagation()` added to `browseModelsBtn` click listener so the document handler is not triggered for clicks inside the shadow.

---

## [3.11.7] — 2026-11-26

### Confirm dialog redesigned to SAP Fiori light theme

- Background changed from dark navy to SAP Fiori white (`#FFFFFF` / `#FAFAFA`).
- Header uses SAP 72 font and the geometric logo mark.
- Info box uses SAP light blue (`#EEF5FE`). Upload button uses SAP primary blue (`#0070F2`).
- Accumulation increment values highlighted in `#0070F2`.

---

## [3.11.1] — 2026-11-25

### Fix: Update vs Append accumulation · Version/Date filter · Roadmap tab

- **Fix** — Update mode now replaces matching row values with the uploaded value. Accumulation (`_accumulateWithExisting`) runs for Append only.
- **Fix** — `_accumulateWithExisting` filters `existingRows` by `_targetVersion` and `_targetDate` before matching, preventing cross-period accumulation when `Table_1` shows multiple months or versions.
- **Fix** — user auto-detection in `_fetchModelInfo` always retries after DIS auth regardless of the current `_currentUser` value.
- **Roadmap tab** added to What's New panel (Q4 2026 / Q1–Q2 2027 items).
- **Append enabled for `privateFactData`** with client-side accumulation; description updated.

---

## [3.11.0] — 2026-11-25

### 3 bug fixes + client-side accumulation for Update mode

- **Fix: auto-reload too fast** — was 1.8 + 2.2 s. Now 3 + 4 s = 7 s total. Any click or keydown inside the widget cancels the reload with a "Recarga cancelada" toast.
- **Fix: CSV/TXT audit export** — `Audit Activity Log` section had 10 header columns but 11 data columns (`IMPORT_METHOD` was missing). Now aligned with the XLSX export.
- **Fix: Append description** — incorrectly said "Accumulates measure values" for `privateFactData`. Corrected: SAC DIS replaces matching rows.
- **Feature: client-side accumulation** — when Update mode is used and the SAC story passes `existingDataInfo` with a `rows` array, the widget sums the uploaded increments with the existing SAC values before sending to DIS. The confirm dialog shows a per-row preview: `existing + increment → final`. DIS receives the accumulated totals.

#### SAC story script (required to enable accumulation)

```javascript
// Table_1 → onResultChanged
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

## [3.10.0] — 2026-11-25

### Auto-reload SAC page after LOAD COMPLETE

- After a successful DIS upload (🟢 LOAD COMPLETE), the widget automatically reloads the SAC story page so updated data is visible immediately.
- Sequence: success toast visible ~1.8 s → "🔄 Recargando página SAC…" notice → `window.location.reload()` after 2.2 s.
- Reload only triggers when a SAC model is connected and DIS status is OK. Partial loads do not auto-reload.
- Timer stored in `_reloadTimer` and cancelled in `disconnectedCallback`.

---

## [3.9.9] — 2026-11-25

### 3 fixes: confirm dialog DIS note, listener cleanup, XLSX export method column

- **Confirm dialog** — Update/Append confirmation now clearly warns that SAC DIS **replaces** matching rows and does **not** accumulate values. For Update: *"Upload the FINAL value you want (e.g. 160,000), not the increment (e.g. 60,000)."*
- **Memory leak** — `document` click listener (closes model picker) now stored as `_docClickHandler` and removed in `disconnectedCallback`.
- **XLSX/CSV/TXT export** — `IMPORT_METHOD` column added to both the main data sheet and the `Audit_Activity_Log` sheet.

---

## [3.9.8] — 2026-11-25

### Audit Monitor: strategy+method column, SAP user detection, SAC Help link

- **Strategy column** — now shows import method alongside load strategy: `FULL 🗑️ Replace`, `FULL ✏️ Update`, `FULL ➕ Append`.
- **SAP user auto-detection** — added SAC-specific global paths (`sap.sac.app.accessControl.currentUser`, `sap.sac.app.context.user`) and additional REST endpoints. Discovery retried after DIS auth succeeds.
- **SAP Analytics Cloud badge** — now a clickable link to `help.sap.com/docs/SAP_ANALYTICS_CLOUD`.

---

## [3.9.7] — 2026-11-25

### 4 bug fixes + import method warnings per data type

- **Fix Bug 1 (duplicate click listener)** — `document.addEventListener('click', …)` accumulated on every `_render()`. Fixed with a `_docClickBound` one-time guard. Also fixed state desync: clicking outside the picker now sets `_showModelPicker = false`.
- **Fix Bug 2 (dead Delta Preview block)** — permanently-false condition (`_loadStrategy === 'DELTA'`) and unreachable DELTA branch in `_callDISApi` removed.
- **Fix Bug 3 (orphaned merge code)** — `_mergePlanningData()` and `_mergeWarningMsg` handler removed.
- **Fix Bug 4 (phantom audit record on cancel)** — audit record and `propertiesChanged` event were added before `_callDISApi` was called. `_callDISApi` now returns `{ cancelled: true }` on cancel and the phantom record is removed immediately.
- **Feature** — Append button disabled (grey, `cursor:not-allowed`, tooltip) when `_sacImportType === 'privateFactData'`. Amber warning banner added.

---

## [3.9.6] — 2026-11-24

### SAC story bridge: data check via Table_1

- **New property `existingDataInfo`** — SAC Application script can inject row count from `Table_1` into the uploader before Upload/Append. Widget reads it in priority over the OData endpoint.
- **Confirmation dialog** — shows existing row count from `existingDataInfo` or "No existing data found".
- **OData fallback** kept for stories without the script.

---

## [3.9.5] — 2026-11-24

### Update/Append: data existence check with confirmation dialog

- Checks whether data exists for the target Version+Date before uploading.
- Confirmation dialog shows row count if data found; upload proceeds silently if not.
- OData endpoint tried without `$filter` first (SAC returns 400 when `$filter` is present on some tenants).
- Client-side merge logic removed (DIS v1 always replaces; merge was unreliable on tenants where OData returned 400).

---

## [3.9.4] — 2026-11-24

### 9 bug fixes: merge safety, double upload, regex, ID column, Audit colspan, blur-before-sync

- **Fix 1** — Step 4 CSV re-upload only fires when job status is explicitly `READY_FOR_DATA`.
- **Fix 2A** — Append mode uses case-insensitive column lookup in `_mergePlanningData`.
- **Fix 2B** — Early-return guard if `_sacModelDimensions` is empty at merge time.
- **Fix 3** — `_mergeWarningMsg` shown as warning toast 3.5 s after success toast.
- **Fix 4** — `_fetchModelDimensions()` now called automatically in both branches of `_fetchModelInfo()`.
- **Fix 5** — ID column ✕ button guard removed; `_columnMapping` and `_disExcludedCols` cleaned up on removal.
- **Fix 6** — Audit Monitor empty-state row `colspan` corrected from 9 to 11.
- **Fix 7A** — `document.activeElement.blur()` called at start of Synchronize handler to commit in-progress cell edit.
- **Fix 7B** — `document.click` listener closes model picker on outside click.
- **Fix 8** — `catch` block for invalid `new RegExp(rule.param)` now reports `'Invalid regex: ' + e.message` instead of silently passing.

---

## [3.9.3] — 2026-11-24

### Fix: Update/Append client-side merge (DIS v1 always Replaces)

- DIS v1 ignores `writeBackMode`/`importMode`/`writeBack` params for `privateFactData`; always replaces.
- Fix: for Update/Append, widget fetches existing data via OData, merges in memory, uploads merged dataset as Replace.
- Fallback: if OData is unavailable (404), upload proceeds as Replace with a console warning.

---

## [3.9.2] — 2026-11-24

### Fix: import method (Update/Append) always replaced — DIS write mode enforced

- For Update/Append, POST a JSON settings body to create an empty job. Write mode specified in `writeBackMode`/`importMode`/`writeBack` fields.
- Write mode headers added to CSV upload and `/run` calls.

---

## [3.9.1] — 2026-11-24

### All UI messages in English + Full load badge shows method

- All remaining Spanish strings translated to English.
- Full load badge shows active import method: `📦 Full · 🗑️ Replace`, `📦 Full · ✏️ Update`, or `📦 Full · ➕ Append`.

---

## [3.9.0] — 2026-11-24

### Auto-load model dimensions via FPA REST · Real SAP user in Audit Monitor

- `_fetchModelDimensions()` POSTs to `/sap/fpa/services/rest/fpa/model` as first priority. DIS endpoints kept as fallback.
- `_discoverTenantUUID()` — tries SAC global variables then `GET /sap/fpa/services/rest/session`. Tenant UUID cached in `_cachedTenantUUID`.
- **Real SAP user** — `_discoverTenantUUID()` parses `loginName`/`userName` from the session response. If `currentUser` is the default placeholder, it is replaced automatically.

---

## [3.8.0] — 2026-11-24

### What's New panel + single version constant

- **★ What's New button** in the header opens a version history panel inline. Latest version highlighted in green.
- **Single version constant** `_EPM_VERSION` — subtitle, header, and changelog panel all reference it.
- Help and What's New panels mutually exclusive.

---

## [2.7.2] — 2026-11-23

- **ID column ✕ button** — guard preventing removal fixed.
- **Dimension probe logging** — per-endpoint `[DIS] dim probe` console logs for tenant diagnostics.

---

## [2.7.1] — 2026-11-23

### Fix: Model Structure Validation — dimensions not loading

- `_fetchModelDimensions()` now tries six endpoint variants (CSRF, `/dimensions`, metadata — with GUID and technical name).
- `_parseDimensions()` handles `columnID` / `columnType` / `columnDescription` SAC DIS field names.

---

## [2.7.0] — 2026-11-23

### Model Structure Validation

- Inline panel fetches planning model dimensions from SAC DIS and validates them against Required Columns.
- Status per dimension: ✅ auto (VERSION/DATE), ✅ mapped, ❌ missing.
- **⚡ Add missing to Required Columns** — one click appends all unmapped dimensions.
- Synchronize blocked if any ❌ missing dimensions exist.

---

## [2.6.1] — 2026-11-23

- **Fix DIS run step (405)** — job auto-executes on creation on this tenant; 405 detected and skipped silently.
- **MODEL NAME field** — always visible with `Model name: —` placeholder; auto-populated on DIS connect.

---

## [2.6.0] — 2026-11-23

- **Critical DIS fix** — single-step CSV upload: `POST /models/{GUID}/{importType}` with `Content-Type: text/csv`.
- **MODEL ID + MODEL NAME** — two side-by-side fields; MODEL NAME readonly.
- **Model Picker redesigned** — technical name as primary label, real-time search, planning-first grouping.

---

## [2.5.0] — 2026-11-22

- **Critical DIS fix** — automatic GUID resolution via `_resolveDISModelId()`.
- Model browser, CSRF, double-load guard, CSS, and `importType` auto-detection fixes.

---

## [2.2.1]

- Bug fix: `_evalAssistedCode` cache key; `_applyAllAutoFixes` catch; `_storageSet` quota guard.

---

## [2.2.0]

- Removed DSP Artifact toggle. Redesigned Full/Delta bar. Improved scrollbars. `requestAnimationFrame` debounce.

---

## [2.1.0]

- Compiled rule cache (`_compiledRules`). `crypto.randomUUID()`. Early exit in `_validateRows()`.

---

## [2.0.0]

Initial production release. Multi-file/multi-sheet consolidation, Full/Delta load strategy, Validation engine (6 rule types, 4 severity levels), Assisted Code Auto-Fix, Audit Monitor, Help Guide overlay.

---

## Versioning convention

| Change type | Increment |
|-------------|-----------|
| Bug fix with no visible UX impact | Patch `x.x.P` |
| New feature or visible improvement | Minor `x.M.0` |
| Architecture change or breaking change | Major `M.0.0` |


### 3 bug fixes + client-side accumulation para Update mode

- **Fix: recarga automática más generosa y cancelable** — el reload pasaba demasiado rápido (1.8+2.2 s). Ahora tarda 3+4 s = 7 s en total. Cualquier clic o tecla dentro del widget cancela la recarga y muestra "Recarga cancelada — refresca la tabla SAC manualmente cuando quieras."
- **Fix: IMPORT_METHOD faltaba en CSV/TXT** — el Audit Activity Log de las exportaciones CSV/TXT tenía 10 columnas en la cabecera pero 11 en los datos (faltaba IMPORT_METHOD). Ahora alineado con el XLSX.
- **Fix: descripción de Append para privateFactData incorrecta** — decía "acumula valores" cuando en realidad DIS reemplaza las filas. Corregido.
- **Feature: acumulación client-side en Update mode** — cuando el script SAC pasa `existingDataInfo` con un array `rows` (valores actuales por fila), el widget suma los incrementos que subes con los valores existentes antes de enviar a DIS. El diálogo de confirmación muestra un preview por fila: `existente + incremento → total final`. DIS recibe los totales acumulados.

#### Script SAC actualizado (reemplaza el `onResultChanged` de Table_1)

```javascript
// Table_1 → onResultChanged
// Pasa los valores actuales al widget para habilitar acumulación automática
var data   = Table_1.getDataBinding().getData();
var rows   = [];
var i;
for (i = 0; i < data.rows.length; i++) {
  var r = data.rows[i];
  // Ajusta los nombres de columna para que coincidan con tu Excel
  rows.push({
    CAPEX_ITEM:  r["CAPEX_ITEM"],        // ← clave dimensional
    AMOUNT:      parseFloat(r["AMOUNT"] || r["H1"] || 0),  // ← medida
    COMPANY:     r["COMPANY"],
    COSTCENTER:  r["COSTCENTER"],
    ASSET_CLASS: r["ASSET_CLASS"],
    CAPITALIZED: r["CAPITALIZED"]
  });
}
ExcelUploaderPro_1.existingDataInfo = JSON.stringify({
  rowCount: rows.length,
  hasData:  rows.length > 0,
  rows:     rows         // ← NUEVO: valores reales por fila
});
```

> **Nota**: los nombres de columna en el objeto `rows` deben coincidir con los nombres de dimensión SAC que usa el widget (los que aparecen en la cabecera del CSV enviado a DIS). Consulta el mapeo de columnas configurado en el widget para verificarlos.

---



### Auto-reload SAC page after LOAD COMPLETE

- **Auto page reload** — tras una carga exitosa (🟢 LOAD COMPLETE), el widget recarga automáticamente la página SAC para mostrar los datos actualizados. No se necesita refrescar la tabla manualmente.
- **Secuencia**: toast de éxito visible ~1.8 s → aviso "🔄 Recargando página SAC para mostrar los datos actualizados…" → `window.location.reload()` a los 2.2 s.
- **Solo en carga OK**: el reload solo se dispara cuando hay un SAC model conectado y el DIS status es OK. Las cargas parciales (PARTIAL LOAD) no recargan la página.
- **Sin leaks**: el timer se guarda en `_reloadTimer` y se cancela en `disconnectedCallback`.

---

## [3.9.9] — 2026-11-25

### 3 fixes: confirm dialog DIS note, listener cleanup, XLSX export method column

- **Confirm dialog clarified** — Update/Append confirmation dialog now explicitly warns that SAC DIS **replaces** matching rows and does **not** accumulate values. For Update: *"Upload the FINAL value you want (e.g. 160,000), not the increment (e.g. 60,000)."*
- **Memory leak fixed** — the `document` click listener (closes model picker) was never removed when the widget disconnected. Now stored as `_docClickHandler` and removed in `disconnectedCallback`.
- **XLSX/CSV/TXT export: `IMPORT_METHOD` column added** — both the main data sheet and the `Audit_Activity_Log` sheet now include the import method (`replace` / `update` / `append`) alongside the load strategy.

---



### Audit Monitor: strategy+method column, SAP user detection, SAC Help link

- **Audit Monitor — Strategy column** — now shows the import method alongside the load strategy: `FULL 🗑️ Replace`, `FULL ✏️ Update`, `FULL ➕ Append`. The audit detail panel also shows the combined value. Works for both new and historical records.
- **SAP User auto-detection enhanced** — added SAC-specific global paths (`sap.sac.app.accessControl.currentUser`, `sap.sac.app.context.user`, `sap.sac.DataImport.user`) and two additional REST endpoints. User discovery is now retried a second time after the DIS authentication succeeds, improving the chance of resolving the actual logged-in user.
- **SAP Analytics Cloud badge** — now a clickable link to `help.sap.com/docs/SAP_ANALYTICS_CLOUD` (opens in new tab).

---



### 4 bug fixes + import method warnings per data type

- **Fix Bug 1 (duplicate click listener)** — `document.addEventListener('click', …)` inside `_bindEvents()` was registered on every `_render()`, accumulating duplicate listeners with every UI update. Fixed with a `_docClickBound` one-time guard. Also fixed a state desync: clicking outside the model picker now sets `this._showModelPicker = false` (previously only hid the DOM element without updating state).
- **Fix Bug 2 (dead Delta Preview block)** — the Delta Preview card in the render template was conditioned on `this._loadStrategy === 'DELTA'`, which is always `'FULL'` since the Full/Delta toggle was removed in v3.9.5. The entire permanently-false block is removed, along with the unreachable DELTA branch in `_callDISApi`.
- **Fix Bug 3 (orphaned merge code)** — `_mergePlanningData()` method and the `_mergeWarningMsg` toast handler were left over from the v3.9.3 client-side merge approach (removed in v3.9.5). Both are now deleted.
- **Fix Bug 4 (phantom audit record on cancel)** — the audit record was added to `_history` and `propertiesChanged` was dispatched **before** `_callDISApi` was called. If the user cancelled the confirmation dialog, a phantom record appeared in the Audit Monitor with no actual upload. Fix: `_callDISApi` now returns `{ cancelled: true }` on cancel; the caller immediately removes the phantom record before returning.
- **Feature: import method warnings** — the Append button is now visually disabled (greyed out, `cursor:not-allowed`, tooltip) when `_sacImportType === 'privateFactData'`. An amber warning banner explains: *"Append is only available for public fact data (factData). For private planning versions SAC DIS will Replace matching rows regardless."* All three method descriptions updated with clearer language about DIS behaviour.

---

## [3.9.6] — 2026-11-24

### SAC story bridge: data check via Table_1

- **New property `existingDataInfo`** — a SAC Application script can inject the row count from any table widget (e.g. Table_1) into the uploader before an Upload/Append operation. The widget reads this value in priority over the OData Export endpoint.
- **Confirmation dialog enhanced** — if `existingDataInfo` carries `{rowCount: N, hasData: true/false}`, the dialog shows `📊 N existing row(s) found in model (via story table)` or `✅ No existing data found` before asking the user to confirm or cancel.
- **OData fallback kept** — if `existingDataInfo` is not set (older stories without script), the widget still tries the OData Export endpoint as before (returns 400 on most tenants without OAuth, so the dialog shows no row count — but still asks for confirmation).
- **SAC script to wire up** — in SAC Application Builder, add this to `Table_1 → onResultChanged`:
  ```javascript
  // Replace 'ExcelUploaderPro_1' with your widget's name in the story
  ExcelUploaderPro_1.existingDataInfo = JSON.stringify({
    rowCount: Table_1.getDataBinding().getData().rows.length,
    hasData:  Table_1.getDataBinding().getData().rows.length > 0
  });
  ```

---

## [3.9.5] — 2026-11-24

### Update/Append: data existence check with confirmation dialog

- **Simpler approach** — instead of client-side merging (which required OData reads that returned 400), Update/Append modes now check whether data already exists for the target Version+Date and show a confirmation dialog if it does.
- **Confirmation dialog** — if existing rows are found, a dialog shows the row count (`⚠️ Found N rows for Version: X / Date: Y`) and asks the user to proceed or cancel. If the user cancels, the upload is aborted.
- **No existing data** — if no rows are found (or the check endpoint fails), the upload proceeds immediately without any interruption.
- **OData endpoint fix** — `_fetchExistingDataOData` now tries the OData export endpoint without `$filter` first (SAC returns 400 when `$filter` is present on some tenants). Client-side filtering handles Version+Date matching after fetching all rows.
- **Removed client-side merge** — `_mergePlanningData` is no longer called. DIS v1 always replaces matching dimension-key rows; merge was unreliable when OData reads returned 400.

---

## [3.9.4] — 2026-11-24

### 9 bug fixes: merge safety, double upload, regex, ID column, Audit colspan, blur-before-sync

- **Fix 1 (double upload)** — `_callDISApi` step 4 CSV re-upload was incorrectly triggered when the job status GET failed (due to `|| !jobInitStatus` condition). Now fires only when status is explicitly `READY_FOR_DATA`.
- **Fix 2A (Append case mismatch)** — OData may return column names in different casing than the uploaded rows. `_mergePlanningData` now uses a case-insensitive `existKey` lookup when accumulating measure values in Append mode.
- **Fix 2B (empty dimensions guard)** — If `_sacModelDimensions` is empty at merge time, all columns would have been treated as dimension keys, corrupting the merge key. Added early-return guard: merge skipped, uploaded rows returned as-is, and a console warning emitted.
- **Fix 3 (merge warning never shown)** — `_mergeWarningMsg` was set but never surfaced. Now shown as a warning toast 3.5 s after the success toast, so the user is informed if existing data could not be fetched before an Update/Append operation.
- **Fix 4 (dimensions never auto-fetched)** — `_fetchModelDimensions()` was never called automatically; dimensions were always empty at first sync. Now called in both branches of `_fetchModelInfo()` after model state becomes `ok`.
- **Fix 5 (ID column deletion blocked)** — `if (colToRemove === 'ID') return` guard prevented the ID column from being removed from the Required Columns grid. Guard removed; `_columnMapping` and `_disExcludedCols` are also cleaned up on removal.
- **Fix 6 (Audit Monitor empty-state colspan)** — Empty-state row `colspan` corrected from 9 to 11 to match the actual 11-column table.
- **Fix 7A (last cell edit lost)** — `document.activeElement.blur()` now called at the start of the Synchronize handler so any in-progress cell edit is committed before the grid rows are read.
- **Fix 7B (model picker never closes)** — Added a `document.click` listener so the model picker dropdown closes when the user clicks outside it.
- **Fix 8 (REGEX errors swallowed)** — The `catch` block for `new RegExp(rule.param)` was empty; invalid regex patterns silently passed validation. Now reports `'Invalid regex: ' + e.message` in the cell as a failed validation.

---

## [3.9.3] — 2026-11-24

### Fix: Update/Append — client-side merge (DIS v1 always Replaces)

- **Root cause confirmed** — DIS v1 ignores `writeBackMode`/`importMode`/`writeBack` JSON body params for `privateFactData`. The API accepts them but always replaces data for the uploaded Version+Period.
- **Fix** — for Update/Append, the widget now:
  1. Fetches existing data for the target Version+Period via OData export (`/api/v1/dataexport/providers/sac/{modelId}`)
  2. Merges the datasets in memory (client-side)
  3. Uploads the complete merged dataset via single-step Replace
- **Update merge** — existing rows not in the uploaded file are preserved; uploaded rows replace matching dimension-key combinations.
- **Append merge** — measure values are accumulated for matching dimension keys; new keys are inserted; all other existing rows are kept.
- **Fallback** — if the OData endpoint is unavailable (404), a warning is logged and the upload proceeds as Replace.
- **Simplified DIS flow** — all modes now use the proven single-step CSV POST. The JSON job creation branch has been removed.
- **New methods** — `_fetchExistingDataOData(version, date)` and `_mergePlanningData(uploadedRows, existingRows, mode, dimensions)`.

---

## [3.9.2] — 2026-11-24

### Fix: import method (Update/Append) always replaced — DIS write mode enforced

- **Root cause** — `?method=UPDATE` URL param is ignored by SAC DIS v1 (always replaces).
- **Fix** — for Update/Append, POST a JSON settings body to create an empty job. Write mode specified in `writeBackMode`/`importMode`/`writeBack` fields. Replace keeps single-step CSV POST (unchanged).
- **Headers** — write mode headers (`x-sap-dis-write-mode`, `x-sap-dis-import-mode`) added to the CSV upload step.
- **Run step** — write mode JSON body also sent on the `/run` call for non-replace modes.
- **Step 4 guard** — CSV upload now always triggered for Update/Append (previously skipped if initial job status wasn't `READY_FOR_DATA`).

---

## [3.9.1] — 2026-11-24

### All UI messages in English + Full load badge shows method

- All remaining Spanish strings translated to English (console logs, toasts, loading text, `_pollJobStatus` timeout error).
- Full load strategy badge now shows the active import method: `📦 Full · 🗑️ Replace`, `📦 Full · ✏️ Update`, or `📦 Full · ➕ Append`.

---

## [3.9.0] — 2026-11-24

### Auto-load model dimensions via FPA REST · Real SAP user in Audit Monitor

- **FPA REST as first priority** — `_fetchModelDimensions()` now POSTs to `/sap/fpa/services/rest/fpa/model` as the first attempt. Payload: `{"action":"getDesignTime","data":{"resourceId":"{DIS_GUID}","metadata":{},"includeDatasphereInfos":true}}`. This endpoint is confirmed working on this tenant and returns the full `DIMENSION` array.
- **`_parseDimensionsFromFPA()`** — new parser for FPA REST response format: `DIMENSION[].metadata.id.name` → dimension ID; `DIMENSION[].data.type` → type (`VersionDim` → isAuto, `TimeHANA` → isAuto).
- **`_discoverTenantUUID()`** — new discovery helper: tries SAC global variables (`window.__sap_umi_config`, `window.sap.umi.config`) first, then `GET /sap/fpa/services/rest/session`. Tenant UUID cached in `_cachedTenantUUID`. FPA endpoint called both with `?tenant=` and without, so it works across tenants.
- **DIS GET fallback** — 10 DIS endpoint variants kept as fallback in case FPA REST is unavailable.
- **Real SAP user in Audit Monitor** — `_discoverTenantUUID()` also parses `loginName`/`userName` from the session response. If `currentUser` is still the default placeholder ("SAP User (Planning)"), it is replaced automatically with the actual logged-in user. No configuration needed.
- **Non-blocking startup** — `_discoverTenantUUID()` is called at the start of `_fetchModelInfo()` as a background task so user and tenant UUID are ready before the first sync.

---

## [3.8.0] — 2026-11-24

### What's New panel + single version constant

- **What's New button** — new ★ button in the header (next to Help) opens a version history panel inline, without leaving the widget. Lists all versions with date, title, and bullet-point improvements. Latest version highlighted in green.
- **Single version constant** — `_EPM_VERSION` now defined once at the top of the file. Subtitle, Help modal header, and changelog panel all reference it — no more manual updates in multiple places.
- **Help / What's New mutual exclusion** — opening one automatically closes the other.

---

## [2.7.2] — 2026-11-23

### Fix: ID column removal + dimension probe logging

- **ID column ✕ button** — removed guard that prevented deleting the `ID` column from the grid schema. All columns can now be removed.
- **Dimension probe logging** — added per-endpoint `[DIS] dim probe` console logs to diagnose which DIS API endpoint format is active on the tenant.

---

## [2.7.1] — 2026-11-23

### Fix: Model Structure Validation — dimensions not loading on this tenant

The `GET /api/v1/dataimport/models/{GUID}` endpoint returns 404 on this SAC tenant, causing the validation panel to show 0 dimensions.

**Root cause:** `_fetchModelDimensions()` was calling the model metadata endpoint, which is not supported here. The correct endpoint on this tenant is the same CSRF endpoint used for the upload flow: `GET /api/v1/dataimport/models/{GUID}/{importType}`, which returns a `columns` array in its response body listing all valid import columns.

**Changes:**
- `_fetchModelDimensions()` now tries six endpoint variants in order, stopping at the first that returns parseable dimension data: CSRF endpoint with GUID, CSRF endpoint with technical name, `/dimensions` with GUID, `/dimensions` with technical name, metadata with GUID, metadata with technical name.
- `_parseDimensions()` now handles the SAC DIS `columns` array format (field name `columnID` instead of `id`, field `columnType` instead of `type`, field `columnDescription` instead of `description`).
- Added `SIGNEDDATA` to the set of measure types.
- Error message when 0 dimensions are returned is now more actionable: *"DIS did not return column metadata for this model. Configure Required Columns manually."*

**Why this matters:** The dimensions panel can now show users which columns the SAC model accepts. When columns like `ID`, `DESCRIPTION`, or `H1` are in Required Columns but not in the model, the panel marks them ❌ missing and blocks Synchronize — preventing the HTTP 400 "Request columns did not match import type" error.

---

## [2.7.0] — 2026-11-23

### Model Structure Validation

New inline panel in the SAC Load Target section that fetches and displays the planning model's dimension structure directly from SAC DIS, validates it against the configured Required Columns, and blocks Synchronize if any dimension is unmapped.

**How it works:**
1. When the model connects successfully, `_fetchModelDimensions()` is called automatically.
2. It calls `GET /api/v1/dataimport/models/{GUID}`, falling back to `GET /api/v1/dataimport/models/{GUID}/dimensions` if the first returns an error.
3. The response is parsed into `_sacModelDimensions`: `[{ id, description, type, isMeasure, isAuto }]`.
4. The panel renders a table showing every dimension with its ID, description, type, and mapping status.

**Status logic per dimension:**
- ✅ **auto** — `VERSION` and `DATE` types: handled automatically via the VERSION / PERIOD fields.
- ✅ **mapped** — dimension ID is present in Required Columns (case-insensitive match).
- ❌ **missing** — dimension not in Required Columns and not auto-handled.

**Actions:**
- **⚡ Add missing to Required Columns** — appends all unmapped dimension IDs in one click and re-renders.
- **Synchronize blocked** — if any ❌ missing dimensions exist when Synchronize is clicked, the operation is blocked with a toast listing them. The panel is forced open.

**Collapsible panel** — header shows `✅ All dimensions mapped` or `⚠️ N dimensions unmapped`. Click to expand/collapse.

**Graceful fallbacks** — if the DIS endpoint fails or returns no dimensions, the panel shows the error and allows manual Required Columns configuration.

---

## [2.6.1] — 2026-11-23

- **Fix DIS run step (405)** — `/jobs/{jobId}/run` returns 405 on this tenant (job auto-executes on creation). Detected and skipped silently; proceeds directly to polling.
- **MODEL NAME field always visible** — renders permanently with `Model name: —` placeholder until a description is fetched.
- **MODEL NAME auto-populated on connect** — `_fetchModelInfo()` saves the description to `localStorage` on DIS connect.

---

## [2.6.0] — 2026-11-23

- **Critical DIS fix** — single-step CSV upload: `POST /models/{GUID}/{importType}` with `Content-Type: text/csv`. The separate `/jobs/{jobId}` upload endpoint (which returned 405) removed.
- **MODEL ID and MODEL NAME fields** — two side-by-side input fields. MODEL ID editable; MODEL NAME readonly, filtered to avoid showing redundant info.
- **Model Picker redesigned** — technical name as primary label, description as subtitle, GUID in monospace. `data-model-desc` added.
- **Real-time search** — filters across technical name, description, and GUID simultaneously.
- **Model grouping** — Planning (privateFactData) first, Actual/Others second.

---

## [2.5.0] — 2026-11-22

- **Critical DIS fix** — automatic GUID resolution via `_resolveDISModelId()`.
- **Model browser fix** — `GET /api/v1/dataimport/models` without `?importType=` parameter.
- **CSRF fix** — token fetched from the model-specific endpoint.
- **Double-load guard** — prevents `SyntaxError: Identifier already declared` on stale cache.
- **CSS fix** — `.toast-warning { background:#E76500 }` (SAP orange).
- Auto-detection of `importType`: `privateFactData` → `factData` fallback.

---

## [2.2.1]

- **Bug fix** — `_evalAssistedCode`: fallback uses expression string as cache key.
- **Bug fix** — `_applyAllAutoFixes`: empty `catch {}` replaced with `console.warn`.
- **Bug fix** — `_storageSet`: only suppresses `QuotaExceededError`.

---

## [2.2.0]

- Removed DSP Artifact toggle from the UI.
- Redesigned Full / Delta strategy selection bar.
- Improved table scrollbars in SAP Blue.
- `requestAnimationFrame` debounce on grid and audit search inputs.

---

## [2.1.0]

- Compiled rule function cache (`_compiledRules`).
- `crypto.randomUUID()` for collision-free rule IDs.
- Early exit in `_validateRows()` when grid is empty.

---

## [2.0.0]

Initial production release. Multi-file/multi-sheet consolidation, Full/Delta load strategy, Validation engine (6 rule types, 4 severity levels), Assisted Code Auto-Fix, Audit Monitor, Help Guide overlay.

---

## Versioning convention

| Change type | Increment |
|-------------|-----------|
| Bug fix with no visible UX impact | Patch `x.x.P` |
| New feature or visible improvement | Minor `x.M.0` |
| Architecture change or breaking change | Major `M.0.0` |
