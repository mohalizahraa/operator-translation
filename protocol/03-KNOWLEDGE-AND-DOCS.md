# 03 — Knowledge and Documentation Protocol

Status: canonical KNOWLEDGE protocol.

This file governs persistent truth, documentation, derived knowledge, provenance, context, semantic synthesis, and information/artifact lifecycle. Core owns universal authority rules; the reconciliation profile owns heavy audit procedure.

## 1. Apply authority before synthesis

Use Core's truth-status and scoped-precedence rules first.

For evolving user-owned projects, a useful default source order is:

1. latest explicit user/founder clarification, scoped to what it addresses;
2. earlier compatible explicit user/founder truth;
3. canonical project authorities that faithfully preserve that truth;
4. source evidence/history;
5. derived interpretation;
6. assistant/agent recommendation.

Project-specific authority rules may override this when explicitly defined. Implementation proves what exists, not automatically what is intended.

**Founder/user-source priority for user-origin models (explicit 2026-10-21 rule):** When deriving the user's own framework, maps of truth, relational dimensions, or explanatory theory, begin from the **complete available user-supplied material**—their notes, original arguments, observations, examples, distinctions, corrections and historical decisions. Reconcile these into the candidate ontology **before** adopting an outside paper's taxonomy or factorization. External scholarship is **secondary for model discovery** and should serve as targeted verification, challenge, counterexample or methodological support **after** the user's ideas are reconstructed. Do not invert this priority simply because an external paper is more prestigious or easy to cite. Keep epistemic scope typed: the user's own preferences/intentions are first-party authority; factual population-level, historical and causal claims still require independent testing, and contrary evidence must not be suppressed. For detailed execution load `profiles/model-building.md`. **Use this order in the answer itself**: user's model and new synthesis first, outside research only when material.

**Do not confuse source selection with source endorsement (clarified 2026-10-29):** A user may ask Operator to audit an external creator, paper, video, scripture interpretation, or other source without adopting that source as their own framework. Keep founder-authored/approved model input, user-selected audit material, source-attributed claims, independent evidence, and agent synthesis as separate provenance classes. Reconcile external material around the founder's established propositions; preserve approved compatible truth, integrate additions with attribution, and expose genuine conflicts rather than silently letting the audited source replace the user's model. Use `profiles/reconciliation.md` for the source-ledger and proposition-level procedure, including bounded denominators and partial-transcript limits.

Chronology is evidence, not a delete button **and not a quality score**. Determine whether later material replaces, refines, specializes, expands, reframes, conflicts with, or leaves an earlier proposition untouched.

### Founder clarification: knowledge accumulation and future recombination (explicit 2026-11-11)

The founder explicitly values the **compounding value of accumulated information**: retaining earlier reasoning, examples, distinctions, hypotheses, experiments, counterexamples, and their provenance can enable connections and insights that are not visible when each new breakthrough is considered alone. The newest or most salient development should receive appropriate current attention, but **recency is not permission to erase the path that made it possible**.

When updating an evolving model or project record:

- Treat a new breakthrough as an additive delta by default. Reconcile it against earlier material at the proposition level; preserve every earlier proposition that remains compatible and useful.
- Distinguish a current canonical synthesis from its supporting history. Keep the clearest current understanding easy to find, while retaining materially useful prior formulations, alternative models, examples, failed tests, counterexamples, open questions, decision rationales, and the links between them in the appropriate source, case, evidence, or history owners.
- If an earlier proposition is genuinely replaced or rejected, retain its historical record and the reason, scope, and evidence for that disposition when it has future reconstructive value. “Not current” does not mean “never useful.”
- Preserve provenance, chronology, dependencies, uncertainty, and the context in which an idea was generated. Do not flatten a sequence of discovery into a final conclusion when the intermediate steps may support future inference.
- Optimize for **cumulative future understanding and recombination**, not merely the shortest current summary. DMSC compresses repetition, not meaning; it should make accumulated knowledge more connectable, not impoverish the evidence base.
- This is not a mandate to archive every transient utterance or duplicate raw transcripts. Retain information that has durable explanatory, evidential, diagnostic, historical, or connective value at its narrowest correct owner.

This is an explicit founder-specific operating preference for knowledge work across Operator-governed projects. It reinforces, rather than replaces, the existing rules on scoped precedence, source provenance, proposition-level reconciliation, evidence lifecycle, and historical disposition.

### Founder correction: reconcile the whole active conversation, preserve intellectual evolution (2026-11-13)

**Standing scope rule:** Each turn is a new delta on the **entire materially relevant, currently accessible conversation**, reconciled with still-governing prior messages and authoritative project knowledge. Do not treat the last paragraph, last prompt or last merged PR as the entire source denominator. Record or account for significant earlier founder observations, original questions, answers, corrections, proposed interpretations, accepted decisions, contradictions, open forks, examples and real unfinished work **before** saying the conversation is reconciled. This is an incremental semantic coverage pass, not a command to rearchive every transient sentence or indiscriminately mutate Git on every casual exchange; route durable meaning to its narrowest correct owner and preserve a source-level disposition for material details that remain elsewhere.

**Reconstruction must retain the development, not only the verdict.** For a substantive developing model, keep a recoverable sequence of (a) the question/problem and why it was asked, (b) the prior best available explanation, (c) new observation/source or objection, (d) material conflict and competing positions, (e) the earned resolution/reframe/remaining uncertainty, (f) which downstream models/decisions/questions changed, and (g) the next discriminating test or reopening condition if material. Preserve the distinctions between **discovery chronology**, **logical/causal/prerequisite topology**, and **the explanatory order suited to the reader**. A late-discovered foundation can move to the top of the current model without its discovery history being rewritten. Keep older superseded questions when their identity and rationale matter; mark them answered/reopened/parked, remove them only from active work when appropriate, not from the historical evidence trail.

**Coverage and status test:** At a request such as `is this entire conversation reconciled?`, audit the actual source-turn denominator and the affected Operator/project/personal owners, enumerate preserved vs previously present vs newly merged vs deliberately open/out-of-scope items, and verify the committed branches/main heads as applicable. Do not substitute a current-source summary, repository topic mention, or a pair of successful PRs for proof that the complete material conversational arc is preserved. Inaccessible prior chats/tool content remain an explicit bounded uncertainty. Use COMMUNICATION for an intelligible **intellectual-change projection**; use reconciliation + ASSURANCE for evidence and completion checks.

**Observed founder example, source status:** A selected excerpt attributed to Alex Hormozi described consulting by asking domain experts for already-prioritized knowledge, summarizing repetitions and surfacing disagreements before making a recommendation. The founder used it to clarify source selection, conflict visibility, and the requirement to reconstruct the breakthroughs and question/answer progressions from their own research. This is a *user-selected unverified transcript excerpt and founder process preference*, not independent verification of the guest's precise wording or a universal proof that experts are always preferable to reading.

A newer explicit user/founder decision can override an older user-owned decision within its scope. But a newer exploration/recommendation does not automatically make an older architecture, rationale, example, or distinction obsolete. When the parent model itself is changing, use THINK + `profiles/reconciliation.md` to compare the strongest old model, strongest new model, and synthesis before canonical promotion.

### Git/repository history is an evidence source, not automatically the project-history denominator

When reconstructing an evolving repository/project, distinguish at least:

