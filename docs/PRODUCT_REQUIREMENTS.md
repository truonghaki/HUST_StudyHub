# Product requirements — HUST StudyHub
Version 1.0 | Group B | ITSS Phase 2 | 2026-12-14

## 1. Product goal and evidence
Target: HUST students preparing for exams, initially the K68-heavy cohort interviewed by the team. Documents scattered across websites, chat groups and acquaintances; uncertainty about freshness and suitability makes searching slow and stressful. Not established: improved grades, official HUST endorsement, or market fit.

Two challenges from the final team summary (sheet 7 C30/C32):
- C1: Reach past exams and study materials for the correct subject quickly without searching multiple places.
- C2: Judge whether a resource is useful for the exam (freshness, correctness, readability) before downloading and choose confidently.

Solution 1: one catalog by course code, keyword search and filters. Solution 2: comparable cards, PDF preview, student ratings and reports. Group B evidence: 6/6 ranked search/filter highest; Q6 suggestions include clearer classification (2), ratings/comments (2), search accuracy/speed (1), related suggestions (1). This is a small qualitative sample, not measured performance.

## 2. Source precedence and decisions
- Workbook latest `(1).xlsx`, sheet 7 C30–C42 defines team-wide outcomes; sheet 9 G4:P9 defines Group B work.
- Latest 13/12/2026 update in sheet 9 O5 and sheet 8 O6: remove separate year filter. Keep year/semester on cards. Sheet 7 C39 and interview round 2 Q5 still mention year filter; treat as stale and update interview wording, not the original file.
- Both A/B develop their own version; team may choose or merge. This starter assumes a fresh Group B implementation, not an audit of the existing code. Sheet status 100% is reported status only.
- Report warning threshold >=3 is specified in group A sheet 8 L9; proposed as shared B rule. One rating/report per identity and update behavior are implementation decisions, not interview facts.

## 3. Scope and acceptance
| ID | Priority | Feature | Acceptance criteria |
|---|---|---|---|
| F01 | P0 | Search | Course code, course name, title/keywords. Case-insensitive, Vietnamese accent-insensitive incl. đ/Đ; exact course-code match prioritized; blank query shows catalog; no-match state and reset. |
| F02 | P0 | Filter | Semester and type combine with search (AND across categories). Clear all; no separate year filter. Available values derived from catalog. |
| F03 | P0 | Document cards | Title, course code/name, semester, year if known, source, type, average + count, reported warning if applicable. Missing metadata explicitly unknown. No rating = “Chưa có đánh giá” (not verified). |
| F04 | P0 | PDF preview/download | Show first min(3, total pages); readable, page controls where needed, download actual file, back with query/filter/sort preserved. Handle missing/corrupt/forbidden files without crash. |
| F05 | P0 | Star rating | 1–5 stars, validated, one per identity/document; change existing rating; recompute average/count after success, persist across reload. Community mode shares across browsers. |
| F06 | P0 | Report | Choose incorrect content, outdated, duplicate. One report per identity/document (can change reason); warn at >=3 distinct reports. Show warning as community report, not proof of incorrectness. |
| F07 | P1 | Sort | Default relevance; newest based on normalized semester (unknown last); rating sort deterministic, unrated last. Search/filter always respected. |
| F08 | P1 optional | Related documents | Same course, exclude current, use actual catalog; only after P0 passes. |

Out of scope: anonymous Q&A (recheck later per C36), knowledge map, CV/internship advice, AI chatbot, automatic translation, payments, social feed, student uploads/admin portal unless team approves. No requirement to crawl external websites.

## 4. Primary flow
Open catalog → search subject → filter → compare cards → preview → download or back → optionally rate/report after use. A student must not have to create an account to read resources. Use anonymous identity for feedback when supported. Explicitly distinguish demonstration ratings from real votes.

## 5. Data contract (proposed)
- Course: id, code (unique canonical string), name, aliases/keywords.
- Document: id, courseId FK, title, semester (canonical string or null), yearLabel (nullable display metadata), type (past_exam/lecture_slides/summary; optional practice if agreed), sourceLabel, sourceUrl nullable, filePath, language optional, isDemo, permission/status. Semester ordering defined in one function, not derived from free-text yearLabel. Do not guess missing year.
- Rating: id, documentId, actorId, stars 1–5, timestamps, unique(documentId, actorId).
- Report: id, documentId, actorId, reason enum, timestamps, unique(documentId, actorId).
- Aggregates derived from actual records; no editable arbitrary totals. Seeded demo data isolated from real user feedback. Source/permission record must be maintained before publishing PDFs.
- Aim ~10 courses and 20–30 documents (sheet 8 L4 shared A/B sample plan); can begin with fewer explicitly synthetic fixtures. No academic files were supplied in the starter. Do not fill gap by mislabeling fixtures as real exams.

## 6. Non-functional requirements (proposed)
Responsive mobile/desktop; accessible controls and contrast; real data persistence where configured; no secrets in clients; validate all writes; clear errors and retries; efficient search for the small catalog. Public web URL runs production build. For local-only storage, label the experience “Demo trên trình duyệt này”; do not assert cross-user feedback works. Shared database mode preferred if time/credentials available.
