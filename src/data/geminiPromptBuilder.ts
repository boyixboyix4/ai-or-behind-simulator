import type { ExamTrack, QuestionType, SyllabusDomain, SyllabusObjective } from '../types/exam';
import { getSyllabusTrack } from './syllabus';

export interface PromptBuilderConfig {
  track: 'GEN_AI' | 'ITS_AI';
  domainIds: string[];
  objectiveIds: string[];
  questionCount: number;
  language: 'vi' | 'en' | 'bilingual';
  titleHint?: string;
  includeTypes?: QuestionType[];
}

const ALL_QUESTION_TYPES: QuestionType[] = [
  'single_choice',
  'multiple_choice',
  'matrix_tf',
  'sequencing',
  'matching',
  'hotspot_table',
  'dropdown_fill',
];

export const JSON_SCHEMA_TEMPLATE_SNIPPET = `{
  "id": "deck-custom-01",
  "title": "Tên bộ đề luyện thi (Tối đa 100 câu)",
  "description": "Mô tả ngắn phạm vi Domain / Objective của bộ đề",
  "track": "GEN_AI",
  "language": "vi",
  "durationMinutes": 50,
  "passScore": 700,
  "version": "1.0.0",
  "createdAt": "2026-12-09T00:00:00.000Z",
  "updatedAt": "2026-12-09T00:00:00.000Z",
  "questions": [
    {
      "id": "q-01",
      "type": "single_choice",
      "domainId": "D3",
      "objectiveId": "3.1",
      "difficulty": "medium",
      "prompt": "Given an initial prompt and its output trong khung bên trái, cần tinh chỉnh khía cạnh nào trước tiên?",
      "instruction": "Chọn 1 đáp án đúng nhất.",
      "exhibit": {
        "title": "Tình huống cặp Prompt – Output",
        "kind": "prompt_output",
        "promptText": "Viết email thông báo bảo trì hệ thống.",
        "outputText": "Xin chào các bạn! Cuối tuần này web bên mình bảo trì chút xíu nhé, mọi người thông cảm nha!"
      },
      "partialCredit": false,
      "options": [
        { "id": "A", "text": "Bổ sung Style & Persona (vai trò chuyên nghiệp và giọng điệu trang trọng cho khách hàng doanh nghiệp)" },
        { "id": "B", "text": "Yêu cầu mô hình dùng kỹ thuật Reverse Prompting" },
        { "id": "C", "text": "Giảm số từ trong prompt xuống dưới 5 từ" },
        { "id": "D", "text": "Chuyển sang mô hình tạo ảnh Diffusion" }
      ],
      "correctOptionId": "A",
      "explanation": {
        "summary": "Output đang quá suồng sã vì thiếu Style (giọng điệu) và Persona (vai trò người gửi).",
        "correctReason": "Chỉ định rõ Persona và Style giúp AI tạo thông báo chuẩn mực doanh nghiệp.",
        "distractorNotes": {
          "B": "Reverse Prompting dùng để suy ngược prompt từ kết quả mẫu, không dùng để sửa giọng điệu email.",
          "C": "Rút ngắn prompt làm mất thêm ngữ cảnh.",
          "D": "Tác vụ là văn bản, không phải tạo ảnh."
        },
        "tip": "Nhớ 4 trục tinh chỉnh của 3.1: Content, Style, Persona, Context."
      }
    },
    {
      "id": "q-02",
      "type": "multiple_choice",
      "domainId": "D1",
      "objectiveId": "1.5",
      "difficulty": "medium",
      "prompt": "Những tiêu chí nào cần cân nhắc khi chọn công cụ AI tạo sinh cho doanh nghiệp? (Chọn 2 đáp án)",
      "instruction": "Chọn đúng 2 đáp án.",
      "requiredCount": 2,
      "options": [
        { "id": "A", "text": "Quyền riêng tư dữ liệu (Data privacy) và bảo mật (Security)" },
        { "id": "B", "text": "Khả năng tùy chỉnh và tham số kiểm soát đầu ra" },
        { "id": "C", "text": "Màu sắc giao diện mặc định của trình duyệt" },
        { "id": "D", "text": "Số lượng phím tắt bàn phím có sẵn" }
      ],
      "correctOptionIds": ["A", "B"],
      "explanation": {
        "summary": "Data privacy, security, customizability và output control parameters thuộc 9 tiêu chí chọn công cụ chuẩn Certiport.",
        "tip": "Tích thiếu hoặc sai 1 ý trên GMetrix/Compass sẽ mất toàn bộ điểm câu hỏi."
      }
    },
    {
      "id": "q-03",
      "type": "matrix_tf",
      "domainId": "D4",
      "objectiveId": "4.1",
      "difficulty": "medium",
      "prompt": "Đánh giá các nhận định sau về thiên kiến (Bias) trong AI tạo sinh.",
      "instruction": "Chọn Đúng hoặc Sai cho từng phát biểu.",
      "trueLabel": "Đúng",
      "falseLabel": "Sai",
      "statements": [
        { "id": "s1", "text": "Thiên kiến có thể xuất hiện ngay từ cách người dùng đặt prompt.", "correct": true },
        { "id": "s2", "text": "Bật toàn bộ guardrails đảm bảo loại bỏ 100% mọi thiên kiến ở mọi ngữ cảnh.", "correct": false }
      ],
      "explanation": {
        "summary": "Prompt và dữ liệu huấn luyện đều có thể tạo bias; guardrails có thể giảm rủi ro nhưng không đảm bảo triệt tiêu 100% và bản thân guardrail cũng phản ánh lựa chọn của nhà phát triển."
      }
    },
    {
      "id": "q-04",
      "type": "sequencing",
      "domainId": "D5",
      "objectiveId": "5.1",
      "difficulty": "hard",
      "prompt": "Chọn và sắp xếp 4 bước đúng theo trình tự triển khai pipeline AI vào vận hành.",
      "instruction": "Chọn đúng 4 bước từ danh sách và xếp theo thứ tự từ đầu đến cuối.",
      "requiredCount": 4,
      "items": [
        { "id": "step-1", "text": "Kết nối kho dữ liệu và xây dựng API tích hợp vào ứng dụng" },
        { "id": "step-2", "text": "Kiểm thử độ chính xác, độ bền vững và độ trễ (latency) qua ứng dụng" },
        { "id": "step-3", "text": "Thiết lập CI/CD và phát hành phiên bản ổn định lên production" },
        { "id": "step-4", "text": "Giám sát log, cảnh báo và bộ phát hiện trôi dữ liệu (drift detector)" },
        { "id": "distractor-1", "text": "Xóa toàn bộ tập dữ liệu kiểm thử trước khi kết nối ứng dụng" }
      ],
      "correctOrder": ["step-1", "step-2", "step-3", "step-4"],
      "explanation": {
        "summary": "Thứ tự chuẩn MLOps: Tích hợp dữ liệu/API -> Kiểm thử hiệu năng & độ trễ trên app -> Triển khai CI/CD -> Giám sát vận hành và drift."
      }
    },
    {
      "id": "q-05",
      "type": "matching",
      "domainId": "D3",
      "objectiveId": "3.3",
      "difficulty": "medium",
      "prompt": "Ghép mỗi kỹ thuật viết prompt với mô tả tương ứng.",
      "instruction": "Kéo hoặc chọn nguồn phù hợp cho từng mục tiêu. Mỗi nguồn chỉ dùng 1 lần.",
      "allowReuse": false,
      "sources": [
        { "id": "src-1", "text": "Few-shot prompting" },
        { "id": "src-2", "text": "Chain-of-thought" },
        { "id": "src-3", "text": "Prompt chaining" }
      ],
      "targets": [
        { "id": "tgt-1", "text": "Đưa 3 cặp ví dụ Input – Output mẫu ngay trong cùng một prompt", "correctSourceId": "src-1" },
        { "id": "tgt-2", "text": "Yêu cầu mô hình trình bày lập luận từng bước trước khi kết luận", "correctSourceId": "src-2" },
        { "id": "tgt-3", "text": "Chia quy trình lớn thành chuỗi nhiều prompt kế tiếp nhau", "correctSourceId": "src-3" }
      ],
      "explanation": {
        "summary": "Phân biệt Few-shot (ví dụ mẫu), Chain-of-thought (suy luận từng bước) và Prompt chaining (chuỗi prompt nối tiếp)."
      }
    },
    {
      "id": "q-06",
      "type": "hotspot_table",
      "domainId": "D4",
      "objectiveId": "4.3",
      "difficulty": "hard",
      "prompt": "Trong Confusion Matrix dưới đây của bài toán sàng lọc bệnh hiếm, hãy chọn đúng 2 ô được dùng trực tiếp để tính chỉ số Độ nhạy (Sensitivity / Recall).",
      "instruction": "Nhấp chọn đúng 2 ô trong bảng.",
      "requiredSelections": 2,
      "grid": {
        "title": "Confusion Matrix — Sàng lọc bệnh lý",
        "headers": ["", "Dự đoán: Có bệnh (Positive)", "Dự đoán: Không bệnh (Negative)"],
        "rows": [
          {
            "rowLabel": "Thực tế: Có bệnh",
            "cells": [
              { "id": "cell-tp", "label": "TP = 45", "selectable": true, "tone": "accent" },
              { "id": "cell-fn", "label": "FN = 5", "selectable": true }
            ]
          },
          {
            "rowLabel": "Thực tế: Không bệnh",
            "cells": [
              { "id": "cell-fp", "label": "FP = 20", "selectable": true },
              { "id": "cell-tn", "label": "TN = 930", "selectable": true }
            ]
          }
        ]
      },
      "correctCellIds": ["cell-tp", "cell-fn"],
      "explanation": {
        "summary": "Sensitivity (Recall) = TP / (TP + FN) = 45 / (45 + 5) = 90%."
      }
    },
    {
      "id": "q-07",
      "type": "dropdown_fill",
      "domainId": "D4",
      "objectiveId": "4.3",
      "difficulty": "medium",
      "prompt": "Hoàn thành công thức đánh giá mô hình phân loại bằng cách chọn đáp án đúng cho mỗi ô trống.",
      "instruction": "Chọn giá trị phù hợp cho tất cả các ô trống.",
      "template": "Để hạn chế bỏ sót ca bệnh thực sự, đội kỹ thuật cần tối ưu chỉ số {{b1}} với công thức {{b2}}. Ngược lại, để đo tỷ lệ dự đoán dương tính chính xác trên tổng số ca bị gắn nhãn dương tính, ta dùng chỉ số {{b3}}.",
      "blanks": [
        { "id": "b1", "label": "Chỉ số chống bỏ sót ca dương tính", "options": ["Recall (Sensitivity)", "Specificity", "Accuracy"], "correctOption": "Recall (Sensitivity)" },
        { "id": "b2", "label": "Công thức", "options": ["TP / (TP + FN)", "TP / (TP + FP)", "TN / (TN + FP)"], "correctOption": "TP / (TP + FN)" },
        { "id": "b3", "label": "Chỉ số độ chuẩn xác dương tính", "options": ["Precision", "Specificity", "Underfitting"], "correctOption": "Precision" }
      ],
      "explanation": {
        "summary": "Recall = TP/(TP+FN) đo mức độ không bỏ sót thực tế dương tính; Precision = TP/(TP+FP) đo độ tin cậy của dự đoán dương tính."
      }
    }
  ]
}`;