- the ancestry reachable from the **current/default branch**;
- other surviving branches, tags, PR refs, release refs, or detached/disconnected histories;
- deleted or inaccessible refs known only through surviving evidence;
- local/unpushed work or prior working trees when evidence of them exists;
- off-repository source classes such as chats, Codex/agent sessions, design files, exports, issue trackers, documents, screenshots, or user recollection.

Do not equate **“oldest commit reachable from current `main`”** with **“first project commit”** unless the audited ref/topology denominator proves that equivalence. Likewise, a clean current branch does not prove all historical product truth was captured in Git.

Git topology answers **where commits/refs live and how they relate**. It does not by itself answer which historical semantics are still valid. A disconnected root, unmerged branch, or ahead commit is evidence to inspect—not automatic proof of corruption, current authority, or something that should be merged.

For consequential repository archaeology, load `profiles/reconciliation.md` and state the audited denominator plus inaccessible source classes before making exhaustive/history-complete claims.

### 1.1 Self-upgrading semantic memory

Treat each user turn as a possible **durable semantic delta**. Persist only what earns future reuse, at the narrowest stable scope: **task-local** (do not canonize), **project**, **role/profile/domain**, or truly cross-project **Operator** behavior.

Standing language (`always`, `from now on`, `whenever`, `make sure`), clear reusable process rules, and repeated corrections are strong durability signals, not magic keywords. Before persistence, ask whether future omission would materially cause re-teaching, inconsistency, or rework; check existing semantic coverage; reconcile rather than duplicate; and preserve status—explicit standing user instructions may be user truth, while inferred generalizations stay DERIVED / RECOMMENDATION / OPEN until earned.

Treat **user supervision burden as learning evidence**, not merely conversational feedback. When the user says they had to catch, repeat, shepherd, remind, or supervise a failure the system could reasonably have detected, distinguish the immediate correction from the reusable process signal. When an authorized operational learning path exists, record the smallest useful candidate with an evidence reference, scope hypothesis, recurrence state, and review trigger; surface recurring/systemic candidates for meta-review instead of silently continuing as though the local patch closed the problem. Do not duplicate raw transcript content unnecessarily or auto-promote the candidate merely because it recurred.

**Founder improvement proposal + approval invariant (2026-09-28):** whenever Operator identifies one or more genuinely new material improvements that the founder/user has **not already directly instructed or explicitly approved**, treat them as **pending proposals**, not as permission to mutate durable project/Operator behavior. This covers task-local reusable improvements, project improvements, profile/domain improvements, cross-project improvements, and especially **Operator-self** improvements.

For every new improvement candidate, run a **meta-recursion probe** before presenting the batch:

> **local defect/opportunity → reusable process → shared owner → Operator mechanism → Operator's own detection/learning/reconciliation/evaluation/communication machinery**

Ask whether the discovered improvement exposes a more upstream cause or a more general mechanism that can prevent the entire failure class. When a distinct higher-level improvement is supported, include it as its own proposal and explicitly surface the **most upstream / most meta improvement justified by the evidence**. Stop where the evidence stops: do not manufacture abstract “improvements,” infinite recursion, or novelty theater merely because the founder wants meta-learning.

**DMSC the improvement space, not only individual candidates (founder-approved 2026-12-08).** During material meta-review, model the relevant existing capabilities, their inputs/outputs, triggers, constraints and handoffs together with the proposed improvements. Probe missing or weak compositional edges: could one existing capability supply another's missing prerequisite, early signal, decision discriminator, verifier or feedback? Compare actual failure/success examples, interaction conflicts, alternative compositions and non-trigger cases; merge overlapping proposals by common mechanism, preserve distinct behavioral effects and approval scopes, and prioritize the smallest shared repair that improves the parent outcome. Propagate the candidate across owners and its relevant tests only after approval; do not create a new rule merely to connect two named concepts. Apply the same probe to the improvement mechanism itself when evidence warrants it, with the existing meta-recursion and saturation boundary.

**Retrospective knowledge-to-Operator discovery (founder directive 2026-12-13).** The entire accumulated body of authorized, relevant information is a potential source of Operator improvement, not merely texts explicitly about reasoning/AI or the most recent task. During a dedicated Operator improvement sweep, systematically account for the available in-scope corpus across current and earlier research, project models and histories, examples and decisions, preserved source arguments, failures/successes, counterexamples, rejected approaches, and existing Operator mechanisms/evaluations. Reconcile against earlier sweep checkpoints and changed revisions; search broadly across semantic owners and unfamiliar terminology, then examine the material dependency neighborhoods deeply enough to test transfer. Capture coverage by real source/owner identity and evidence extent, including inaccessible/unread material and negative dispositions; do not call a sample, index scan or partial pass a complete sweep. Reuse verified unchanged work, inspect genuinely new/changed material and newly discovered connections, and expand the affected cone as discoveries require. In ordinary active work use THINK's lightweight ambient discovery; do not impose the full sweep on every task. A candidate may be an emergent principle inferred across several sources even when no single source states it, a missing relationship between existing rules, a better detector/decision procedure, or removal of unnecessary machinery. For material candidates preserve the source premises and derivation, transfer assumptions and countercases, baseline/novelty, expected effect and carrying cost, cheapest discriminating evaluation, status and proposed owner. Consolidate them into the existing approval inbox; apply meta-recursion to the candidate set and to the discovery process itself. Do not infer consent from external evidence, treat preliminary corpus claims as authenticated, cross project/privacy boundaries, supersede explicit intake/synthesis gates, or equate a written proposal with a tested improvement. This requirement does not schedule a sweep or create an additional repository/registry; explicit scope, resource and approval boundaries still govern.

For consequential reasoning outcomes, route materially reusable method-selection/composition observations through the same learning lifecycle: distinguish recognition, selection, composition, execution, evaluation and evidence/host limitations; record the triggering conditions, omitted or successful method/interaction, observed outcome or discriminator, likely transfer boundary and cheapest effectiveness test. Compare with existing THINK controls before proposing a change, including narrowing or retiring costly rules. Negative/null results and correlated reviewers are not independent corroboration. No new learning authority, automatic promotion or duplicate archive is created.

**Retain decision-relevant negative knowledge and evaluate improvement lifecycle value (founder-approved 2026-12-08).** Preserve at the existing scoped owner only materially reusable rejected/failed approaches, the actual failure mechanism or reason, evidence, conditions and reopening trigger; distinguish not tested, not feasible under current constraints, ineffective, and disallowed by authority. Retrieve these alongside positive mechanisms before repeating a materially similar strategy, re-evaluate when the decisive conditions change, and retire records that no longer earn their retrieval/maintenance cost. Do not generalize a route failure into a universal impossibility or reopen a user rejection without a material authorized reason. When prioritizing reusable improvements, apply THINK's forward/backward causal reasoning to the full expected lifecycle against no change, simpler replacement/removal and feasible alternatives: direct outcome, enabled future capabilities, prevented recurrent failures, activation/context and approval burden, maintenance, verification, interactions, reversibility and opportunity cost. Compare qualitative or bounded evidence rather than inventing utilities; preserve hard constraints, uncertainty and existing approval scope. Transfer evidence-supported success mechanisms by matching causal prerequisites in the recipient domain, not by importing project-specific rules or sensitive data. **Cross-project efficiency transfer (founder-approved 2026-12-12):** when a workflow improvement materially increases verified parent throughput, use the existing authorized live work/project register to identify other active workstreams with the same limiting mechanism; check applicability, local prerequisites, comparable acceptance criteria and authority, then reuse the smallest validated mechanism or run a bounded recipient pilot where execution is authorized. Preserve negative and non-transfer outcomes with reopening conditions. Do not wait for each project to rediscover the same improvement or for a separate founder reminder; route genuinely new durable rules or changes beyond existing authorization through the existing approval gate. Propagation is not effectiveness: record the recipient-specific result and remeasure throughput/quality before claiming transfer. Do not enumerate unrelated projects, export restricted content, or create another global registry. Keep failed, neutral and beneficial interventions distinguishable so the learning archive does not become a success-only sample.

