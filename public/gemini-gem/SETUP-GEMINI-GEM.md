# Hướng dẫn Cài đặt & Sử dụng Google Gem + Ma trận Sandbox (Tiết kiệm Quota)

Do Gemini Web không cho bật chung **Canvas** với **Gem** và việc nối dài đề 50–100 câu trong cùng phiên chat rất tốn quota, quy trình tối ưu nhất gồm **2 bước**:
1. Dùng **Google Gem** sinh từng **mảnh đề nhỏ (10–15 câu/lượt)** — mỗi mảnh gói gọn trong 1 khối ```` ```json ```` cực nhanh, ít lỗi, tiết kiệm token.
2. Nạp các mảnh nhỏ vào Kho đề, rồi dùng **Ma trận ghép đề (Sandbox)** trên web để ghép, xáo trộn, random vô số tổ hợp và sắp xếp chi tiết đến từng câu (tối đa **100 câu/bộ đề**).

---

## Bước 1: Tạo Gem mới trên Gemini Web (3 phút, làm 1 lần)
1. Truy cập [Gemini Gem Manager](https://gemini.google.com/gems/create).
2. Điền tên Gem: **`AI or Behind — Certiport Exam Generator`**
3. Dán toàn bộ nội dung **`01-GEM-INSTRUCTIONS.md`** (hoặc bấm nút **Copy Gem Instructions** trên web Simulator) vào ô **Hướng dẫn (Instructions)**.
4. Tại mục **Kiến thức (Knowledge)** bên dưới, tải lên **3 tệp**:
   - `02-KNOWLEDGE-SYLLABUS-GEN-AI.md`
   - `03-KNOWLEDGE-SYLLABUS-ITS-307.md`
   - `04-KNOWLEDGE-SCHEMA-AND-SAMPLES.json`
5. Bấm **Lưu (Save)**.

## Bước 2: Sinh các mảnh đề gọn nhẹ bằng lệnh tắt
Mở cuộc trò chuyện mới với Gem (**không cần bật Canvas**) và gõ 1 dòng ngắn:

| Lệnh gõ vào Gem | Kết quả mảnh JSON |
|---|---|
| `genai d1 12` | Sinh 1 mảnh **12 câu** Gen AI Foundations chuyên sâu Domain 1. |
| `genai d3 15 hard` | Sinh 1 mảnh **15 câu** Gen AI Domain 3 nhiều bẫy Prompt Refinement. |
| `its d4 15 hard` | Sinh 1 mảnh **15 câu** ITS-307 Domain 4 (Confusion Matrix, Precision/Sensitivity/Bias). |
| `its 4.3, 4.4 10 bilingual` | Sinh 1 mảnh **10 câu** song ngữ Việt–Anh đúng mục tiêu `4.3` & `4.4`. |
| `genai 15` hoặc `its 15` | Sinh 1 mảnh **15 câu** phủ đều mọi Domain của track tương ứng. |
| `its d4 10 only hotspot_table, dropdown_fill` | Chỉ sinh 2 dạng bài bảng tương tác & điền khuyết để luyện KPI. |

Bấm biểu tượng **Copy code** ở góc trên khối JSON trả về → vào tab **Nạp đề từ Gemini / File** → dán và bấm **Lưu vào Kho đề**.

## Bước 3: Chơi xếp hình trên Ma trận Sandbox
1. Vào **Bài tập & thi** → mở tab **Ma trận ghép đề (Sandbox)**.
2. **Kho mảnh ghép (cột trái):** Bấm **+ Ghép mảnh này** để thả bao nhiêu mảnh tùy thích (có thể ghép chéo cả `GEN_AI` + `ITS_AI`, hoặc bấm **Nhặt câu lẻ** để lấy riêng từng câu).
3. **Lớp ngoài (Khối mảnh ghép):**
   - Kéo-thả hoặc bấm mũi tên Lên/Xuống để đổi thứ tự các mảnh.
   - Chọn **Lấy hết** hoặc **Rút K câu** trên từng mảnh, bấm **Random tổ hợp mới** để tạo vô số biến thể đề từ cùng kho mảnh.
4. **Lớp trong (Chi tiết từng câu):**
   - Bấm **Bung câu** ngay trên từng khối HOẶC chuyển sang tab **Lớp trong: Chi tiết từng câu** để nhìn rõ toàn bộ câu `#1..#N` và kéo-thả từng câu đi bất kỳ vị trí nào (kể cả kéo chéo qua lại giữa các mảnh).
   - Hệ thống **ưu tiên thứ tự Lớp trong**: sửa ở Lớp trong sẽ được giữ nguyên ngay cả khi bạn quay ra đổi thứ tự khối ở Lớp ngoài.
5. Bấm **Lưu & Làm bài ngay**, **Lưu thành bộ đề mới**, hoặc **Xuất `.json`** (tự động cấp lại `id` `q-01`..`q-N`, tối đa 100 câu, 0 lỗi import).