const TYPE_SPEC_HINTS: Record<QuestionType, string> = {
  single_choice:
    '- `single_choice`: `{ id, type: "single_choice", domainId, objectiveId, difficulty, prompt, instruction, exhibit?, partialCredit: false, options: [{id:"A",text:"..."}, ...4 options], correctOptionId: "A", explanation: { summary, correctReason, distractorNotes, tip } }`',
  multiple_choice:
    '- `multiple_choice`: `{ id, type: "multiple_choice", domainId, objectiveId, difficulty, prompt (ghi rõ "(Chọn X đáp án)"), instruction, exhibit?, partialCredit: false, requiredCount: 2, options: [...4-5 options], correctOptionIds: ["A","B"], explanation }` -> BẮT BUỘC `correctOptionIds.length === requiredCount` và `requiredCount <= options.length`.',
  matrix_tf:
    '- `matrix_tf`: `{ id, type: "matrix_tf", domainId, objectiveId, difficulty, prompt, instruction, exhibit?, partialCredit: false, trueLabel: "Đúng", falseLabel: "Sai", statements: [{id:"s1", text:"...", correct: true}, ...3-4 rows], explanation }` -> Cài bẫy từ khóa tuyệt đối (`luôn luôn`, `không bao giờ`, `đảm bảo 100%`) hoặc nhầm vai trò.',
  sequencing:
    '- `sequencing`: `{ id, type: "sequencing", domainId, objectiveId, difficulty, prompt, instruction, exhibit?, partialCredit: false, requiredCount: 4, items: [{id:"i1",text:"..."}, ...5-6 items gồm cả 1-2 bước nhiễu], correctOrder: ["i1","i2","i3","i4"], explanation }` -> `correctOrder` phải là tập con hợp lệ các `id` trong `items`, độ dài bằng `requiredCount`.',
  matching:
    '- `matching`: `{ id, type: "matching", domainId, objectiveId, difficulty, prompt, instruction, exhibit?, partialCredit: false, allowReuse: false|true, sources: [{id:"s1",text:"..."}], targets: [{id:"t1",text:"...", correctSourceId:"s1"}], explanation }` -> Mọi `correctSourceId` phải nằm trong `sources`.',
  hotspot_table:
    '- `hotspot_table`: `{ id, type: "hotspot_table", domainId, objectiveId, difficulty, prompt, instruction, exhibit?, partialCredit: false, requiredSelections: 2, grid: { title, headers: [...], rows: [{ rowLabel, cells: [{id:"c1", label:"...", selectable: true, tone?: "default"|"header"|"accent"}] }] }, correctCellIds: ["c1","c2"], explanation }` -> Mọi `correctCellIds` phải trỏ tới ô có `selectable: true`. Dùng cho Confusion Matrix, ma trận công cụ hoặc bảng chọn lỗi.',
  dropdown_fill:
    '- `dropdown_fill`: `{ id, type: "dropdown_fill", domainId, objectiveId, difficulty, prompt, instruction, exhibit?, partialCredit: false, template: "Văn bản chứa {{b1}} và {{b2}}.", blanks: [{ id: "b1", label: "...", options: ["...","..."], correctOption: "..." }], explanation }` -> Mọi `blank.id` BẮT BUỘC xuất hiện dưới dạng `{{blankId}}` trong `template`, và `correctOption` phải có mặt chính xác trong `options`.',
};