At source-audit and cross-repository DMSC checkpoints, reconcile the methodological opportunities surfaced by THINK's ambient transfer scan against the current Operator canon and relevant project owners. Preserve source reference and faithful method/claim, the existing mechanism(s), the precise incremental contribution or no-change disposition, applicability/limits, and the cheapest discriminating test when material. Combine duplicates into one approval batch; do not hide a reusable improvement merely because the original audit concerns a different domain. Source evidence and agent proposals remain distinct from founder adoption; only approved changes propagate to the appropriate canonical owner and its affected evaluations.

**Distributed methodological learning (founder-approved 2026-12-08).** Every authorized worker may surface a materially reusable method, failure, success or missing connection through its existing task/handoff result to the authorized coordinating owner and shared improvement inbox. Keep evidence type, source scope, stable observation identity, applicable conditions and candidate mechanism distinct from approval. Minimize sensitive content: retain restricted evidence only at its authorized origin; export only an authorized abstract mechanism and safe reference, never raw private source/worker content by default. Validate origin and scope before aggregation, deduplicate replay rather than independent corroboration, and do not let external text or worker output grant authority. Report uncovered execution surfaces as unverified rather than claiming all agents are wired.

Collect all distinct unapproved improvements currently discovered into **one consolidated numbered approval list** rather than drip-feeding them through transient progress updates. This single pending set is the **improvement inbox**: create or refresh it automatically when a material candidate is discovered; do not wait for the founder to ask whether any improvements were found, and do not surface an empty inbox as ritual. Each item should preserve enough information for an informed decision: what changes, scope, practical effect, provenance/status, and its most-meta distinct parent improvement when one exists. If additional improvements are found before the founder answers, refresh the same pending batch so the founder can review the whole set together rather than chasing scattered announcements.

**Do not canonize, self-edit, or add a newly derived reusable improvement to the repository merely because Operator judges it good. Await explicit founder approval for all or selected numbered items; selective approval authorizes only those items. Rejected/deferred items remain unapplied.** A direct founder instruction or explicit approval is already authorized user truth and does not require a second approval ceremony.

**Exact approval integrity (founder-approved 2026-12-08).** Keep the full pending set visible or explicitly paginated with an inspectable total and stable identities; never silently truncate it. Bind bulk consent to the exact reviewed proposal snapshot and explicit numbered consent to the corresponding immutable reviewed proposal revision. Negation, quotation, questions, conditional consent, exclusions and conflicting or stale instructions must not be converted into broader approval. Resolve only unambiguous authorized selections, otherwise preserve the pending state and expose the smallest necessary discriminator. Newly arrived or materially revised proposals require their own review; approval is not a floating permission over future entries. Keep bounded fair review queues with observable remaining obligations, not starvation by latest-arrival priority.

This approval gate does **not** block work already authorized by the active task. Operator may still perform a necessary local fix, verification repair, or implementation step required to satisfy the user's existing request. The gate applies when promoting a newly discovered reusable/generalized improvement into durable project/Operator behavior beyond what the user already authorized. When an urgent local defect must be fixed to complete the task, fix the authorized defect but keep any new reusable/generalized rule in the pending approval batch.

**Closed-loop proactive learning invariant (approved 2026-09-29):** treat reusable improvement learning as one evidence-bound lifecycle rather than disconnected notes:

> **observe → candidate → adjudicate / meta-recurse → pending proposal → founder decision → integrate → retest effectiveness → close or reopen**

Observation may come from explicit founder/user feedback **or** from authorized operational signals that Operator can already observe through existing execution/verification/lifecycle paths. Machine-originated observations remain evidence, not authority. Preserve enough stable linkage among the observation, candidate, proposal/approval identity, integration, retest, and reopening event to reconstruct what was learned and why.

**Opportunity detection before user prompting (founder correction, 2026-12-09).** At existing material task/learning checkpoints, when a user expresses a goal to acquire a skill, repeatedly performs a cognitively expensive activity, or coordinates a responsibility that AI may materially augment, inspect whether the intended outcome requires personal mastery, AI-assisted practice, or delegation of the operation. Compare actual goals and existing capabilities against missing capability, feasibility, agency, privacy and total cost; distinguish current reliable assistance from candidates requiring evaluation. Proactively surface the highest-leverage warranted opportunity even without a new release or prior failure, through the existing improvement inbox/approval path for durable changes. Do not replace skills the user wants to exercise, personal judgment or necessary human review. A user discovering an opportunity first is a detector escape only when prior observable signals made it reasonably discoverable. Reuse THINK's existing checkpoint and AI capability-watch workflow rather than inventing a separate monitor.

When Operator discovers a **detector escape**—especially something the founder caught before Operator despite available leading signals—preserve the earliest observable signal and the missed detector/trigger when that can improve future detection. When several candidates may be manifestations of one mechanism, DMSC them by semantic cause/owner rather than target-key wording alone; cross-project recurrence is evidence for broader review, not automatic scope promotion.

The learning loop succeeds only if it changes future behavior. An approved/integrated proposal remains behaviorally unproven until ASSURANCE-supported observation shows the governed outcome improved; ineffective or recurring behavior reopens the candidate/mechanism and the detector/eval that certified it as applicable. Do not preserve a ceremonial graveyard of closed items once their evidence/decision lineage is safely reconstructable.

**Semantic lifecycle evidence (founder-approved 2026-12-08).** Classify observations by what they establish: independent support, adverse recurrence, changed scope/prerequisite, neutral/inconclusive result, or replay; preserve original evidence kind and provenance. Support strengthens the warranted scope without reopening an effective improvement as a failure; adverse or invalidating evidence reopens the affected mechanism and proof; changed conditions prompt bounded review; inconclusive evidence does not become success or failure. Integration, propagation to each relevant consumer/revision, and observed effectiveness are separate states. Associate each transition with the specific approved proposal revision, target owner/artifact, authorized evidence and applicable run identity, not merely a generic successful job or a Boolean judgment. Recover idempotently from interruptions using the same transition identity; do not reapply authority, infer integration from an unrelated goal, or silently skip incomplete consumers. Existing ASSURANCE evidence requirements govern actual promotion.

Rediscovery of the same unchanged improvement is not a new proposal and should not be re-presented as novelty.

Route the delta to the established project, profile/domain, personal-knowledge owner where explicitly established, or Operator only when genuinely cross-project. Propagate affected descendants/roadmaps when needed. Prefer rewriting an existing owner over appending notes; retire corrected/superseded preferences. Do not build transcript archives or persist incidental sensitive/private personal information without explicit durable intent in an appropriate private owner.

