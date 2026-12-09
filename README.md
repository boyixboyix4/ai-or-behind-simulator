# AI or Behind & Certiport Exam Simulator

Ứng dụng web mô phỏng phòng thi chuẩn **Certiport / GMetrix** cho cuộc thi **AI or Behind** (Vòng cơ sở & Vòng loại Quốc gia `Generative AI Foundations`, Vòng chung kết Phần 1 `IT Specialist – Artificial Intelligence / ITS-307`), tích hợp quy trình tạo và nạp đề trực tiếp từ **Gemini Web Canvas**.

- **Trải nghiệm trực tuyến (GitHub Pages):** https://boyixboyix4.github.io/ai-or-behind-simulator/
- **Sổ tay & Công thức tạo đề Gemini Canvas:** [GEMINI-CANVAS-RULEBOOK.md](./GEMINI-CANVAS-RULEBOOK.md)

## Tính năng chính

- **Giao diện IIG LMS tối giản:** Điều hướng nhanh giữa `Tổng quan`, `Bài tập & thi`, `Phòng luyện` và `Khung 45 Mục tiêu`.
- **Phòng thi 3 khung chuẩn GMetrix / Certiport Compass:**
  - **Training Mode:** Tự kiểm tra đáp án tức thì, xem giải thích chi tiết từng phương án đúng/nhiễu.
  - **Testing Mode:** Đồng hồ đếm ngược 50 phút (tiếp tục chạy khi mở `Exam Summary`), cảnh báo câu `Unanswered` cả khi chọn thiếu số lượng ý, chấm nhị phân mặc định và quy đổi thang `0 – 1.000` (mốc đạt `700`).
  - **Đủ 7 dạng câu hỏi tương tác:** `single_choice`, `multiple_choice`, `matrix_tf`, `sequencing`, `matching`, `hotspot_table` (bảng/Confusion Matrix tương tác), `dropdown_fill` (`{{blankId}}`).
  - **Công cụ hỗ trợ:** `Mark for Review`, ghi chú cá nhân từng câu, `Reset câu`, `Máy tính bỏ túi` (tính nhanh Precision/Recall/F1), đổi cỡ chữ & chế độ tương phản cao.
- **Nạp đề linh hoạt từ Gemini Web Canvas:**
  - Tích hợp sẵn trình tạo Prompt theo từng Track, Domain, Objective hoặc mục tiêu còn yếu.
  - Dán thẳng JSON hoặc khối ````json ... ```` từ Gemini Canvas hay tải tệp `.json` (tối đa **100 câu/đề**), tự động báo lỗi chính xác từng câu nếu thiếu trường.
- **Lưu trữ cục bộ & Sao lưu:** Lưu toàn bộ kho đề, lịch sử thi, kho câu sai và ghi chú trong trình duyệt (`localStorage`), hỗ trợ xuất/nhập tệp `.json` sao lưu 1-click.

## Chạy cục bộ trên máy cá nhân

Yêu cầu **Node.js >= 22**.

```bash
npm install
npm run dev
```

Trên Windows, bạn có thể nhấp đúp tệp `start-simulator.bat` để khởi chạy và tự mở trình duyệt.

### Kiểm thử & đóng gói

```bash
npx tsc --noEmit
npm test
npm run build
```