function resolveSelectedDomainsAndObjectives(
  track: 'GEN_AI' | 'ITS_AI',
  domainIds: string[],
  objectiveIds: string[],
): { domains: SyllabusDomain[]; objectives: Array<SyllabusObjective & { domainId: string; domainTitleVi: string }> } {
  const syllabus = getSyllabusTrack(track);
  if (!syllabus) {
    return { domains: [], objectives: [] };
  }

  const normalizedDomainIds = new Set(domainIds.map((d) => d.trim().toUpperCase()));
  const normalizedObjectiveIds = new Set(objectiveIds.map((o) => o.trim()));

  const selectedObjectives: Array<SyllabusObjective & { domainId: string; domainTitleVi: string }> = [];
  const selectedDomains: SyllabusDomain[] = [];

  for (const domain of syllabus.domains) {
    const domainMatched =
      normalizedDomainIds.size === 0 ||
      normalizedDomainIds.has(domain.id.toUpperCase()) ||
      normalizedDomainIds.has(String(domain.number));

    const matchingObjs = domain.objectives.filter((obj) => {
      if (normalizedObjectiveIds.size > 0) {
        return normalizedObjectiveIds.has(obj.id) || normalizedObjectiveIds.has(obj.code);
      }
      return domainMatched;
    });

    if (matchingObjs.length > 0) {
      selectedDomains.push(domain);
      for (const obj of matchingObjs) {
        selectedObjectives.push({
          ...obj,
          domainId: domain.id,
          domainTitleVi: domain.titleVi,
        });
      }
    }
  }

  if (selectedObjectives.length === 0) {
    for (const domain of syllabus.domains) {
      selectedDomains.push(domain);
      for (const obj of domain.objectives) {
        selectedObjectives.push({
          ...obj,
          domainId: domain.id,
          domainTitleVi: domain.titleVi,
        });
      }
    }
  }

  return { domains: selectedDomains, objectives: selectedObjectives };
}