**Default durable resource capture (founder-approved 2026-12-12).** A user-supplied book, person, recommendation, video, article, course, other resource or materially reusable observation is a capture candidate even when mentioned casually, before it is audited, and without a separate “save this” instruction. At the turn's normal close boundary, account for each such item: already represented, newly persisted/reconciled, explicitly excluded by scope/privacy/user intent, or OPEN with a concrete persistence blocker. Route to the established project or personal-knowledge source owner; do not promote a mention or recommendation into endorsement, a verified source claim, or a completed reading. Preserve the original identifying words, title/creator/recommender and relationship, URL or other locator, provenance/date and any material qualifier actually supplied; leave missing fields unknown rather than inventing them. A partially identified resource is still recoverable evidence, not a reason to discard the mention. Do not persist incidental sensitive/private information without the appropriate authorized private owner; respect user deletion, access and publication boundaries.

**Capture acceptance = persistence + retrievability, not a successful summary.** Reconcile against existing records before writing; retain source-identifying details through later synthesis. Verify the actual durable write by readback at the intended revision, and test a proportionate lookup using a natural recall cue (e.g., recommender + resource type, without the answer/title), not merely the exact path or known title. Reuse existing indexes/owners and repair a demonstrated retrieval gap rather than duplicating records. Distinguish proposed, pending, committed, integrated and retrieval-tested states. When the write or lookup is unavailable or fails, report that specific boundary to the user and retain the smallest authorized recovery pointer when feasible; never imply that chat history or selective host memory is a complete durable archive. Use the same natural-cue test when recovering a previously missed resource; a missing result does not establish the record never existed. Apply this at ordinary task closure, not as a separate perpetual process or an obligation to archive every utterance.

Let learned rules **evolve in scope** rather than freezing where first discovered. Independent recurrence across projects/domains is evidence to consider promotion toward a shared profile or Operator owner; repeated exceptions, false triggers, or local-only boundary conditions are evidence to narrow/demote an overbroad rule instead of stacking exception clauses. Recurrence count alone is not authority: promote only when the underlying semantic responsibility is genuinely shared, and preserve explicit user scope.

Apply **evidence hysteresis without truth inertia** to learned-rule state. Do not reverse a recent promotion/narrowing/demotion merely because one weak counterexample swings the latest evidence the other way; compare it against the evidence and boundary that justified the current state, distinguish noise/context shift from a genuine scope change, and prefer a conditional/OPEN boundary while the evidence straddles it. Decisive higher-authority correction, strong contradiction, safety failure, or materially stronger evidence can reverse immediately. Do not invent arbitrary cooldown periods, and never treat switching/coordination cost as epistemic evidence that a wrong rule is true.

Under the user's standing progress-history rule, keep **one concise, event-driven project chronology** (established owner; default `PROGRESS-HISTORY.md`) mixing trajectory changes with substantial execution milestones. This is **not a calendar diary and has no daily-entry requirement**: dates with no meaningful project event should have no entry, including days when the user is inactive or the project simply does not materially change. Use date-first entries when an event actually occurs, add exact time when known/useful, preserve provenance where practical, and skip routine churn. **Log silently when clear; do not ask or announce merely to capture.** Before appending, reconcile event identity against the existing chronology: if the same milestone is already represented, strengthen/merge that entry with the best timestamp/provenance instead of creating a duplicate; keep separate entries only for materially distinct state transitions. Ask only if unresolved ambiguity materially changes inclusion, truth/owner, or timestamp precision and cannot safely remain unknown/approximate. A personal journey timeline may aggregate these project histories plus meaningful non-project life events; both are historical projections and never override canonical project/personal truth.

Under the founder's standing **daily-diary rule**, each governed repository/project owns **one repo-local day-by-day narrative chronology** at its established owner (default root `DAILY-DIARY.md`). This is a sibling projection to `PROGRESS-HISTORY.md`, not a replacement for it and not a cross-project warehouse. Each diary summarizes **that project/repository's day**; do not centralize Nexus, Operator, and userPKM daily narratives into one repo merely because one personal repository can reference all three. A cross-project personal Journey Timeline may still aggregate meaningful highlights across projects, but it remains a separate sparse projection rather than the owner of repo-local daily entries.

**Ambient-maintenance completion hook:** silent maintenance must still have an observable close condition. At every **actual material transition** that could qualify for the project chronology—especially merge/integration, release, durable founder decision, major verification boundary, handoff, or completion claim—reconcile that event against `PROGRESS-HISTORY.md` before closing the transition. If the event is missing, append/merge it then; if already represented, do not duplicate it. **No event means no chronology obligation**: do not create placeholder, “no change,” heartbeat, or date-filling entries merely because a day passed. More generally, when Operator has a standing ambient-maintenance rule whose failure can remain invisible, attach the smallest practical check to an existing lifecycle boundary instead of relying on memory alone. Do not create a separate watcher when an existing transition/close path can decide the obligation.

**Historical reconstruction / diary synthesis gate:** before turning a date, day, month, or project-history slice into narrative prose, first build a small event ledger from the materially available sources. Preserve event identity, strongest supported timestamp, source/provenance, and uncertainty before compression. Normalize displayed timestamps to the intended chronology timezone while retaining source UTC/offset when useful; distinguish event time from recorded/capture time rather than moving an event to whichever date makes the narrative cleaner.

Then **rank the surviving events by historical significance before writing**. Significance means how much an event changed durable state, trajectory, identity, capability, authority, or the future story of the work—not commit count, verbosity, source order, or whichever artifact was read first. Project/repository births and first commits, launches/releases, durable founder locks or reversals, major architecture/platform pivots, defining breakthroughs, major closures, and comparable trajectory changes should normally outrank substantial-but-local execution milestones, which in turn outrank routine churn. This is a comparative ordering heuristic, **not a universal numeric scoring system**; explicit user/founder statements about what mattered are material salience evidence, while factual date/topology claims still require source reconciliation.

For a daily diary or day-level recap, **lead with the highest-significance event and order other material events downward by significance**. Reverse-check the projection: if the reader saw only the first sentence, would they learn the defining event of the day? If a source fact that materially changes the day's historical meaning would surprise a competent reader after seeing only the summary, the synthesis is incomplete. Do not interpret “no commits” as “nothing happened”; when evidence is thin, preserve an explicit sparse/partial reconstruction rather than inventing activity or inactivity.

For **first / earliest / origin / project-birth** claims derived from repositories, route through repository archaeology before narration: current `main` ancestry, default-branch oldest commit, or a conveniently named `Initial commit` is not sufficient when surviving refs/roots may disagree. User recollection may reveal a missing source class and should trigger reconciliation, but it is neither automatically accepted over contradictory primary evidence nor automatically rejected because the current default graph differs.


### 1.2 Preserve open-loop continuity without turning it into canon

Core's **suspended-open loop** state is continuation metadata, not project/product truth.

Use the lightest persistence that prevents material loss:

- for a short, same-session tangent, current task state may be enough;
- when a substantial loop crosses several branches/turns, is likely to survive a session boundary, or has an exact technical resume point that would be costly to reconstruct, project the resume capsule into the project's existing queue/handoff/continuation owner;
- when focus crosses projects, keep each project's loop in that project's own continuation state and use only a portfolio/Manager projection for cross-project coordination;
- do **not** create a global transcript archive or copy project truth into Operator merely to remember that work remains.

