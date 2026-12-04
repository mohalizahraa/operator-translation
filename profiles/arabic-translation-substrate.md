# Arabic Book Translation — Execution Substrate

## 6. Choose the editing substrate before scaling

For long structured translations, **translation quality** and **document-mutation reliability** are separate problems. Before substantial mutation, choose among viable **native Google Docs** editing routes rather than defaulting to the first editing primitive that happens to work on a heading or paragraph.

Evaluate materially live approaches—such as direct native API editing versus the Google Docs editor or its authorized native automation—on at least:

- **structure preservation** — can it retain notes, tables, links, styles, objects, headers/footers, and semantic hierarchy?
- **deterministic targeting** — can the intended source unit be mapped to exactly one target unit without fragile string matching?
- **reversibility / rollback** — can failed transformation be discarded or reverted without harming the authoritative source?
- **scalability** — does the method remain tractable for the whole book rather than only a few clean paragraphs?
- **verifiability** — can coverage, mutations, residual Arabic, and structural integrity be audited end to end?

Prefer the simplest architecture that passes these criteria. Do not keep patching a weak architecture merely because work has already been invested in it.

### 6.1 Run a hostile-case pilot before whole-book execution

Before scaling a method across a long work, prove it on a small representative set that includes the difficult structures actually present in the book. As applicable, test:

- an ordinary body paragraph;
- a paragraph containing mixed formatting and an inline footnote/note anchor;
- a footnote/endnote;
- a chapter heading and/or TOC entry;
- a table cell;
- a header/footer or running head;
- a hyperlink/cross-reference/caption or another nontrivial inline object.

Verify both semantic output and structure after the pilot. Confirm that the Arabic source remains untouched.

**Corrupted PDF text is a source-retrieval problem, not a license to infer wording.** When native extraction is corrupt, local OCR on rendered pages or targeted crops can supply candidate locators; use approximate matches only to find likely passages. Neither a match nor a miss establishes the presence, absence, wording, attribution, citation, quotation boundaries or coverage of the source. Check the authoritative rendered edition for the complete printed passage, including notes and adjoining pages or continuations, before mapping or editing. If visually unresolved, keep the evidence gate open and use the edition-matched witness procedure in assurance §11.

If the pilot or later execution produces **partial replacements, zero-match edits, fragmented English, accumulating manual patches, unclear source→target mapping, or repeated structural damage**, stop scaling that route. Diagnose the shared cause and re-select the native editing route. Do not layer another helper/workaround on top of a structurally unreliable process merely to preserve momentum.

### 6.2 Google Docs-only manuscript authority (founder clarification, 2026-11-30)

**All translation, drafting, editing, source-aligned corrections, and formatting for this founder's book program take place in native Google Docs.** The current project-verified designated native English Google Doc is the authoritative working manuscript and mutation target: during authorized private drafting this may be the designated private destination-account Doc, not the historical original or current Workbench link. Follow the Workbench profile's existing-manuscript discovery and exact-ID preflight before establishing a target; a missing site link or inaccessible manuscript does not authorize a blank replacement. Establish a native Google Doc only after the project-owned discovery/authorization gates pass. Preserve its identity, revision history, native headings, footnotes, TOC, links and user edits. Do not create parallel working manuscripts or replace a designated target with a newly imported document without explicit founder authorization.

Use the Docs API, the real Google Docs editor, or authorized native automation as appropriate; select the most reliable route after the pilot in §6.1. Use exact live document indexes and segment identifiers, preserve native structure, batch compatible operations, and read back the actual target after mutation. Work on logical paragraphs/notes/cells rather than isolated runs. Scripts, source extraction, transient computation, read-only snapshots and validation ledgers may assist, but must not become competing manuscript stores or a deferred offline editing pipeline.

**Word/DOCX and PDF are downstream exports only** for verification, review or delivery. Existing original source files in any format remain immutable source evidence. Do not edit an exported Word document as a substitute for editing the Google Doc; do not treat a PDF or DOCX review package as current manuscript progress. Export from the actual live revision and verify that revision's rendered output. If native editing, TOC insertion, refresh or other required operation fails, diagnose and exhaust authorized native routes; record the precise blocker, preserve the live manuscript, and never switch to an offline working manuscript to maintain apparent progress.