function getLanguageInstructions(language: PromptBuilderConfig['language']): string {
  switch (language) {
    case 'en':
      return 'Ngôn ngữ đề thi (`language: "en"`): Viết toàn bộ câu hỏi, phương án và giải thích bằng **Tiếng Anh chuẩn Pearson Certiport (US English)**, ngắn gọn, chính xác thuật ngữ.';
    case 'bilingual':
      return 'Ngôn ngữ đề thi (`language: "bilingual"`): Viết câu hỏi và giải thích bằng **Song ngữ Việt – Anh** (câu dẫn Tiếng Việt rõ ràng kèm thuật ngữ chuyên ngành Tiếng Anh trong ngoặc đơn và trích dẫn từ khóa chuẩn đề thi thật).';
    case 'vi':
    default:
      return 'Ngôn ngữ đề thi (`language: "vi"`): Viết toàn bộ câu hỏi và giải thích bằng **Tiếng Việt chuẩn IIG / Certiport**, nhưng **BẮT BUỘC giữ kèm thuật ngữ tiếng Anh gốc trong ngoặc đơn** (ví dụ: *Tấn công đối nghịch (Adversarial Attacks)*, *Độ nhạy (Sensitivity / Recall)*, *Suy luận từng bước (Chain-of-thought)*) để thí sinh không bị khớp khi đổi ngôn ngữ thi.';
  }
}