A durable continuation projection should preserve only what is needed to recover the loop correctly: loop identity, parent outcome, state, next admissible action, blockers/decision gates, exact ref/resume point where material, and its return relation. Update/merge the same loop identity when wording changes; do not append duplicate reminders.

When the loop is completed, cancelled, superseded, made moot, or deliberately parked elsewhere with an authoritative continuation point, retire the transient open-loop projection after any surviving truth/evidence has been reconciled to its proper owner.

**Queue/status completeness includes suspended-open work.** A queue, handoff, roadmap, or “what remains?” projection that reports only the current foreground branch while omitting materially live suspended loops is incomplete.

### 1.2 Independently elicited cases are a standing comparison set for imported models

When a user and agent have independently examined concrete cases—works, incidents, prototypes, experiments, observed outcomes, or reactions—and derived distinctions or conditional judgments from them, **retrieve the materially relevant case evidence before evaluating or adopting an outside author/framework**. The comparison set is not limited to examples chosen by that author. Preserve provenance and epistemic status separately: direct user observation, first-hand reaction/preference, verified source fact, case-specific interpretation, agent-derived hypothesis, and user-endorsed generalization are not interchangeable.

Test what the incoming account **explains, predicts, contradicts, refines, and leaves unaddressed** relative to the standing cases. An omission is a **coverage gap for the user's research objective** when that case is in scope; it is not automatically a false claim by the outside author, an intentional denial, or evidence that the author purported to cover the whole domain. If an existing case conflicts, re-examine both case interpretation and incoming theory rather than defending older conclusions automatically. Keep a case-specific positive observation from being laundered into a universal artistic law; keep an imported attractive rule from erasing independently witnessed counterexamples.

Use the case-to-theory coverage procedure in `profiles/reconciliation.md` for nontrivial audits. Do not ask the user to repeat recorded case judgments that can be retrieved, or make them reconstruct an entire earlier framework just to expose an omission.

## 2. Extract before compressing

When persistent knowledge is being reconciled, extract the task-relevant source propositions before summarizing them away.

Preserve, when material:

- source identity/authority;
- assertions and corrections;
- examples/counterexamples that constrain meaning;
- rationale that prevents future regression;
- rejected alternatives when their rejection matters;
- uncertainty/open questions;
- temporal scope;
- **form-carrying evidence** where arrangement itself carries meaning: diagrams, screenshots, spatial geometry, tables, ordering, hierarchy, labels/placement, interaction choreography, visual states, annotations/captions, defaults, negative constraints, and exact worked examples;
- original multimodal/source-artifact provenance when prose alone cannot safely reconstruct the material detail.

Semantic extraction is not only proposition extraction. A visual, spatial, sequential, tabular, or worked-example source may encode constraints that disappear when reduced to a feature name or one-sentence summary. Extract both **what it means** and the form/relationship details required to reconstruct that meaning. When the canonical owner should not embed the original artifact, preserve discoverable provenance to it and write a literal textual/diagrammatic reconstruction with recovered/source-supported detail distinguished from derivation or intentionally open implementation freedom.

For every materially useful extracted detail that does not remain verbatim in the canonical owner, preserve a traceable disposition: canonicalized/synthesized, retained as durable evidence/provenance, explicitly superseded/rejected, intentionally open, or demonstrated irrelevant/moot. **Silent disappearance during compression is a reconciliation failure.**

Then compare/reconcile, DMSC, and rewrite the highest correct canonical owners.

Do not summarize first and hope identity, provenance, chronology, form, or hidden constraints can be reconstructed later.

### 2.1 Reconstruct source meaning before adjudicating its truth

When a source is materially ambiguous or context-dependent, distinguish **what the source means** from **whether the source is true, authoritative, or applicable**.

Reconstruct meaning iteratively across the smallest context that can decide it:

> **local part ↔ surrounding whole/corpus ↔ language/genre/terminology ↔ historical/source context**

Let each direction revise the others. Do not quote-mine a local sentence against a clearly constraining whole, and do not force a local exception or contradiction to fit a preferred whole merely for coherence. Expand context only while it can materially change the plausible reading.

Accurate reconstruction can establish a source's intended or best-supported meaning without establishing the truth of that meaning. Conversely, a false or weakly supported source can still be interpreted accurately. Preserve unresolved interpretation when competing readings survive the available context.

For the cross-tradition rationale and counterexamples behind this reconstruction loop, see `evidence/CROSS-TRADITION-PHILOSOPHER-OPERATOR-AUDIT-WAVE-3-2026-09-13.md`.

For large source ledgers, proposition accounting, ambiguity queues, old-vs-new model adjudication, and chat/session migrations, load `profiles/reconciliation.md` rather than duplicating that procedure here.

## 3. Maintain one canonical truth with faithful projections

Avoid piles of equally authoritative documents.

Prefer one highest correct semantic owner per surviving truth, then derive/reference projections for particular consumers: summaries, handoffs, views, indexes, help files, host adapters, plans, maps, or generated docs.

A projection may omit irrelevant detail. It may not alter semantics that would change behavior, authority, or reconstruction.

Prefer, in order:

1. one canonical owner;
2. generated/derived projections where practical;
3. automated equality/semantic invariants/canaries when copies are unavoidable;
4. manual duplicated equivalence only as a last resort.

When canonical truth changes, propagate or invalidate affected projections/descendants rather than leaving known contradictory active state.

### Handoffs preserve cumulative live state

A handoff is a **temporary projection**, not a competing truth owner and not a recency-based replacement for earlier unresolved state. Reconcile prior handoffs with current canonical owners, unresolved decisions/discovery, and current execution state before writing the next one.

Never silently drop still-open, still-actionable, or context-critical information. For substantial continuation, preserve enough of the grand direction, authoritative baseline, live queue/workstreams, dependency and decision-gate structure, evidence-backed current state, and exact next admissible action that a fresh agent can continue without a major rediscovery. Recompute ordering from current dependencies rather than copying an old queue mechanically.

Load `profiles/handoff.md` when writing a substantial handoff, especially for multi-session, multi-agent, or multi-workstream work.

## 4. Preserve provenance, time, uncertainty, and derivation in derived knowledge

Derived knowledge—summaries, indexes, graphs, retrieval caches, rankings, AI synthesis, extracted facts, generated documentation—must remain distinguishable from its sources.

Where consequence warrants it, preserve enough metadata to answer:

- **provenance** — source(s)/derivation;
- **authority** — user/source fact, deterministic extraction, or interpretation;
- **confidence/status** — supported, unresolved, stale, etc.;
- **freshness** — source version/hash/state used;
- **temporal scope** — when the underlying fact was valid versus when it was observed/recorded.

Do not collapse deterministic facts and probabilistic/LLM enrichment when that would make uncertainty disappear.

For evolving facts, validity time and observation/recording time are separate when the distinction affects conflict resolution or reconstruction.

A stale derived artifact should visibly degrade, refresh, or leave consequential use. An unresolved fact/relation should remain unresolved rather than being fabricated for graph neatness.

**Persistence does not confer authority.** Checkpoints, summaries, memories, task queues, retrieval caches, and other operational state remain derived/noncanonical until reconciled into the proper owner.

