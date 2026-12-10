# Hướng dẫn Cài đặt & Sử dụng Skill Tạo Đề Riêng trên Gemini Web (Google Gem)

Chỉ mất **3 phút** để dựng một trợ lý **Google Gem** riêng trên Gemini Web: từ nay bạn chỉ cần mở Gem lên và gõ 1 dòng ngắn như `genai 45` hoặc `its d4 20` là Gemini tự mở **Canvas** và xuất ra bộ đề chuẩn Certiport/Pearson VUE, copy 1 lần nạp thẳng vào **AI or Behind Simulator**.

---

## Bước 1: Tạo Gem mới trên Gemini Web
1. Truy cập [Gemini Gem Manager](https://gemini.google.com/gems/create) (đăng nhập tài khoản Google của bạn).
2. Điền thông tin cơ bản:
   - **Tên (Name):** `AI or Behind — Certiport Exam Generator`
   - **Mô tả (ngắn gọn):** `Tạo bộ đề luyện thi Gen AI Foundations & ITS-307 AI chuẩn 7 dạng tương tác, xuất JSON sạch trên Gemini Canvas.`
3. Mở tệp **`01-GEM-INSTRUCTIONS.md`** (hoặc bấm nút **Copy Gem Instructions** trong tab *Tạo Prompt & Gemini Gem* trên web Simulator) và dán toàn bộ vào ô **Hướng dẫn (Instructions)**.

## Bước 2: Nạp 3 tệp Knowledge (Tri thức nền)
Trong mục **Kiến thức (Knowledge)** bên dưới ô Instructions trên màn hình tạo Gem, bấm **Thêm tệp (Add files)** và tải lên **đúng 3 tệp sau**:
1. `02-KNOWLEDGE-SYLLABUS-GEN-AI.md` — Phủ đủ 4 Domain & 20 Objective (`1.1`–`4.5`) của *Generative AI Foundations (CCS)*.
2. `03-KNOWLEDGE-SYLLABUS-ITS-307.md` — Phủ đủ 6 Domain & 27 Objective (`1.1`–`6.5`) của *IT Specialist Artificial Intelligence (ITS-307)*.
3. `04-KNOWLEDGE-SCHEMA-AND-SAMPLES.json` — Bộ mẫu JSON chuẩn 7 dạng câu hỏi đã qua kiểm định 0 lỗi.

> **Mẹo:** Bấm **Lưu (Save)** để hoàn tất tạo Gem. Từ giờ bạn dùng chính Gem này mãi mãi mà không cần dán lại prompt dài nữa!

## Bước 3: Bật Canvas & Ra đề bằng lệnh siêu ngắn
Khi mở khung chat của Gem:
- Bật công cụ **Canvas** ở thanh nhập prompt (nút *Canvas* / biểu tượng tài liệu cạnh dấu `+` trên Gemini Web) để Gemini xuất khối JSON vào khung soạn thảo riêng bên phải, cực dễ nối tiếp lên 100 câu và bấm **Copy** 1 chạm.

### Bảng lệnh tắt khuyên dùng
| Lệnh gõ vào Gem | Tác dụng |
|---|---|
| `genai 45` | Sinh đề thi thử Full **45 câu** Gen AI Foundations (Domain 1–4), tiếng Việt kèm thuật ngữ Anh. |
| `its 50` | Sinh đề thi thử Full **50 câu** ITS-307 AI (Domain 1–6), tiếng Việt kèm thuật ngữ Anh. |
| `its d4 20 hard` | Luyện sâu **20 câu Domain 4** (Confusion Matrix, Precision/Sensitivity/Bias) với bẫy Certiport khó. |
| `genai 3.1, 3.3 15 bilingual` | Luyện **15 câu song ngữ Việt–Anh** đúng mục tiêu `3.1` & `3.3`. |
| `its d4 10 only hotspot_table, dropdown_fill` | Chỉ sinh 2 dạng bài bảng tương tác & điền khuyết để luyện tính KPI. |
| `tiep 25` | **Nối tiếp 25 câu mới** vào cuối mảng `questions` đang mở trong Canvas (không đè câu cũ, tổng tối đa 100 câu). |
| `sua q-12` | Sửa riêng câu `q-12` trong Canvas theo góp ý của bạn. |

---

## Bước 4: Nạp đề vào Simulator (0 lỗi)
1. Ở góc trên bên phải khung **Gemini Canvas**, bấm nút **Sao chép (Copy)** toàn bộ nội dung JSON.
2. Mở **AI or Behind Simulator** -> **Kho đề & Nạp từ Gemini** -> tab **Nạp đề từ Gemini Canvas**.
3. Dán vào ô nhập JSON (`Ctrl + V`), kiểm tra badge **Hợp lệ (Valid)** -> bấm **Lưu & Làm bài ngay**.

> **Lưu ý tạo đề lớn (60–100 câu):** Để Gemini giữ chất lượng tình huống sâu và không bị cắt giữa chừng ở một lượt sinh quá dài, hãy sinh đợt đầu `genai 40` hoặc `its 40`, sau đó gõ `tiep 30` -> `tiep 30` ngay trong cùng phiên Canvas để đạt đủ **100 câu/bộ đề**.
