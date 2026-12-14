# UI/UX Guidelines — HUST StudyHub
Design proposal, not interview-established visual preferences.

## Experience
Modern Vietnamese academic library. Search is the primary action, not a dashboard. A new user should understand the purpose without instruction. Keep content hierarchy, comfortable whitespace and fast feedback. Avoid decorative charts, excessive animations, generic AI landing pages, fake stats and fake university branding.

## Screens
1. Catalog/home: compact top bar with brand and “Kho học liệu”; concise headline; immediately visible search with label and example; semester/type filters, result count, sort, clear filters. Cards/list below. Empty query shows catalog. Desktop max-width ~1200px; mobile stacked filters or accessible drawer, no horizontal overflow.
2. Document card: title → course name/code → type, semester/year → source → rating average/count and warning (if applicable) → preview/download. Keep metadata readable; title wraps; never imply official verification from stars. “Chưa có đánh giá” and “Có báo cáo từ cộng đồng” are distinct. Mark synthetic files “Dữ liệu mẫu”.
3. Preview: desktop split PDF pane and metadata/actions; mobile stack or sheet; back, pages, zoom if useful, download, rate/report. Show first 2–3 pages or fewer for short PDFs. Loading skeleton/status and actionable error; no blank infinite spinner. Return restores filters/query/sort and preferably scroll.
4. Feedback: accessible star selection with textual value and submit/update; report dialog with reason, cancel/submit; toast or inline result. Avoid optimistic count if server write fails. No repeated reporting. Clear wording explaining feedback is not academic verification.

## Visual system
Use a restrained palette: navy #172554 or blue #2563EB for primary, light neutral #F8FAFC background, white surfaces, slate text #0F172A, muted #475569, amber for rating, red/amber only for real warning/error. Check contrast; not color-only statuses. Use a consistent Vietnamese-capable system font, ~16px body, 24–32px main heading, 14px metadata, 4/8px spacing scale, 8–12px radius, subtle borders, consistent icon sizes. Buttons primary/secondary/tertiary; minimum comfortable touch targets ~44px. Visible focus ring, semantic landmarks, form labels, aria-live result updates as appropriate, reduced-motion support.

## UX gates
- Search and filter immediately understandable; show actual result count and no-results recovery.
- No separate year filter, but show year when known; explain unknown metadata without guessing.
- Avoid resetting state on navigation; no forced login for reading.
- Responsive check at 375, 768, 1440px; keyboard tab order, focus management in modal, escape to close, visible text labels for icon-only actions.
- Show loading, error, empty and success states consistently, not just happy path.
- No real participant names or invented ratings in UI. Demo mode visible; no claim of official HUST affiliation.
