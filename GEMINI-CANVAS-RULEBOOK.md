# Sổ Tay Sử Dụng Gemini Web Canvas & Công Thức Tạo Đề Chuẩn Certiport (Rulebook)

> **Mục tiêu:** Dùng **Gemini Web (Neon High / Canvas)** để sinh nhanh các bộ đề luyện thi chuẩn quốc tế **Certiport Generative AI Foundations (CCS)** và **IT Specialist – Artificial Intelligence (ITS-307)**, sau đó dán trực tiếp vào phòng luyện **AI or Behind Exam Simulator** để thi thử không giới hạn.

---

## 1. Quy trình 4 bước "Thay số vào biến" trên Gemini Web Canvas

1. **Bước 1 — Tạo Prompt từ Simulator (hoặc tùy biến tham số):**
   - Mở tab **Bài tập & thi -> Tạo Prompt & Công thức cho Gemini Web** trong ứng dụng.
   - Chọn **Track** (`GEN_AI` hoặc `ITS_AI`), tick các **Domain / Objective** muốn ôn (hoặc bấm **"Chọn mục tiêu còn yếu"** từ lịch sử thi).
   - Điền **Số câu hỏi (`1–100`)**, chọn ngôn ngữ (`vi`, `en`, hoặc `bilingual`), rồi bấm **Copy Prompt**.
2. **Bước 2 — Bật Canvas trên Gemini Web:**
   - Truy cập Gemini Web, bật chế độ **Canvas** (hoặc gửi thẳng prompt đã copy).
   - Nếu muốn chỉnh nhanh bằng tay ("thay số vào biến"), bạn chỉ cần thay 4 biến ở đầu prompt:
     - `track`: `"GEN_AI"` hoặc `"ITS_AI"`
     - `questionCount`: số nguyên từ `1` đến `100` *(mỗi file tối đa 100 câu; muốn 200 câu hãy tạo 2 bộ đề 100 câu)*
     - `language`: `"vi"` (Tiếng Việt + thuật ngữ Anh), `"en"` (Tiếng Anh gốc), hoặc `"bilingual"` (Song ngữ)
     - `domainIds` / `objectiveIds`: danh sách mã mục tiêu (VD: `D3`, `3.1`, `3.3`, `4.3`)
3. **Bước 3 — Kiểm tra nhanh đầu ra trong Canvas:**
   - Đảm bảo Gemini chỉ xuất **1 khối JSON duy nhất** (bắt đầu bằng `{` và kết thúc bằng `}`), không có dấu `...` rút gọn giữa chừng, không có comment `//`.
   - Nếu Gemini sinh bị cắt nửa chừng (do quá dài), hãy giảm `questionCount` xuống `25–40` câu mỗi lần sinh để chất lượng tình huống và giải thích đạt mức cao nhất.
4. **Bước 4 — Nạp vào Simulator:**
   - Copy toàn bộ JSON từ Canvas (hoặc tải file `.json`), vào tab **Nạp đề từ Gemini Canvas / File** -> dán thẳng vào ô nhập -> hệ thống tự động bóc markdown fence ````json ... ```` và kiểm tra hợp lệ từng câu trước khi lưu.

---

## 2. Giới hạn cứng & Quy tắc kiểm định của Simulator

| Quy tắc | Giá trị / Ràng buộc | Lý do |
| :--- | :--- | :--- |
| **Số câu tối đa / 1 bộ đề** | **`1 – 100` câu** | Bộ đề vượt quá `100` câu sẽ bị trình kiểm định từ chối để đảm bảo hiệu năng trình duyệt và chất lượng câu hỏi. |
| **Chấm điểm mặc định** | **All-or-Nothing (`partialCredit: false`)** | Khớp 100% chính sách Certiport FAQ: câu nhiều ý chỉ đạt điểm nếu đúng toàn bộ. |
| **Cảnh báo `Unanswered`** | Tích thiếu `requiredCount` / bỏ trống ô | Khớp giao diện Certiport Compass: chọn thiếu ý vẫn bị đánh dấu là chưa hoàn thành. |
| **Thang điểm chuẩn hóa** | **`0 – 1.000` (Đạt `≥ 700`)** | 70% câu đúng tương đương mốc `700 / 1.000`. |