**Recovery from previous offline work:** preserve the existing offline artifacts as nonauthoritative recovery evidence. Reconcile each verified correction against the current designated native Doc and source, apply only the supported delta in place without overwriting user edits, then read back and verify the native result. Do not count the offline corrections as live-integrated or publication-certified until this reconciliation passes. No change to source identity, access permissions, or Workbench links follows solely from this rule.

### 6.3 Guard direct live-native mutation

For Google Docs, the rendered/extracted text may not be byte-identical to the editable native representation. Footnote anchors, inline objects, smart punctuation, hidden runs, and segmented document structures can make a visually identical string fail an exact replacement.

Therefore, when using direct live-native edits:

1. inspect the live target structure before mutation;
2. use exact current target text/indices/segment identifiers when available rather than assuming an exported extraction is the mutation key;
3. treat body, tables, notes, headers/footers, and other segmented text regions independently when the host does;
4. use batch replacement only when the key is actually present and the operation preserves the relevant structure;
5. inspect returned occurrence/change counts;
6. treat a zero-match replacement as **no translation performed**, not as successful progress;
7. after a batch, re-read the mutated target and confirm the expected text changed before advancing.

For long works, translate in coherent sections/chunks and checkpoint coverage so a skipped surface or failed mutation cannot disappear inside a large completion claim.

**Private quotation batch map and round trip.** Before grouping compatible quotation corrections, bind each reviewed Arabic source location (exact edition, physical page/span and applicable notes/continuations) to the target quotation's native paragraph or segment anchors and current exact revision; record the intended wording or style change and the structures that must not change. Re-resolve any affected anchors if the revision shifts. After the guarded batch, re-read the exact resulting native spans: confirm the intended wording or unchanged wording for style-only edits, quotation scope, attachment and text of affected native footnotes, and distinct anchors or links. An aggregate footnote count does not establish preservation. Reconcile the result privately before advancing and group verified fixes ahead of the formatting profile's terminal pagination/contents check.

**Unify adjacent Google Docs lesson-heading paragraphs without flattening navigation.** Apply this REAL SCALE v4 route only to a verified logical opener currently represented by two adjacent, plain-text native headings in the same tab and segment. Confirm the exact revision, structural adjacency, heading IDs and exact paragraph bounds, and that the affected spans contain no embedded anchors or inline objects. Inspect incoming non-TOC links to the second heading; do not retire a referenced destination unless its link-preserving migration is verified. In a guarded, ordered native batch, let `k = first.endIndex - 1` be the verified UTF-16 index of the first heading's actual hard paragraph newline. Insert literal `U+000B` (soft line break) at `k` and then delete `[k+1, k+2)`, the shifted original hard newline. Use the same explicit native tab/segment on both requests. Confirm this transport preserves the soft-break character on a reversible pilot before using it on the authoritative manuscript. The two requests together preserve text length; reapply the formatting owner's centered 20 pt Amiri bold black styling to both visible lines without disturbing the opener's dedicated page boundary. Re-read after mutation: require one real native heading retaining the first heading ID, retirement of the second heading, unchanged label and title text, one soft break and no collateral structure changes. Inspect an export for the two-line opener; refresh the native contents only at the terminal pagination pass and verify one correct combined entry, displayed page number and destination. If any evidence or operation fails, do not accept the result or simulate the structure with hidden headings.

### 6.4 Serialize multi-book translation; synchronize verified page progress live

When one translation program contains multiple books, **do the actual translation work one book at a time unless the user explicitly authorizes interleaving**. The default is:

> **finish the current book's source→target translation/formatting/QA sequence before beginning translation content from the next book.**

This is a contamination-control rule, not a ban on efficient setup.

- **Mechanical preparation may span the corpus** when mapping is deterministic: create target Docs, resolve source PDFs, establish permissions, attach exact source↔target identifiers, configure progress fields, and prepare tracking infrastructure.
- **Do not interleave translation content across books by default.** Do not alternate source-page batches between different books merely to increase apparent concurrency. This reduces cross-book passage mixing, footnote/citation contamination, terminology leakage, wrong-document writes, and page-counter drift.
- Within the active book, work in coherent source-page batches sized for reliable source reading, mutation, and QA. A batch boundary is a checkpoint, not a reason to switch books.
- Preserve an explicit active-book identity at every mutation: source artifact/book ID, target document ID, source-page range, and current verified source-page denominator. If any one of those is ambiguous, stop before writing.
- A book may move to the next book only after its required translation-text scope is complete and the applicable formatting/structural QA state has been recorded. Publication-ready review may remain a distinct later gate where the project separates translation completion from publication review.