export function buildGeminiCanvasPrompt(config: PromptBuilderConfig): string {
  const safeCount = Math.min(100, Math.max(1, Math.round(config.questionCount || 10)));
  const syllabus = getSyllabusTrack(config.track);
  const { domains, objectives } = resolveSelectedDomainsAndObjectives(
    config.track,
    config.domainIds,
    config.objectiveIds,
  );
  const selectedTypes =
    config.includeTypes && config.includeTypes.length > 0 ? config.includeTypes : ALL_QUESTION_TYPES;

  const trackTitle = syllabus ? syllabus.name : config.track;
  const durationMinutes = syllabus?.durationMinutes ?? 50;
  const passScore = syllabus?.passScore ?? 700;
  const defaultTitle =
    config.titleHint?.trim() ||
    `${config.track === 'GEN_AI' ? 'Gen AI Foundations' : 'ITS-307 AI'} — Bộ đề ${safeCount} câu (${domains.map((d) => d.id).join(', ')})`;

  const objectivesText = objectives
    .map((obj) => {
      const points = obj.keyPoints.map((kp) => `    - ${kp}`).join('\n');
      const trap = obj.trapNotes ? `\n    - [BẪY CẦN GÀI]: ${obj.trapNotes}` : '';
      return `  + **${obj.code}** (Domain ${obj.domainId} — ${obj.domainTitleVi}): *${obj.titleEn}*\n${points}${trap}`;
    })
    .join('\n');

  const typeRulesText = selectedTypes.map((t) => TYPE_SPEC_HINTS[t]).join('\n');

  const trackSpecificRules =
    config.track === 'GEN_AI'
      ? [
          '### Đặc thù thiết kế đề chuẩn Certiport Generative AI Foundations (CCS):',
          '- **Ranh giới tuyệt đối:** Không hỏi công thức toán, code Python, hay thuật toán huấn luyện ML chuyên sâu; tập trung hoàn toàn vào **USE AI solutions**, lựa chọn công cụ (9 công cụ + 9 tiêu chí), 7 tác vụ video (`2.4`), cặp tình huống Prompt–Output (`3.1`–`3.2`), 7 kỹ thuật prompt (`3.3`–`3.4`), kiểm chứng 3 loại dữ kiện (`3.5`), và đạo đức/pháp lý/PII/bias (`4.1`–`4.5`).',
          '- **Tình huống cặp Prompt–Output (`Given an initial prompt and its output...`):** Bắt buộc tạo ít nhất 20–30% câu thuộc Domain 3 có `exhibit: { kind: "prompt_output", title, promptText, outputText }` thực tế để thí sinh chẩn đoán thiếu trục nào (`Content` / `Style` / `Persona` / `Context`) hoặc thiếu đầu vào bổ sung nào (`Examples`, `Glossary`, `Templates`, `Documents`, `Earlier conversation`).',
          '- **Bài tập Matching / Sequencing:** Khai thác bảng ghép 7 tác vụ video (`2.4`), ghép 6–7 kỹ thuật prompt (`3.3`–`3.4`), hoặc sắp xếp quy trình kiểm chứng thông tin / tinh chỉnh prompt có kèm 1–2 bước nhiễu.',
        ].join('\n')
      : [
          '### Đặc thù thiết kế đề chuẩn Certiport IT Specialist – Artificial Intelligence (ITS-307 / AI2):',
          '- **Ranh giới tuyệt đối:** Kiểm tra tư duy kỹ sư giải pháp theo vòng đời **AI Development Lifecycle** (`1.1` -> `6.5`), KHÔNG hỏi cú pháp code Python hay lab lập trình.',
          '- **Confusion Matrix & Metrics (`4.3`):** Tạo các tình huống y tế, gian lận tài chính hoặc kiểm định sản xuất có số liệu TP, FP, FN, TN cụ thể (đặc biệt dữ liệu mất cân bằng) dùng `hotspot_table` (bấm chọn ô trên ma trận) hoặc `dropdown_fill` (điền công thức/chỉ số Precision, Recall/Sensitivity, Specificity, F1).',
          '- **MLOps Sequencing & Distractors (`5.1`, `5.2`, `6.1`–`6.5`):** Tạo câu `sequencing` sắp xếp quy trình Data Prep -> Train/Test Split -> Hyperparameter Tuning -> CI/CD -> Drift Detector -> Retrain/Decommission, có gài 1–2 bước sai logic (ví dụ chuẩn hóa trước khi tách test gây data leakage) làm bước nhiễu.',
          '- **Từ khóa bắt buộc phủ khi trúng mục tiêu:** `assumptions, predicates, constraints` (`3.4`), `self-fulfilling prophecies` (`4.4`), `adversarial attacks on real-time learning` (`5.3`), `drift detector` (`5.2`), `retrain vs continue as-is vs decommission` (`6.5`).',
        ].join('\n');

  return `Bạn là chuyên gia khảo thí cấp cao của Pearson VUE – Certiport & GMetrix, chuyên biên soạn ngân hàng câu hỏi mô phỏng thi Quốc gia **AI or Behind** cho chứng chỉ **${trackTitle}**.

## 1. YÊU CẦU ĐẦU RA TUYỆT ĐỐI CHO GEMINI CANVAS (BẮT BUỘC TUÂN THỦ)
1. **MỞ CANVAS / XUẤT CHỈ 01 KHỐI JSON DUY NHẤT:** Chỉ trả về đúng **1 JSON object** hợp lệ theo schema \`ExamDeck\` bên dưới (nếu xuất trong chat thì bọc trong đúng 1 block \`\`\`json ... \`\`\`). **KHÔNG** viết lời chào, **KHÔNG** thêm giải thích ngoài JSON, **KHÔNG** chèn comment \`//\` hoặc dấu phẩy thừa \`trailing comma\`, **KHÔNG** rút gọn bằng \`...\`.
2. **GIỚI HẠN CỨNG SỐ CÂU HỎI:** Tạo chính xác **${safeCount} câu hỏi** (hệ thống từ chối file vượt quá **100 câu hỏi**). Mỗi câu có \`id\` duy nhất (\`q-01\` .. \`q-${String(safeCount).padStart(2, '0')}\`).
3. **THÔNG TIN BỘ ĐỀ (DECK METADATA):**
   - \`track\`: \`"${config.track}"\`
   - \`title\`: \`"${defaultTitle}"\`
   - \`language\`: \`"${config.language}"\`
   - \`durationMinutes\`: \`${durationMinutes}\`
   - \`passScore\`: \`${passScore}\`
4. ${getLanguageInstructions(config.language)}

## 2. PHẠM VI MỤC TIÊU KIẾN THỨC BẮT BUỘC BÁM SÁT (${objectives.length} mục tiêu)
Phân bổ đều **${safeCount} câu hỏi** vào các Domain và Objective sau đây, sử dụng đúng mã \`domainId\` (\`"D1"\`, \`"D2"\`, ...) và \`objectiveId\` (\`"1.1"\`, \`"3.3"\`, ...):
${objectivesText}

## 3. QUY TẮC RA ĐỀ & CÀI BẪY CHUẨN PEARSON / CERTIPORT
- **Contextual Distractors (Phương án nhiễu ngữ cảnh):** Không tạo đáp án sai ngớ ngẩn. Mọi phương án nhiễu phải *đúng về mặt khái niệm chung nhưng sai với ràng buộc cụ thể của tình huống* (ví dụ: vượt ngân sách, thiếu khả năng giải thích *explainability*, vi phạm quyền riêng tư dữ liệu, hoặc không phù hợp thiết bị di động).
- **Quy tắc chấm điểm "Mất trắng" (All-or-Nothing):** Đặt \`"partialCredit": false\` cho mọi câu hỏi. Ở dạng \`matrix_tf\`, cài 1–2 phát biểu bẫy từ khóa mức độ tuyệt đối (*luôn luôn, không bao giờ, tự động đảm bảo 100%*) hoặc đánh tráo trách nhiệm giữa nhà phát triển và người dùng.
- **Độ dài & nhịp đọc:** Mỗi tình huống dài 2–5 câu thực tế (doanh nghiệp, trường học, bệnh viện, ngân hàng, thương mại điện tử), đủ dữ kiện để loại trừ nhiễu và hoàn thành trong ~60–70 giây/câu.
- **Giải thích sư phạm chuẩn Training Mode:** Mọi câu hỏi phải có \`explanation.summary\` ngắn gọn, \`explanation.correctReason\` giải thích vì sao đúng với bối cảnh, \`explanation.distractorNotes\` chỉ rõ bẫy ở các đáp án sai, và \`explanation.tip\` mẹo nhớ thi Certiport.

${trackSpecificRules}

## 4. SCHEMA CHÍNH XÁC CHO ${selectedTypes.length} DẠNG CÂU HỎI ĐƯỢC PHÉP DÙNG
Phân bổ đa dạng các dạng sau trong **${safeCount} câu hỏi**:
${typeRulesText}

## 5. KHUNG JSON MẪU ĐỂ BẠN ĐIỀN ĐẦY ĐỦ ${safeCount} CÂU HỎI
\`\`\`json
{
  "id": "deck-${config.track.toLowerCase()}-${safeCount}q",
  "title": "${defaultTitle}",
  "description": "Bộ đề mô phỏng chuẩn Certiport gồm ${safeCount} câu bao phủ ${domains.map((d) => d.id).join(', ')}.",
  "track": "${config.track}",
  "language": "${config.language}",
  "durationMinutes": ${durationMinutes},
  "passScore": ${passScore},
  "version": "1.0.0",
  "createdAt": "2026-12-09T00:00:00.000Z",
  "updatedAt": "2026-12-09T00:00:00.000Z",
  "questions": [
    /* Sinh đủ ${safeCount} object câu hỏi hoàn chỉnh tuân thủ tuyệt đối schema ở Mục 4 */
  ]
}
\`\`\`

Hãy kiểm tra chéo lại trước khi xuất: đủ đúng **${safeCount} câu**, mọi \`correctOptionId\`/\`correctOptionIds\`/\`correctOrder\`/\`correctSourceId\`/\`correctCellIds\`/\`{{blankId}}\` đều khớp ID hợp lệ, không dùng \`...\`, và xuất toàn bộ JSON ngay bây giờ.`;
}

