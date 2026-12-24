# Proposal Dự Án: `dotvibing` — Structured Vibe Coding

**Ngày cập nhật:** 22/12/2026  
**Phiên bản:** 0.1.0 (Final — đã đồng bộ hoàn toàn với codebase)  
**Repository:** `tdmadc107/dotvibing`

## 1. Tổng quan & Định vị

**`dotvibing`** là bộ công cụ kép (**npm CLI** không dependency trên Node >=18 + **Claude Code Plugin**) giúp khởi tạo thư mục `.claude/` chuẩn hóa, 5 file tài liệu ngữ cảnh lõi và 6 skill độc lập 1 tầng để làm việc với AI theo triết lý **Structured Vibe Coding**.

## 2. Cấu trúc `.claude/` & 3 Preset

- **5 file lõi:** `CLAUDE.md` (< 150 dòng), `CONTEXT.md`, `ARCHITECTURE.md`, `DESIGN.md`, `DOCS.md`
- **Cấu hình & file tạm:** `settings.json`, cùng `settings.local.json` và `.claude/reviews/` (tự động đưa vào `.gitignore`)
- **Rules & Workspace:** `rules/`, `plans/_template.md`, `adr/000-template.md`, `learnings/gotchas.md`
- **3 Preset CLI:** `minimal` (5 file lõi + `settings.json`), `standard` (+ `rules/`, `plans/`, `adr/`, `learnings/`), `full` / `--with-skills` (+ `.claude/skills/dot*`)

## 3. Hệ thống 6 Skill độc lập 1 tầng (Không bọc 2 tầng)

| Vai trò | Plugin | npm CLI | Thiết kế nổi bật |
| :--- | :--- | :--- | :--- |
| Khởi tạo ngữ cảnh | `/dotvibing:init` | `/dotinit` | Quét repo và điền file lõi (plugin: 4 file, không gồm `CLAUDE.md`; CLI: đủ 5 file) |
| Lập kế hoạch | `/dotvibing:plan` | `/dotplan` | Khóa `Edit, NotebookEdit` + 5-Point Plan Quality Gate (Verifiability Gate tách Static Check & Targeted Proof) |
| Thực thi & sửa review | `/dotvibing:build` | `/dotbuild` | 2 chế độ: Build từ plan (kèm dọn rác, chống test/build hình thức) & Fix từ `.claude/reviews/latest.md` / PR-MR comments |
| Review độc lập | `/dotvibing:review` | `/dotreview` | Hỗ trợ local diff & GitHub PR / GitLab MR, audit theo *Clean Code* (Ch. 17), lưu Review Ledger 4 trạng thái (`OPEN`, `FIXED_BY_BUILD`, `VERIFIED`, `WONTFIX`) |
| Đồng bộ tài liệu | `/dotvibing:sync` | `/dotsync` | Cập nhật `ARCHITECTURE.md`, `DOCS.md`, `gotchas.md` |
| Sửa lỗi có hệ thống | `/dotvibing:fix` | `/dotfix` | Đọc `gotchas.md` trước, sửa root cause, thêm regression test & ghi bài học |

## 4. Kiến trúc Monorepo (Zero-Dependency Node 18+ ESM)

- `templates/` và `packages/claude-plugin/skills/` là nguồn duy nhất (Single Source of Truth).
- `packages/cli/` viết bằng ESM JavaScript thuần (`src/index.js`, 0 runtime dependency) để `npx dotvibing init` chạy tức thì.
- `scripts/sync-assets.mjs` tự động gom `templates/`, `README.md` và đổi tên 6 skill `<name>` → `dot<name>` (cùng mọi tham chiếu `/dotvibing:*` → `/dot*`) vào `packages/cli/assets/` ở bước `prepack`.
- `packages/claude-plugin/` không có thư mục `bin/` ở root để tương thích cả Claude Code, `claude.ai` và Cowork.