---

## 3. Tham chiếu Schema JSON đầy đủ cho cả 7 dạng câu hỏi

### Cấu trúc vỏ bộ đề (`ExamDeck`)

```json
{
  "id": "deck-genai-d3-25q",
  "title": "Luyện chuyên sâu Domain 3 — Prompt Refinement (25 câu)",
  "description": "Bao phủ mục tiêu 3.1 đến 3.5 chuẩn Certiport",
  "track": "GEN_AI",
  "language": "vi",
  "durationMinutes": 35,
  "passScore": 700,
  "version": "1.0.0",
  "createdAt": "2026-12-09T00:00:00.000Z",
  "updatedAt": "2026-12-09T00:00:00.000Z",
  "questions": []
}
```

### Trường chung cho mọi câu hỏi (`BaseQuestion`)

- `id`: chuỗi duy nhất trong bộ đề (VD: `"q-01"`).
- `type`: một trong 7 giá trị: `"single_choice"`, `"multiple_choice"`, `"matrix_tf"`, `"sequencing"`, `"matching"`, `"hotspot_table"`, `"dropdown_fill"`.
- `domainId`: `"D1"` .. `"D4"` (`GEN_AI`) hoặc `"D1"` .. `"D6"` (`ITS_AI`).
- `objectiveId`: mã mục tiêu chính xác (`"1.1"` .. `"4.5"` hoặc `"1.1"` .. `"6.5"`).
- `difficulty`: `"easy"` | `"medium"` | `"hard"`.
- `prompt`: nội dung tình huống / câu hỏi chính.
- `instruction`: hướng dẫn thao tác (VD: `"Chọn đúng 2 đáp án."`).
- `partialCredit`: mặc định `false`.
- `exhibit` *(tùy chọn — hiển thị ở khung trái giống Certiport 3-Pane)*:
  - `kind`: `"scenario"` | `"prompt_output"` | `"table"` | `"code"` | `"image"`
  - Với `"prompt_output"`: dùng `promptText` và `outputText`.
  - Với `"table"`: dùng `tableHeaders: string[]` và `tableRows: string[][]`.
- `explanation`: `{ summary, correctReason?, distractorNotes?, tip? }`.

---

### Chi tiết 7 dạng câu hỏi

#### 1) `single_choice` — Chọn 1 đáp án đúng
```json
{
  "id": "q-01",
  "type": "single_choice",
  "domainId": "D3",
  "objectiveId": "3.1",
  "prompt": "Câu hỏi tình huống...",
  "options": [
    { "id": "A", "text": "Phương án A" },
    { "id": "B", "text": "Phương án B" },
    { "id": "C", "text": "Phương án C" },
    { "id": "D", "text": "Phương án D" }
  ],
  "correctOptionId": "A",
  "explanation": { "summary": "Giải thích ngắn gọn..." }
}
```
> **Kiểm tra bắt buộc:** `correctOptionId` phải tồn tại trong mảng `options`.

#### 2) `multiple_choice` — Chọn nhiều đáp án đúng
```json
{
  "id": "q-02",
  "type": "multiple_choice",
  "domainId": "D1",
  "objectiveId": "1.5",
  "prompt": "Chọn những yếu tố phù hợp nhất. (Chọn 2 đáp án)",
  "requiredCount": 2,
  "options": [
    { "id": "A", "text": "Lựa chọn A" },
    { "id": "B", "text": "Lựa chọn B" },
    { "id": "C", "text": "Lựa chọn C" },
    { "id": "D", "text": "Lựa chọn D" }
  ],
  "correctOptionIds": ["A", "B"],
  "explanation": { "summary": "Giải thích..." }
}
```
> **Kiểm tra bắt buộc:** `requiredCount <= options.length` và `correctOptionIds.length === requiredCount`.