export function buildWeaknessRemediationPrompt(
  track: ExamTrack,
  weakObjectives: { objectiveId: string; accuracy: number }[],
  count = 15,
): string {
  const resolvedTrack: 'GEN_AI' | 'ITS_AI' = track === 'ITS_AI' ? 'ITS_AI' : 'GEN_AI';
  const sortedWeak = [...weakObjectives]
    .sort((a, b) => a.accuracy - b.accuracy)
    .slice(0, 10);

  const objectiveIds = sortedWeak.map((item) => item.objectiveId);
  const weakSummaryLines = sortedWeak
    .map((item) => `- Mục tiêu **${item.objectiveId}**: tỷ lệ đúng hiện tại chỉ đạt **${Math.round(item.accuracy)}%** -> Cần ưu tiên nhiều câu tình huống bẫy cao.`)
    .join('\n');

  const basePrompt = buildGeminiCanvasPrompt({
    track: resolvedTrack,
    domainIds: [],
    objectiveIds,
    questionCount: Math.min(100, Math.max(1, count)),
    language: 'vi',
    titleHint: `Bộ đề Bù Lỗ Hổng (${resolvedTrack === 'GEN_AI' ? 'Gen AI' : 'ITS-307'}) — ${objectiveIds.join(', ') || 'Toàn khung'}`,
  });

  if (sortedWeak.length === 0) {
    return basePrompt;
  }

  return `## CHẾ ĐỘ BÙ LỖ HỔNG TỪ KẾT QUẢ THI THỬ (WEAKNESS REMEDIATION)
Thí sinh vừa hoàn thành bài kiểm tra và bị hổng kiến thức ở các mục tiêu sau (xếp từ yếu nhất đến khá hơn):
${weakSummaryLines}

Hãy tăng tỷ trọng câu hỏi khó (\`difficulty: "medium" | "hard"\`) và bẫy kinh điển của Certiport tập trung trực diện vào các mục tiêu yếu nêu trên.

---

${basePrompt}`;
}