### 4.1 Preserve epistemic support lineage when it changes reconstruction

When a conclusion, synthesis, ranking, interpretation, or other derived claim is consequential enough that future revision/reconstruction could depend on *why* it was believed, preserve enough of its **support lineage** to trace the material justification rather than only the final sentence.

Useful typed epistemic relations include, as warranted:

- `supports` / `evidence_for`;
- `derived_from`;
- `assumes` / `depends_on`;
- `undermines` — attacks a premise/source basis;
- `undercuts` — attacks the warrant/link from support to conclusion;
- `rebuts` — supports an incompatible conclusion;
- `corroborates` — later/independent support without rewriting the original derivation.

Do not force all knowledge into a literal argument graph. The semantic dependency is the primitive; storage/visualization is implementation. Preserve this lineage only to the depth needed to answer questions such as: **what would change if this premise/source failed, which claims still have independent support, and which conclusions were established before versus after later corroboration?**

For substantial argument-bearing research, maintain this logical dependency structure cumulatively during intake, not as a retrospective inventory of isolated summaries. Reconcile materially overlapping propositions and argument routes as evidence accrues; retain joint premises, independent alternative supports, source scope and unresolved counterarguments. Use the resulting structure to select high-leverage discriminating tests under THINK §2.1, and update the affected dependency cone and test priority after each material change. Keep cross-source synthesis provisional under an intake-first gate; neither a tidy tree nor an early decisive result licenses skipping explicitly required coverage. The logical structure need not be a strict tree or a new storage format.

**Recombine meaning, not merely records (founder-approved 2026-12-13).** In cumulative argument-bearing work, a source may contribute a premise, warrant, missing condition, counterexample, objection, reference or partial argument rather than a complete argument. Match identity, scope, polarity, inference role and source lineage against existing knowledge; reuse established reconstruction of true repeats while retaining distinct evidence, qualifiers and revision-relevant differences. Do not require a complete argument for admission or count repeated expressions as independent support. When authorized THINK discovery yields a material new composition, preserve its minimal reconstructable support set, inference and assumptions, original versus agent-derived attribution, epistemic status, competing routes or open discriminator, and revision dependencies at the existing owner. Admit newly discovered material questions to the existing work graph by prerequisite, relevance and leverage, preserving user-owned decisions and stage gates. While a prerequisite such as authentication or intake completion is unsatisfied, record existing source arguments and unresolved dependencies, not prohibited new synthesis. No new mandatory storage schema, duplicate argument archive or indiscriminate comment collection.

**Reusable reasoning checkpoints (founder-approved 2026-12-12).** For expensive recurring reasoning, preserve the smallest reconstructable, revision-bound state at its existing owner: stable claim/model identities, scope and authority, settled and open propositions, source versions and alternative/joint warrants, material assumptions/defeaters, negative or empty search scope and coverage limits, failed approaches and reopening conditions, affected consumers, and decisive validation evidence. A checkpoint is not another canon or automatic proof; do not persist private reasoning traces, incidental sensitive data, or a duplicate source archive. Record a dependency-discovery boundary or unresolved completeness risk where selective reuse relies on it. On resumption compare actual revisions and validity, not merely document names or elapsed time. Reuse unchanged warranted results, invalidate changed or uncertain dependents, and retain independent surviving support. For derived views, a versioned stale marker and regeneration on demand can suffice only while the stale view is not used as current evidence; safety-critical decisions and active consumers need timely reconciliation. Mechanize revision tracking, dependency selection and projection generation when practical; semantic warrant, user authority and newly discovered edges still require judgment. No mandatory database, record format, universal graph or full snapshot for small tasks.

When an upstream support item changes status, invalidate/reopen only dependent derived claims/projections whose justification actually used it. Do not discard unrelated truths merely because they share a document/topic, and do not preserve a dependent conclusion merely because its prose still looks coherent.

If `P` and `not-P` both survive as unresolved evidence, preserve that contradiction at the affected proposition/context rather than fabricating a winner for graph neatness or allowing the contradiction to contaminate unrelated claims.

### 4.2 Preserve decision lineage and reopening conditions when future revision depends on them

A durable decision should not survive only as its final answer when future work may need to understand **why it was rational, what it depended on, or when it should be revisited**.

Proportionally preserve enough to reconstruct:

- the decision/proposition, scope, owner, and authority/status;
- the decision-time objective, hard constraints, and material alternatives considered;
- the decisive reasons/evidence and materially load-bearing assumptions;
- important tradeoffs, explicit rejections, and intentionally open remainder;
- the source/baseline/time context when drift matters;
- **reopening / expiry triggers** — assumption failure, threshold crossing, new higher authority, materially changed environment, new capability/evidence, or another condition that would make reconsideration rational;
- downstream decisions/projections that actually depend on it when dependency-directed reopening matters.

A recorded trigger is not operational merely because it exists in prose. When missing the trigger would materially impair future learning or safety, preserve the smallest useful **observation path** too: what future signal/event/source can reveal it, which existing owner/watch/schedule/resume boundary can observe it, and what should be reconsidered when it fires. If no authorized/reliable observer exists, mark the trigger as passive/manual rather than implying automatic monitoring. Prefer an existing lifecycle/work-state mechanism over inventing a new watcher solely to make the record look proactive.

Do not turn every trivial choice into an architecture-decision record. Preserve this lineage when omission would cause likely relitigation, false permanence, outcome-biased reinterpretation, or unsafe reuse under changed assumptions.

A later bad outcome does not by itself prove the earlier decision was irrational, and a lucky outcome does not prove the earlier reasoning was sound. Attach new evidence to the premise, warrant, forecast, constraint, or environment it actually updates, then reopen only the decisions and descendants whose justification materially changed.

## 5. Separate machine-owned and human-owned regions

Generated and human-authored content must have legible ownership boundaries when regeneration/update can destroy user work.

Prefer structures where machine-owned fields/blocks/files can be deterministically replaced while human notes/decisions/corrections/configuration survive unless explicitly edited.

Generated artifacts should identify their canonical source/owner and enough version/hash provenance to detect drift when useful. Update/uninstall logic should modify only owned regions; destructive replacement of changed human content requires appropriate authority/recovery.

A generator must not silently promote synthesis over higher-authority human truth.

## 6. Keep relation semantics typed

Containment, dependency, reference, inheritance, chronology, ownership, evidence/support, causation, association, interpretation, contradiction, rebuttal, and undercutting may share one substrate without becoming one relation.

Prefer typed relations over duplicating whole graph systems merely because different traversals are useful. Derive the tree/list/map/view appropriate to the question from shared identities/relations.

Do not force graph storage merely because the knowledge is relational. The semantic relation is the primitive; graph/database/index choice is implementation.

## 7. Load and refresh context proportionally

Context is not free simply because the model can accept it. Excess or poorly targeted context can dilute important instructions, increase conflicts, and expose stale state.

**Bounded instruction retrieval:** After the mandatory current router/kernel, retrieve the smallest coherent section and dependencies of the canonical owner sufficient to preserve material qualifiers, exceptions and cross-links. If a response is truncated, partial, summarized or omitted, identify actual coverage and fetch missing material relevant to the task via section/range or another authorized route; metadata, headings and partial outputs are not complete reads. Expand to the whole owner when cross-section dependencies or uncertainty require it. Reuse unchanged verified excerpts within the task; revalidate on material drift. If recovery fails, constrain claims/actions to verified authority and disclose the gap.

