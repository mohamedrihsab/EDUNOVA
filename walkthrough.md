# Security Summary

**Reviewed Files**: 14 (server routes, API handlers, authentication service, curriculum data loaders, and interactive client views)
**Issues Resolved**: 4
**Package Dependency Audit**: `bun audit` checked 342 packages — 0 vulnerabilities found.

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Prototype Key Pollution in JSON Sync | `api/v1/workspace.ts` | 175 | Incoming and stored workspace JSON payloads were passed through directly without stripping special prototype-chain property names (`__proto__`, `constructor`, `prototype`). | Medium | Fixed | Added recursive `sanitizePlainValue()` (`api/v1/workspace.ts:110-126`) and applied it before storing (`line 175`) and when returning stored payloads (`line 164`). |
| Unvalidated External Link Schemes | `src/components/StudentViews.tsx`, `src/components/SuperAdminDashboard.tsx` | 1040, 129 | Textbook/paper source URLs and admin-registered import URLs were rendered into anchor `href` attributes without protocol validation. | Medium | Fixed | Added `safeHttpUrl()` (`src/utils/urlSafety.ts:5`) allowing only `http:` and `https:` URLs across import registration (`SuperAdminDashboard.tsx:129, 353-355`) and textbook/paper links (`StudentViews.tsx:1040-1042, 1326-1328`). |
| Direct DOM `innerHTML` Reset | `src/components/Lab3DView.tsx` | 237 | The 3D WebGL mount node cleared prior children using `container.innerHTML = ''`. | Low | Fixed | Replaced `innerHTML` clearing with `container.replaceChildren()` (`src/components/Lab3DView.tsx:237`) to avoid raw HTML string assignment sinks. |
| Missing Defensive HTTP Headers | `server.ts` | 135 | Express responses included the default framework header and lacked MIME-sniffing and referrer protections. | Low | Fixed | Added `app.disable('x-powered-by')` (`line 135`) along with `X-Content-Type-Options: nosniff` and `Referrer-Policy: strict-origin-when-cross-origin` middleware (`lines 136-140`). |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| API Keys & Server Secrets | `server.ts`, `api/v1/ai/*.ts`, `api/v1/workspace.ts` | `GEMINI_API_KEY` and `APPWRITE_API_KEY` are read solely from server `process.env` and never bundled into browser code or returned in API responses. |
| Input & Payload Validation | `server.ts`, `api/v1/workspace.ts` | Express and serverless handlers validate request parameters and JSON bodies using strict Zod schemas (`WorkspaceKeySchema`, `SavePayloadSchema`, tutor/evaluator schemas) before processing. |
| Math Formula Rendering | `src/components/MathDisplay.tsx` | KaTeX renders equations with `trust: false` and `throwOnError: false` (`line 20`), preventing untrusted HTML macros or executable links inside formulas. |
| User Authentication & Sessions | `src/services/authService.ts` | Email/password `signIn`, `signUp`, `getCurrentAuthSession`, and `signOut` delegate credential verification and session cookies/tokens to Appwrite Account (`lines 42-201`), enforcing minimum 8-character passwords and least-privilege `student` self-signup roles. |

---

## PoC Verification

### 1. Prototype-Chain Key Stripping in Workspace Sync

#### Summary
| Field | Value |
|---|---|
| Issue Type | Unsafe JSON key propagation (`__proto__` / `constructor` / `prototype`) |
| Impact | Medium |
| Affected File | `api/v1/workspace.ts:110-126, 164, 175` |
| Test Scenario | `POST /api/v1/workspace` with JSON body `{"workspaceKey":"default_family","state":{"__proto__":{"isAdmin":true},"notes":[{"id":"n1","constructor":{"x":1}}]}}` |

#### How It Was Fixed
Added `FORBIDDEN_KEYS` and recursive `sanitizePlainValue(val, depth)` (max recursion depth 12) so any object keys matching `__proto__`, `constructor`, or `prototype` are omitted both before serializing to Appwrite (`line 175`) and when reading stored documents back (`line 164`).

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | `POST` payload arrives at `handler` (`api/v1/workspace.ts:169`) | Zod `SavePayloadSchema.safeParse` validates structure (`line 170`). |
| 2 | `sanitizePlainValue(parsed.data.state)` recurses over `state` and nested array items (`lines 114-123`) | Object entries with keys in `FORBIDDEN_KEYS` (`__proto__`, `constructor`, `prototype`) are skipped (`line 120`). |
| 3 | `JSON.stringify(sanitizedState)` produces `"notes":[{"id":"n1"}]` with size guard (`lines 176-178`) | **Handled Safely** |

#### Conclusion
**Fix Verified** - Special prototype-chain keys are stripped at both ingress and egress, preventing polluted objects from entering persistence or client state.

---

### 2. Unsafe URL Scheme Blocking on Textbook & Import Links

#### Summary
| Field | Value |
|---|---|
| Issue Type | Executable URI scheme (`javascript:` / `data:`) in anchor `href` |
| Impact | Medium |
| Affected File | `src/utils/urlSafety.ts:5-18`, `src/components/SuperAdminDashboard.tsx:129, 353`, `src/components/StudentViews.tsx:1040, 1326` |
| Test Scenario | Registering or rendering a source link with `sourceUrl: "javascript:alert(document.domain)"` |

#### How It Was Fixed
Implemented `safeHttpUrl()` using the browser `URL` parser and restricting `parsed.protocol` strictly to `'https:'` or `'http:'`, returning `null` for all other schemes or malformed strings.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Untrusted string `"javascript:alert(document.domain)"` enters `handleRegister` (`SuperAdminDashboard.tsx:129`) or JSX link guard (`StudentViews.tsx:1040`) | Passed into `safeHttpUrl(raw)` (`src/utils/urlSafety.ts:5`). |
| 2 | `new URL(trimmed)` parses `parsed.protocol === "javascript:"` (`line 10`) | Protocol check `parsed.protocol === 'https:' \|\| parsed.protocol === 'http:'` evaluates `false` and returns `null` (`lines 11-14`). |
| 3 | Registration falls back to `'https://ncert.nic.in/'` (`SuperAdminDashboard.tsx:129`) and UI anchor blocks rendering (`lines 353`, `1040`, `1326`) | **Handled Safely** |

#### Conclusion
**Fix Verified** - Non-HTTP(S) URLs are rejected before persistence and never rendered as clickable `href` attributes.

---

### 3. Safe DOM Container Reset in 3D Science Lab

#### Summary
| Field | Value |
|---|---|
| Issue Type | Direct `innerHTML` DOM sink |
| Impact | Low |
| Affected File | `src/components/Lab3DView.tsx:237` |
| Test Scenario | Switching active 3D science scene triggers WebGL canvas remount inside `mountRef.current` |

#### How It Was Fixed
Replaced `container.innerHTML = ''` with `container.replaceChildren()`, clearing child nodes via the standard DOM API without invoking HTML parsing.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | `useEffect` initializes a new `THREE.WebGLRenderer` on `container = mountRef.current` (`Lab3DView.tsx:211-236`) | Existing children need removal before appending `renderer.domElement`. |
| 2 | `container.replaceChildren()` executes at `line 237` | All child nodes are detached without HTML string parsing. |
| 3 | `container.appendChild(renderer.domElement)` attaches the WebGL `<canvas>` | **Handled Safely** |

#### Conclusion
**Fix Verified** - The 3D lab clears its container strictly via DOM node operations with zero HTML parsing sinks.