#### 3) `matrix_tf` — Ma trận Đúng / Sai (Multi-statement True/False)
```json
{
  "id": "q-03",
  "type": "matrix_tf",
  "domainId": "D4",
  "objectiveId": "4.1",
  "prompt": "Đánh giá các phát biểu sau:",
  "trueLabel": "Đúng",
  "falseLabel": "Sai",
  "statements": [
    { "id": "s1", "text": "Phát biểu 1", "correct": true },
    { "id": "s2", "text": "Phát biểu 2", "correct": false }
  ],
  "explanation": { "summary": "Giải thích..." }
}
```

#### 4) `sequencing` — Sắp xếp quy trình (hỗ trợ chọn tập con + bước nhiễu)
```json
{
  "id": "q-04",
  "type": "sequencing",
  "domainId": "D5",
  "objectiveId": "5.1",
  "prompt": "Chọn và sắp xếp 4 bước đúng theo trình tự triển khai:",
  "requiredCount": 4,
  "items": [
    { "id": "step-1", "text": "Bước 1" },
    { "id": "step-2", "text": "Bước 2" },
    { "id": "step-3", "text": "Bước 3" },
    { "id": "step-4", "text": "Bước 4" },
    { "id": "distractor", "text": "Bước nhiễu sai logic" }
  ],
  "correctOrder": ["step-1", "step-2", "step-3", "step-4"],
  "explanation": { "summary": "Giải thích..." }
}
```
> **Kiểm tra bắt buộc:** Mọi ID trong `correctOrder` phải nằm trong `items`. Đặt `items.length > correctOrder.length` giúp tạo bài tập lọc bước nhiễu cực sát đề thi thật.

#### 5) `matching` — Ghép cặp khái niệm / tình huống
```json
{
  "id": "q-05",
  "type": "matching",
  "domainId": "D2",
  "objectiveId": "2.4",
  "prompt": "Ghép yêu cầu với tác vụ phù hợp:",
  "allowReuse": false,
  "sources": [
    { "id": "s1", "text": "Nguồn 1" },
    { "id": "s2", "text": "Nguồn 2" },
    { "id": "s3", "text": "Nguồn thừa (nhiễu)" }
  ],
  "targets": [
    { "id": "t1", "text": "Đích 1", "correctSourceId": "s1" },
    { "id": "t2", "text": "Đích 2", "correctSourceId": "s2" }
  ],
  "explanation": { "summary": "Giải thích..." }
}
```
> **Kiểm tra bắt buộc:** Mọi `correctSourceId` phải nằm trong `sources`.

#### 6) `hotspot_table` — Bảng tương tác (Confusion Matrix / Chọn ô đúng)
```json
{
  "id": "q-06",
  "type": "hotspot_table",
  "domainId": "D4",
  "objectiveId": "4.3",
  "prompt": "Chọn đúng 2 ô để tính Precision:",
  "requiredSelections": 2,
  "grid": {
    "title": "Confusion Matrix",
    "headers": ["", "Dự đoán Positive", "Dự đoán Negative"],
    "rows": [
      {
        "rowLabel": "Thực tế Positive",
        "cells": [
          { "id": "tp", "label": "TP = 80", "selectable": true, "tone": "accent" },
          { "id": "fn", "label": "FN = 20", "selectable": true }
        ]
      },
      {
        "rowLabel": "Thực tế Negative",
        "cells": [
          { "id": "fp", "label": "FP = 40", "selectable": true },
          { "id": "tn", "label": "TN = 9860", "selectable": true }
        ]
      }
    ]
  },
  "correctCellIds": ["tp", "fp"],
  "explanation": { "summary": "Precision = TP / (TP + FP)." }
}
```
> **Kiểm tra bắt buộc:** Mọi ID trong `correctCellIds` phải trỏ tới ô có `"selectable": true`.