When the translation project designates a **live website/dashboard/status surface** as its progress tracker, treat that surface as an active translation-project artifact, not a passive afterthought. Keep its translation-relevant project records, links, assignments, status/progress fields, and presentation behavior synchronized with verified project truth as those facts change. When the tracker implementation lives in a translator-accessible project repository (for example the Haydari Translation Workbench under `operator-translation/workbench/`), ordinary authorized translation work includes maintaining that implementation/data surface when needed for the workflow; do not require separate hosting-provider access for repository-level website tweaks when repository commits are the deployment path. Hosting/account administration remains a separate authorization boundary.

Treat progress publication as part of the batch commit:

1. translate the source-page batch into the correct target;
2. read back the target mutation and run the batch's required structural/rendered checks;
3. compute progress from **physical pages of the authoritative source PDF** (for example `5/131 source pages`), not target-document pages or unverified extracted units;
4. only after those source pages are genuinely translated and verified, update the project's live tracker to the new exact `X/Y` state;
5. verify the live surface readback shows the same book and same count before treating the checkpoint as externally synchronized.

Do **not** advance the live page counter merely because pages were opened, OCR/transcription was attempted, source text was extracted, or a draft batch was written but not verified. Never count unreadable/uncertain pages as translated.

If the live-progress update fails after a verified batch, preserve the exact unsynchronized checkpoint as pending state and repair the tracker before beginning another translation batch where practical. Do not let the public progress surface silently drift behind the actual translation state. A temporary tracker outage is an explicit synchronization blocker/status, not permission to invent or skip progress events.

The live progress surface should make the whole assigned workload legible without visual clutter: untouched assigned books remain visible at `0/Y`, active work shows `X/Y`, and recent verified checkpoints may form a restrained activity feed. Visual presentation is project-owned; the translation invariant is that the displayed count is exact, source-relative, and synchronized with verified work.

### 6.5 Founder public-access lock for book deliverables and Workbench links

For this founder's book-translation workflow, **public access is part of delivery correctness, not an optional sharing step**.

- **Editable English translation Docs:** every native Google Doc delivered for an English book and every Google Doc linked to the Haydari Workbench must be shared as **Anyone with the link → Editor** before the link is attached or the artifact is reported delivered. A founder-authorized private working Doc is not a delivered artifact; keep it private until the authorized final website-sync/delivery phase. Do not change sharing solely to facilitate drafting or tooling. Specific-user sharing, organization/domain-only sharing, or a link that opens a Request access screen does not qualify.
- **Generated/Drive-hosted book PDFs:** every book PDF created for user-facing delivery/publication must be shared at least as **Anyone with the link → Viewer/Reader** so it opens without sign-in or access approval. If the PDF is accompanied by an editable source Doc, the source Doc still follows the Editor rule above.
- **Verify the permission, do not infer it from the URL.** After create/copy/import/export/upload, read current Drive permission metadata and require an `anyone` permission at the required role before linking or claiming delivery. Copy/import operations can reset sharing and therefore reopen this gate.
- **Workbench linking is conjunctive:** before Operator links an English Book to the Workbench, first verify Drive metadata shows `anyone + writer`; then verify the Workbench/public-recipient path opens without authentication. The Workbench's anonymous reachability probe is a secondary Request-access guard and does **not** substitute for Drive role metadata when Editor permission is required.
- **Existing links encountered during relevant maintenance are in scope:** when auditing or repairing Workbench English-book links, check every currently linked Drive artifact's sharing state and repair any restricted/under-permissioned file when authorized.
- If the available connector/account cannot change or verify the required sharing state, leave the link/delivery blocked and name the permission gap. Do not silently publish a restricted file or call it complete.

This is a standing founder workflow invariant for book translation/delivery and Workbench linking until the founder explicitly changes it.