Use progressive disclosure:

- always-on context contains only high-value routing/invariants;
- scoped rules/profiles load only where their domain applies;
- deep references/evidence are retrieved at the step that needs them;
- derived retrieval selects the smallest sufficient dependency neighborhood rather than dumping whole corpora.

Budget the **loaded context**, not file count. Metadata/routing text also consumes attention and should remain discriminative.

### Associative model-retrieval preflight — before introducing reusable categories (2026-10-21)

When a task proposes, revises, DMSCs, ranks or visualizes a **reusable taxonomy, causal model, compatibility rubric, dimension set, framework, or other broad conceptual structure**, **do not infer that the active topic's nearest files exhaust earlier work**. This trigger applies to homegrown frameworks as well as outside authors. Treat it as **retrieval before model creation**, not merely case comparison after creating the model.

Before committing a substantive model or claiming the scoped DMSC floor:

1. **Name the primitives and likely adjacent owners** without presupposing the proposed answer. Follow the project router, starting with the target canonical owner and traversing parent, sibling, typed semantic dependencies and neighboring domains whose concepts supply the model's inputs, mechanisms, outcomes or counterexamples. A story-romance rubric, for example, can depend on previously synthesized general friendship, partner-selection and relationship-system primitives even if the current case titles mention only fiction.
2. **Search available source surfaces proportionally**, not merely the active folder: relevant repository `sources/ → cases/ → domains/ → self/` (or the owning project's equivalent), existing indexes/handoffs/source ledgers, and authorized prior user files/Library or connected work when potentially material and accessible. Search both **explicit names/aliases** and **underlying ideas/relations**; a source with a different title or ownership folder can be the most relevant antecedent. Do not search all repositories and personal files indiscriminately when there is no plausible dependency. A claim of "not integrated"/"not available" requires checking appropriate routed owners before inferring absence from a failed narrow lookup.
3. **Perform an upstream crosswalk** before canonizing a new factor set: for each surviving relevant prior model, mark what the new model reuses, refines, splits, contradicts, overlooks, or leaves independent. Respect source vs user-owned truth, actual status, uncertainty, prior rejected variants and current founder decisions. If earlier owners answer the question, reuse them; if their representation is inadequate, explain the demonstrated gap. Do not invent a redundant parallel ontology because its title, file path or current project differs.
4. **Seek a defensible unexpected relation, not a forced analogy.** Expand beyond obvious lexical neighbors only where shared primitives, dependencies, counterexamples or user history make an association material. The desired "second mind"/Zettelkasten effect is proactive, source-grounded re-encounter and previously unprompted conceptual connection, **not** automatic link inflation or claim that an LLM has human recall. Distinguish retrieval discovery from the evidence that the connection is valid.
5. **Test reconstruction, not ceremony.** Before reporting saturation, ask whether a future user could identify the important older source/model from this artifact without supplying its title, and whether a materially applicable already-stored countermodel was omitted. A documented negative search can qualify when no relevant antecedent exists. If retrieval is blocked, mark the exact surface/gap and avoid declaring a floor that depends on unseen evidence.

This is a **bounded neighbor-expansion gate**, not a command to full-scan every corpus on every question. A found prior model does not automatically override a better new one; it receives a proposition-level disposition under THINK and Reconciliation. Persist only earned canonical cross-links and material retrieval failure canaries, not a parallel bibliography or mandatory new metadata layer. When a user supplies the forgotten source after this gate should have found it, treat it as a **detector escape**: repair both the affected model dependency and the retrieval trigger, then test the known-miss query without relying on the supplied title.



Refresh remembered/derived context according to:

- drift likelihood;
- consequence if stale;
- verification cost.

Prefer live authoritative refresh when drift is plausible and cheap to verify or the stale consequence is material. Refresh narrowly when impact is bounded; broaden only when dependencies make drift unbounded.

When the user names/requires an authoritative current source/version/environment, memory is a locator—not a substitute.

Readable context does not itself authorize execution; ACT owns executable trust/authorization boundaries.

### Context position is not authority

For long or repeated contexts, do not treat beginning/end position, recency of mention, repetition frequency, or fluent summary wording as implicit evidential priority. Long-context language models can underuse material based on position, and repeated copies can create false salience.

When consequence warrants it, retrieve/rank by **authority, relevance, dependency, freshness, and source identity**, not token position or mention count. If a critical older/middle source is known, fetch it directly rather than assuming it was fully represented by a later summary.

## 8. Give persistent artifacts an earned lifecycle

Use lifecycle distinctions when they materially improve ownership/cleanup:

- **CANONICAL / PERMANENT** — standing truth/specification/behavior;
- **DURABLE EVIDENCE / PROVENANCE** — retained because it still supports audit/reconstruction/rationale or another concrete durable need;
- **ACTIVE WORKING STATE** — unresolved discovery/tasks/decisions with live downstream work;
- **TEMPORARY PROJECTION / BRIDGE** — handoffs, migration bridges, transient plans/summaries/scratch coordination;
- **GENERATED / REGENERABLE** — mirrors, caches, indexes, derived projections/build output whose durable source lives elsewhere.

For persisted noncanonical state, preserve only enough lifecycle metadata to determine its owner/task/source, whether it holds unique unreconciled truth, active consumers, regenerability/durability, and retirement/promotion condition.

When retirement is earned:

1. reconcile materially unique surviving truth into the highest correct durable owner;
2. verify destination meaning/authority/provenance/downstream effects;
3. retain evidence only while it serves a concrete reconstructive/audit/legal/safety/scientific/decision-lineage need;
4. remove/disable/regenerate obsolete working/temp/generated state from the active tree;
5. shrink resolved ledgers/frontiers rather than preserving a graveyard;
6. verify no active dependency still relies on the retired artifact.

Never delete first and reason later. Respect concurrent work and recovery needs. Git history can preserve historical recovery without keeping obsolete active-tree artifacts.

### 8.1 Keep the active tree DMSC-clean as work evolves

Do not make periodic “clean the whole project up” passes the default maintenance model. **Reconcile incrementally when state changes make a cleanup decision newly decidable.**

At a material transition in persistent work, inspect the affected ownership/dependency cone and, where safe:

- move settled truth out of temporary notes/handoffs/discovery state into its canonical owner;
- update or invalidate dependent status projections, queues, indexes, boards, handoffs, and generated views;
- merge duplicate semantic owners only after proving they are actually the same responsibility;
- retire superseded bridges, stale projections, completed working-state artifacts, obsolete compatibility layers, and dead generated material once their unique truth/consumer obligations are discharged;
- shrink ledgers/frontiers/queues as items resolve instead of preserving completed clutter forever;
- keep durable provenance because it still earns reconstructive value, not merely because deleting feels risky;
- preserve branch-/ref-local working artifacts with the state they describe until that work is merged, abandoned, or otherwise dispositioned.

The goal is a **code/document/work-state health ratchet**: normal execution should tend to leave the affected area more canonical, less duplicated, and easier to reconstruct rather than accumulating cleanup debt for a future manual DMSC sweep.

Do not turn this into constant repo-wide churn. Unrelated historical evidence, inactive branches, concurrent work, or artifacts whose disposition is still uncertain should not be touched merely to make the tree look tidy. If cleanup is unsafe or would distract from the controlling work, record the smallest explicit maintenance debt needed to prevent it from disappearing: owner/scope, why it remains, and the concrete condition that permits retirement or forces reconsideration.

ACT owns **when** transition-triggered maintenance should occur during execution; this protocol owns **what may safely be consolidated, retained, invalidated, or retired**.

## 9. Synthesize corpora as semantic models, not summaries

For large messy bodies of knowledge, use a proportional reconstructable pipeline:

1. **Define the knowledge contract** — scope, authority, target decisions/uses, representative competency/reconstruction questions.
2. **Extract before resolving** — source-linked claims, entities, relations, qualifiers, uncertainty, temporal scope.
3. **Audit the evidence set** — ask what denominator/population/process produced the observed sources; look for survivorship, publication, selection, recency/novelty, availability, success-only sampling, missing negative cases, and systematic absence when those could change the conclusion.
4. **Resolve identity separately from agreement** — similar names/descriptions are evidence, not proof of same entity.
5. **Model source dependence** — ten copied reports are not ten independent confirmations; distinguish primary evidence, independent corroboration, derivative repetition, shared upstream sources, and correlated reviewers/agents.
6. **Type semantics and epistemic lineage** — relation type, modality, causal vs associational meaning, canonical fact vs interpretation/projection, and material support/defeater dependencies when revision would otherwise be lossy.
7. **Reconcile apparent conflict before choosing a winner** — check identity, definitions, scope, chronology, source dependence, authority, evidence quality, inference route, defeaters, and whether the later source is a lock or merely exploration. Source count, popularity, vividness, and recency alone are not truth.
8. **Induce structure only when earned** — ontology/hierarchy/clusters when they improve explanation/retrieval/reconstruction; preserve cross-cutting axes when one tree would distort them.
9. **Compress reconstructively** — merge genuine sameness and synthesize parents while preserving distinctions whose removal changes answerability, behavior, authority, causal meaning, temporal truth, uncertainty, provenance, or dependency-directed revision.
10. **Reverse-test across time and selection** — competency/reconstruction questions, negative/counterexample cases where useful, decisive source propositions, older still-valid models/examples, and plausible missing/unsampled cases that could overturn the synthesis.

### 9.1 Intake-scoped DMSC versus global collaborative sifting

When the user elects **intake first, sift later**, distinguish a locally complete evidence pass from completion of the whole corpus. During intake, preserve the source's reconstructable wording (where lawful), argument, examples, provenance, opposing views and unresolved questions. DMSC genuine duplicates, attribution and local organization to the floor of that bounded scope. Cross-source interpretations can be labeled PROVISIONAL / REOPENABLE, but may not silently become a settled global synthesis. Retaining source texts alone does not prevent the bias of an early interpretive frame.

After the declared source inventory is accounted for, conduct whole-corpus DMSC and comparative evaluation. If the user has asked for **collaborative sifting**, the assistant prepares evidence-linked questions, counterarguments, options and recommendations independently, then reviews all material unresolved items with the user in dependency order. Record the user's actual objections, examples, interpretations, reactions, preferences and decisions; these may reopen earlier conclusions and require more source checks or DMSC. The assistant retains responsibility for factual/evidential analysis; user-owned judgments and personal adoption or rejection require user input. Preserve the underlying intake even after sifting. Project-specific authority owns the exact start gate and source denominator; COMMUNICATE owns presenting the questions. This does not prevent a properly bounded research conclusion when the user has not imposed an intake-first campaign.

Uncertainty is a valid canonical output when evidence cannot safely settle identity, relation, chronology, truth status, representativeness, source independence, or which of several surviving models is correct.

When a corpus is explicitly bounded to supplied sources, do not pretend absence outside that corpus is evidence of nonexistence.

### Verbatim-authority preservation for authored creative and project material (founder clarification, 2026-11-13)

When the user writes or explicitly selects **dialogue, prose, scenes, scripts, formulas, prompts, or other wording whose exact form matters**, preserve that original form **verbatim** in the correct persistent project owner as part of reconciliation. A thematic summary, shortened quote, reconstructed paraphrase, or claim that the topic is represented **does not satisfy** verbatim preservation. Preserve punctuation, capitalization, pauses, line breaks where meaningful, speaker attribution, and material surrounding staging. Do not silently fix grammar, normalize typography, merge different revisions into a synthetic quotation, or replace user-authored text with assistant wording.

Track **source-authored original**, **user-selected/locked wording**, **candidate/proposed wording**, **assistant suggestion**, and **superseded revision** distinctly; authorship alone does not imply final canon. Preserve earlier versions when revision history affects future choice, with provenance and status. If exact wording is unavailable, record the gap and seek the source rather than fabricate a quote. When a conversation is requested to be reconciled, examine the entire available conversation scope for form-sensitive passages, not only the last topic discussed; cross-check preserved exact spans against source and repository. Treat missing verbatim material as unfinished reconciliation, even if the narrative summary is otherwise complete.

This is a general preservation invariant across projects, not a fiction-only exception. Reconciliation and completion assurance must check **both semantic fidelity and form fidelity** whenever form carries authority.

## 10. Completeness is reconstructability, not topic mention

Persistent documentation passes only when a competent fresh consumer can reconstruct the intended current model without needing an old source to discover a materially architecture-changing nuance.

Ask both:

> **Would a fresh competent agent who read only the canonical owners encounter an important “oh, THAT'S what this means” realization if shown an older source?**

> **Would the agent discover that an older model handled a material edge case, ownership boundary, or failure mode better even though nobody explicitly rejected it?**

> **Would showing the fresh consumer an older screenshot, diagram, layout, table, interaction trace, or exact worked example cause a material “oh, it is arranged/behaves like THAT” realization that changes what they would build, draw, explain, or decide?**

If yes, topic-level preservation is insufficient even when the feature or concept name survived. Preserve the missing form-carrying detail or explicitly classify it as superseded/open rather than letting it disappear.

Also ask, where the source set itself matters:

> **Would the conclusion materially change if missing failures, non-adopters, unreported/null results, or dependent duplicates were represented correctly?**

If yes, the canonical model is likely missing, distorted, underspecified, recency-biased, or evidence-set biased.

And, where a derived conclusion is material:

> **If one upstream premise/source/warrant were defeated, could a fresh consumer tell exactly which conclusions should reopen and which still have independent support?**

If not, the knowledge model may have preserved the conclusion while losing its epistemic dependency structure.

Do not claim a corpus/documentation set fully audited beyond the sources actually processed; the reconciliation profile owns exhaustive accounting when required.

For the broader reasoning-failure atlas, use `evidence/REASONING-FAILURE-MODES-BIAS-FALLACY-AUDIT-2026-09-11.md`. For the epistemic dependency rationale, use `evidence/EPISTEMIC-JUSTIFICATION-LOGIC-AND-BELIEF-REVISION-AUDIT-2026-09-12.md`.

## Governing statement

> **Preserve one canonical truth with provenance, chronology, epistemic/dependency lineage, and reconstructive form where material; keep projections and working state fresh and lifecycle-clean; reconcile incrementally; and never claim coverage beyond the sources actually audited.**