#### 7) `dropdown_fill` — Điền khuyết bằng danh sách thả xuống
```json
{
  "id": "q-07",
  "type": "dropdown_fill",
  "domainId": "D4",
  "objectiveId": "4.3",
  "prompt": "Hoàn thành nhận định sau:",
  "template": "Độ nhạy là {{b1}} với công thức {{b2}}.",
  "blanks": [
    { "id": "b1", "options": ["Recall", "Precision"], "correctOption": "Recall" },
    { "id": "b2", "options": ["TP/(TP+FN)", "TP/(TP+FP)"], "correctOption": "TP/(TP+FN)" }
  ],
  "explanation": { "summary": "Giải thích..." }
}
```
> **Kiểm tra bắt buộc:** Mọi `blank.id` phải xuất hiện dưới dạng `{{blankId}}` trong `template`, và `correctOption` phải trùng khớp chính xác 100% với một phần tử trong `blank.options`.

---

## 4. Checklist thiết kế phương án nhiễu (Distractors) chuẩn Certiport

- **Không viết đáp án sai ngớ ngẩn:** Đáp án nhiễu tốt phải *đúng về lý thuyết chung nhưng sai với ràng buộc tình huống* (VD: sai ngân sách, sai yêu cầu giải thích *explainability*, vi phạm *PII/privacy*, không chạy nổi trên thiết bị di động).
- **Bẫy từ khóa tuyệt đối (`matrix_tf`):** Sử dụng các từ *luôn luôn, không bao giờ, đảm bảo 100%, tự động loại bỏ hoàn toàn* để kiểm tra thí sinh có hiểu bản chất xác suất và giới hạn của AI hay không.
- **Bẫy 4 trục `Prompt Refinement` (`3.1`):** Dùng `exhibit.kind = "prompt_output"` để thí sinh tự đối chiếu xem thiếu `Content`, `Style`, `Persona` hay `Context`.
- **Bẫy mất cân bằng dữ liệu (`ITS-307` `4.3`):** Luôn đưa bài toán tỷ lệ dương tính 1%–5% để kiểm tra xem thí sinh có bị lừa bởi `Accuracy = 99%` thay vì đọc `Sensitivity / Precision / Specificity` hay không.

---

## 5. Xử lý sự cố thường gặp khi nạp JSON từ Gemini

| Lỗi báo trên Validator | Nguyên nhân thường gặp | Cách sửa nhanh |
| :--- | :--- | :--- |
| `Vượt quá giới hạn 100 câu hỏi` | Yêu cầu Gemini sinh > 100 câu trong 1 đề | Chia nhỏ thành 2 bộ đề (VD: 50 câu + 50 câu) hoặc cắt bớt `questions`. |
| `JSON Parse Error` | Gemini chèn chữ giải thích ngoài JSON hoặc cắt cụt cuối file do quá dài | Xóa phần chữ thừa, hoặc yêu cầu Gemini sinh mỗi lần `25–40` câu để không bị đứt giữa chừng. |
| `correctOptionIds.length !== requiredCount` | Câu `multiple_choice` ghi `requiredCount: 2` nhưng chỉ liệt kê 1 hoặc 3 đáp án đúng | Sửa `requiredCount` hoặc `correctOptionIds` cho khớp nhau, hoặc dán thông báo lỗi lại cho Gemini tự sửa 1 câu đó. |
| `Template thiếu placeholder {{id}}` | Câu `dropdown_fill` khai báo `id: "b1"` nhưng trong `template` lại viết `[b1]` hoặc `{b1}` | Đổi thành đúng cú pháp hai ngoặc nhọn `{{b1}}`. |
| `correctCellIds không nằm trong ô selectable` | Ô trong `hotspot_table` quên đặt `"selectable": true` | Thêm `"selectable": true` vào các ô cho phép thí sinh nhấp chọn. |
