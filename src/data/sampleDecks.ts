import type { ExamDeck } from '../types/exam';

export const SAMPLE_GEN_AI_DECK: ExamDeck = {
  id: 'starter-gen-ai-12',
  title: 'Bộ đề mẫu Gen AI Foundations (12 câu chuẩn 7 dạng Certiport)',
  description:
    'Bộ đề khởi động gồm 12 câu hỏi tình huống tiếng Việt (kèm thuật ngữ tiếng Anh gốc) phủ đủ 4 Domain và toàn bộ 7 dạng tương tác của kỳ thi Certiport Generative AI Foundations (CCS). Đề thi thật gồm 40–45 câu trong 50 phút.',
  track: 'GEN_AI',
  language: 'vi',
  durationMinutes: 15,
  passScore: 700,
  version: '1.0.0',
  createdAt: '2026-12-09T00:00:00.000Z',
  updatedAt: '2026-12-09T00:00:00.000Z',
  isBuiltIn: true,
  questions: [
    {
      id: 'genai-q01',
      type: 'single_choice',
      track: 'GEN_AI',
      domainId: 'D1',
      objectiveId: '1.1',
      difficulty: 'easy',
      prompt:
        'Một trường đại học muốn xây dựng hệ thống giúp sinh viên tự động soạn dàn ý bài thuyết trình mới dựa trên tài liệu môn học thay vì chỉ trả về danh sách liên kết tài liệu gốc. Giải pháp nào phù hợp nhất với mô tả này?',
      instruction: 'Chọn 1 đáp án đúng nhất.',
      partialCredit: false,
      options: [
        {
          id: 'A',
          text: 'AI tạo sinh (Generative AI), vì mô hình tổng hợp nội dung mới từ các mẫu đã học thay vì chỉ truy xuất liên kết có sẵn',
        },
        {
          id: 'B',
          text: 'Công cụ tìm kiếm (Search Engine), vì nó lập chỉ mục các trang web và tạo sinh dàn ý mới bằng cách xếp hạng từ khóa',
        },
        {
          id: 'C',
          text: 'AI phân biệt (Discriminative AI), vì nó chuyên sinh văn bản dài dựa trên phân loại nhị phân',
        },
        {
          id: 'D',
          text: 'AI dự đoán thống kê (Statistical Predictive AI), vì nó luôn tạo ra các đoạn văn bản sáng tạo mới từ dữ liệu bảng',
        },
      ],
      correctOptionId: 'A',
      explanation: {
        summary:
          'Generative AI tạo ra nội dung mới (văn bản, hình ảnh, âm thanh, video), khác với Search Engine (chỉ truy xuất tài liệu sẵn có) và Predictive/Discriminative AI (dự báo giá trị hoặc phân loại nhãn).',
        correctReason:
          'Yêu cầu của trường là soạn dàn ý mới chứ không chỉ tìm liên kết gốc -> đúng bản chất tổng hợp nội dung mới của Generative AI.',
        distractorNotes: {
          B: 'Search Engine truy xuất và xếp hạng tài liệu đã tồn tại, không tạo nội dung mới.',
          C: 'Discriminative AI tập trung phân biệt/phân loại giữa các lớp dữ liệu, không tạo sinh nội dung.',
          D: 'Predictive/Statistical AI dự báo giá trị hoặc xu hướng số, không phải để viết dàn ý thuyết trình mới.',
        },
        tip: 'Mục tiêu 1.1 thường kiểm tra sự khác biệt giữa Generative AI vs Search Engine vs Predictive/Discriminative AI.',
      },
    },
    {
      id: 'genai-q02',
      type: 'multiple_choice',
      track: 'GEN_AI',
      domainId: 'D1',
      objectiveId: '1.5',
      difficulty: 'medium',
      prompt:
        'Một doanh nghiệp tài chính muốn chọn công cụ AI tạo sinh để nhân viên xử lý hợp đồng nội bộ, đồng thời kiểm soát chặt dữ liệu không bị dùng để huấn luyện mô hình công khai và tùy chỉnh sâu các tham số đầu ra. Những yếu tố/công cụ nào sau đây đáp ứng đúng yêu cầu? (Chọn 2 đáp án)',
      instruction: 'Chọn đúng 2 đáp án. Thiếu hoặc thừa đáp án sẽ không được tính điểm.',
      partialCredit: false,
      requiredCount: 2,
      options: [
        {
          id: 'A',
          text: 'Đánh giá tiêu chí Quyền riêng tư dữ liệu (Data privacy), Bảo mật (Security) và Tham số kiểm soát đầu ra (Parameters for output control)',
        },
        {
          id: 'B',
          text: 'Cân nhắc nền tảng doanh nghiệp như Microsoft Azure AI Studio cho phép thiết lập kiểm soát và bảo mật dữ liệu tổ chức',
        },
        {
          id: 'C',
          text: 'Dùng tài khoản miễn phí của công cụ thiết kế poster phổ thông trên trình duyệt và dán toàn bộ hợp đồng khách hàng vào',
        },
        {
          id: 'D',
          text: 'Chỉ cần dựa vào tiêu chí giao diện đẹp mắt và số lượng mẫu banner marketing có sẵn',
        },
      ],
      correctOptionIds: ['A', 'B'],
      explanation: {
        summary:
          'Mục tiêu 1.5 liệt kê 9 tiêu chí chọn công cụ (trong đó có data privacy, security, customizability, parameters for output control) và các công cụ doanh nghiệp như Microsoft Azure AI Studio.',
        correctReason:
          'Cả A (nhóm tiêu chí bảo mật & tham số kiểm soát) và B (công cụ phù hợp triển khai kiểm soát doanh nghiệp) đều giải quyết đúng ràng buộc bảo mật hợp đồng.',
        distractorNotes: {
          C: 'Đưa hợp đồng thật lên công cụ miễn phí công cộng vi phạm nghiêm trọng quyền riêng tư dữ liệu (4.3).',
          D: 'Mẫu banner marketing không liên quan đến xử lý hợp đồng tài chính bảo mật.',
        },
        tip: 'Ghi nhớ nhóm 9 công cụ (gồm MetaGPT, Azure AI Studio, Google Gems...) và 9 tiêu chí lựa chọn trong mục 1.5.',
      },
    },
    {
      id: 'genai-q03',
      type: 'hotspot_table',
      track: 'GEN_AI',
      domainId: 'D1',
      objectiveId: '1.6',
      difficulty: 'medium',
      prompt:
        'Trong bảng tình huống dưới đây, hãy nhấp chọn đúng 2 ô thể hiện các GIỚI HẠN CỐT LÕI (Limitations) của AI tạo sinh được nêu trực tiếp trong chuẩn Certiport.',
      instruction: 'Nhấp chọn đúng 2 ô phù hợp trong bảng.',
      partialCredit: false,
      requiredSelections: 2,
      grid: {
        title: 'Khảo sát hành vi thực tế của công cụ Generative AI',
        headers: ['Khía cạnh', 'Tình huống 1', 'Tình huống 2'],
        rows: [
          {
            rowLabel: 'Tính nhất quán thị giác',
            cells: [
              {
                id: 'cell-clocks',
                label: 'Ảnh AI vẽ phòng khách có hai chiếc đồng hồ treo tường nhưng mỗi chiếc chỉ một múi giờ khác hẳn nhau',
                selectable: true,
              },
              {
                id: 'cell-gpu-fast',
                label: 'Mô hình mất 2 giây để tạo xong một đoạn văn bản tóm tắt 50 từ',
                selectable: true,
              },
            ],
          },
          {
            rowLabel: 'Quyền riêng tư mặc định',
            cells: [
              {
                id: 'cell-training',
                label: 'Lịch sử hội thoại của người dùng có thể bị sử dụng để huấn luyện mô hình nếu không bật tùy chọn riêng tư (privacy settings)',
                selectable: true,
              },
              {
                id: 'cell-gem',
                label: 'Người dùng có thể lưu hướng dẫn tùy chỉnh vào Google Gems để tái sử dụng nhiều lần',
                selectable: true,
              },
            ],
          },
        ],
      },
      correctCellIds: ['cell-clocks', 'cell-training'],
      explanation: {
        summary:
          'Mục 1.6 nêu đích danh ví dụ "two clocks, each show a different time" (thiếu tính nhất quán) và việc hội thoại bị dùng để huấn luyện nếu không bật privacy settings.',
        correctReason:
          'Hai ô được chọn phản ánh đúng hai giới hạn quan trọng trong mục 1.6.iv và 1.6.vi.',
        distractorNotes: {
          'cell-gpu-fast': 'Tốc độ xử lý nhanh là ưu điểm vận hành, không phải giới hạn.',
          'cell-gem': 'Google Gems là tính năng tùy biến công cụ (thuộc mục 1.4), không phải giới hạn.',
        },
        tip: 'Hình ảnh "hai đồng hồ chỉ hai giờ khác nhau" là ví dụ kinh điển nguyên văn trong PDF Gen AI 1.6.vi.',
      },
    },
    {
      id: 'genai-q04',
      type: 'single_choice',
      track: 'GEN_AI',
      domainId: 'D2',
      objectiveId: '2.2',
      difficulty: 'easy',
      prompt:
        'Giáo viên Vật lý có một bài báo khoa học dài 3 trang viết cho bậc đại học và muốn biến đổi nội dung đó thành tài liệu giải thích dễ hiểu cho học sinh lớp 7 kèm 1 bảng so sánh định dạng Markdown. Yêu cầu này thuộc nhóm kỹ năng viết prompt nào?',
      instruction: 'Chọn 1 đáp án đúng nhất.',
      partialCredit: false,
      options: [
        {
          id: 'A',
          text: 'Chuyển đổi nội dung (Transform content): cá nhân hóa để hỗ trợ học tập và định dạng lại nội dung theo yêu cầu',
        },
        {
          id: 'B',
          text: 'Thu thập thông tin thô (Content gathering) từ bộ nhớ công cụ tìm kiếm',
        },
        {
          id: 'C',
          text: 'Reverse prompting để suy ngược câu lệnh từ một bức ảnh minh họa',
        },
        {
          id: 'D',
          text: 'Tạo sinh video từ văn bản (Generating video from a prompt)',
        },
      ],
      correctOptionId: 'A',
      explanation: {
        summary:
          'Điều chỉnh độ khó cho đối tượng người học (Personalizing and adapting content for learning) và chuyển sang bảng Markdown (Reformatting content) nằm trong mục 2.2 Transform content.',
        correctReason: 'Prompt thực hiện chuyển đổi hình thức và cấp độ tiếp thu từ tài liệu nguồn có sẵn.',
        tip: 'Phân biệt mục 2.1 (tạo/thu thập/tóm tắt văn bản) với 2.2 (chuyển đổi định dạng, ngôn ngữ, phương tiện, cấp độ người học).',
      },
    },
    {
      id: 'genai-q05',
      type: 'matching',
      track: 'GEN_AI',
      domainId: 'D2',
      objectiveId: '2.4',
      difficulty: 'medium',
      prompt:
        'Một nhóm sản xuất phim tài liệu cần sử dụng AI để xử lý kho tư liệu video và ảnh cũ. Hãy ghép mỗi yêu cầu sản xuất ở cột phải với đúng tác vụ video tạo sinh (Video creation & transformation) ở cột trái.',
      instruction: 'Ghép mỗi yêu cầu với đúng 1 tác vụ. Một tác vụ nguồn không dùng đến.',
      partialCredit: false,
      allowReuse: false,
      sources: [
        { id: 'v1', text: 'Adding motion to images (Thêm chuyển động cho ảnh tĩnh)' },
        { id: 'v2', text: 'Interpolating between images (Nội suy chuyển cảnh giữa nhiều ảnh)' },
        { id: 'v3', text: 'Colorizing a black and white movie (Tô màu phim đen trắng)' },
        { id: 'v4', text: 'Generating an avatar that reads a script (Tạo avatar đọc kịch bản)' },
        { id: 'v5', text: 'Adding and removing objects in a video (Thêm và xóa vật thể trong video)' },
      ],
      targets: [
        {
          id: 't1',
          text: 'Khôi phục thước phim tư liệu năm 1965 chỉ có hai màu trắng-đen thành video màu tự nhiên',
          correctSourceId: 'v3',
        },
        {
          id: 't2',
          text: 'Tạo hiệu ứng người mẫu trong 1 bức ảnh chân dung duy nhất chớp mắt và quay nhẹ đầu',
          correctSourceId: 'v1',
        },
        {
          id: 't3',
          text: 'Sinh các khung hình chuyển tiếp mượt mà nối giữa bức ảnh tòa nhà năm 1990 và năm 2025',
          correctSourceId: 'v2',
        },
        {
          id: 't4',
          text: 'Xóa bỏ chiếc micro vô tình lọt vào góc khung hình trong đoạn phỏng vấn đã quay',
          correctSourceId: 'v5',
        },
      ],
      explanation: {
        summary:
          'Mục 2.4 quy định 7 tác vụ video riêng biệt: Adding motion (1 ảnh tĩnh), Interpolating (nối nhiều ảnh), Colorizing (tô màu), Prompt-to-video, Avatar reading script, Adding/removing objects, Automated subtitling.',
        correctReason: 'Mỗi nhu cầu khớp chính xác 1-1 với mô tả kỹ thuật trong chuẩn 2.4.',
        tip: 'Phân biệt kỹ "Adding motion to images" (làm sống động 1 ảnh) với "Interpolating between images" (nội suy chuyển tiếp giữa từ 2 ảnh trở lên).',
      },
    },
    {
      id: 'genai-q06',
      type: 'single_choice',
      track: 'GEN_AI',
      domainId: 'D3',
      objectiveId: '3.1',
      difficulty: 'medium',
      prompt:
        'Dựa vào cặp Initial Prompt và Output ở khung bên trái, bước tinh chỉnh nào giúp khắc phục trực tiếp nhược điểm của câu trả lời hiện tại?',
      instruction: 'Đọc kỹ Exhibit bên trái và chọn 1 đáp án đúng nhất.',
      exhibit: {
        title: 'Given an initial prompt and its output (Mục 3.1)',
        kind: 'prompt_output',
        promptText: 'Giải thích về điện toán đám mây.',
        outputText:
          'Điện toán đám mây là việc cung cấp các tài nguyên công nghệ thông tin theo nhu cầu qua Internet với chính sách thanh toán theo mức sử dụng, bao gồm các lớp kiến trúc IaaS, PaaS, SaaS, khả năng co giãn đàn hồi (elasticity) và mô hình trách nhiệm chia sẻ giữa nhà cung cấp hạ tầng ảo hóa với khách hàng doanh nghiệp.',
      },
      partialCredit: false,
      options: [
        {
          id: 'A',
          text: 'Bổ sung Persona, Context và Style: chỉ định AI đóng vai giáo viên tiểu học giải thích bằng ví dụ đời thường dễ hiểu cho học sinh 10 tuổi',
        },
        {
          id: 'B',
          text: 'Yêu cầu AI dùng kỹ thuật Self-consistency để chạy lại đúng câu lệnh cũ 5 lần',
        },
        {
          id: 'C',
          text: 'Chèn thêm thuật ngữ viết tắt như IaaS, PaaS, SLA vào Initial Prompt để AI viết hàn lâm hơn',
        },
        {
          id: 'D',
          text: 'Chuyển prompt sang mô hình tạo video để xuất thành phim đen trắng',
        },
      ],
      correctOptionId: 'A',
      explanation: {
        summary:
          'Initial Prompt quá chung chung, thiếu Persona (vai trò), Context (đối tượng người nghe là ai, dùng vào việc gì) và Style (giọng điệu gần gũi).',
        correctReason:
          'Khi không nêu Context và Style, AI mặc định viết theo kiểu định nghĩa kỹ thuật hàn lâm; bổ sung vai trò và đối tượng sẽ điều hướng đầu ra sát mục tiêu ngay.',
        distractorNotes: {
          B: 'Chạy lại prompt mơ hồ nhiều lần không giải quyết được việc thiếu bối cảnh.',
          C: 'Thêm viết tắt làm prompt vi phạm nguyên tắc rõ ràng của trục Content (3.1.i).',
          D: 'Sai loại đầu ra cần thiết.',
        },
        tip: 'Dạng "Given an initial prompt and its output..." luôn kiểm tra 4 trục của 3.1: Content, Style, Persona, Context.',
      },
    },
    {
      id: 'genai-q07',
      type: 'dropdown_fill',
      track: 'GEN_AI',
      domainId: 'D3',
      objectiveId: '3.2',
      difficulty: 'medium',
      prompt:
        'Dựa vào cặp Prompt – Output bên trái khi dịch tài liệu y tế nội bộ, hãy chọn đầu vào bổ sung (Additional Inputs) phù hợp cho từng vị trí trống.',
      instruction: 'Hoàn thành tất cả các ô thả xuống trong đoạn văn.',
      exhibit: {
        title: 'Tình huống tinh chỉnh đầu vào bổ sung (Mục 3.2)',
        kind: 'prompt_output',
        promptText: 'Dịch đoạn hướng dẫn sử dụng máy đo đường huyết này sang tiếng Việt.',
        outputText:
          'AI dịch "fasting blood glucose" thành "đường huyết chạy nhanh" và trình bày thành một đoạn văn dài khó đọc thay vì phiếu hướng dẫn 3 cột của bệnh viện.',
      },
      partialCredit: false,
      template:
        'Để AI dịch chuẩn các thuật ngữ y khoa nội bộ, người dùng cần đính kèm {{b1}}. Để đầu ra tuân thủ đúng cấu trúc phiếu hướng dẫn 3 cột của bệnh viện, cần bổ sung {{b2}}. Ngoài ra, có thể đưa 2 mẫu phiếu đã biên tập chuẩn làm {{b3}}.',
      blanks: [
        {
          id: 'b1',
          label: 'Đầu vào sửa lỗi dịch thuật ngữ',
          options: [
            'Bảng thuật ngữ chuyên ngành (Glossary for translation)',
            'Lịch sử trò chuyện về thời tiết',
            'Ảnh chụp màn hình giao diện đăng nhập',
          ],
          correctOption: 'Bảng thuật ngữ chuyên ngành (Glossary for translation)',
        },
        {
          id: 'b2',
          label: 'Đầu vào định hình bố cục đầu ra',
          options: [
            'Biểu mẫu cấu trúc chuẩn (Templates)',
            'Tác vụ tô màu video đen trắng',
            'Thuật toán K-means',
          ],
          correctOption: 'Biểu mẫu cấu trúc chuẩn (Templates)',
        },
        {
          id: 'b3',
          label: 'Ví dụ minh họa mẫu',
          options: [
            'Ví dụ mẫu (Examples / Few-shot prompting)',
            'Tấn công đối nghịch (Adversarial examples)',
            'Phụ đề tự động (Automated subtitling)',
          ],
          correctOption: 'Ví dụ mẫu (Examples / Few-shot prompting)',
        },
      ],
      explanation: {
        summary:
          'Mục 3.2 liệt kê 5 đầu vào bổ sung kinh điển: Examples, Glossary for translation, Templates, Documents for research, Earlier conversation in the same thread.',
        correctReason:
          'Glossary xử lý thuật ngữ dịch, Templates cố định cấu trúc phiếu 3 cột, và Examples minh họa phong cách thực tế.',
        tip: 'Nhìn thấy từ khóa "dịch sai thuật ngữ" -> nghĩ ngay tới Glossary for translation (3.2.ii).',
      },
    },
    {
      id: 'genai-q08',
      type: 'matching',
      track: 'GEN_AI',
      domainId: 'D3',
      objectiveId: '3.3',
      difficulty: 'hard',
      prompt:
        'Ghép mỗi kịch bản sử dụng dưới đây với đúng kỹ thuật viết prompt nâng cao (Mục 3.3 & 3.4).',
      instruction: 'Mỗi kỹ thuật chỉ chọn tối đa 1 lần. Có 1 kỹ thuật thừa không sử dụng.',
      partialCredit: false,
      allowReuse: false,
      sources: [
        { id: 'p1', text: 'Zero-shot prompting' },
        { id: 'p2', text: 'Chain-of-thought (CoT)' },
        { id: 'p3', text: 'Self-consistency' },
        { id: 'p4', text: 'Generate knowledge' },
        { id: 'p5', text: 'Prompt chaining' },
        { id: 'p6', text: 'Reverse prompting' },
      ],
      targets: [
        {
          id: 'pt1',
          text: 'Yêu cầu AI suy luận từng bước logic trung gian trước khi đưa ra đáp án cuối cho bài toán lập lịch',
          correctSourceId: 'p2',
        },
        {
          id: 'pt2',
          text: 'Chạy cùng câu hỏi suy luận nhiều lần độc lập để lấy nhiều lời giải rồi chọn kết quả xuất hiện đồng thuận nhất',
          correctSourceId: 'p3',
        },
        {
          id: 'pt3',
          text: 'Yêu cầu AI tự liệt kê các sự kiện/kiến thức nền liên quan ở lượt đầu, rồi dùng chính kiến thức đó trả lời câu hỏi chính',
          correctSourceId: 'p4',
        },
        {
          id: 'pt4',
          text: 'Chia quy trình tạo chiến dịch marketing thành 3 prompt nối tiếp: Lập chân dung khách hàng -> Viết thông điệp -> Tạo kịch bản email',
          correctSourceId: 'p5',
        },
        {
          id: 'pt5',
          text: 'Đưa một bài viết mẫu rất hay vào và yêu cầu AI viết ngược lại câu lệnh (prompt) có thể tạo ra bài viết tương tự',
          correctSourceId: 'p6',
        },
      ],
      explanation: {
        summary:
          '7 kỹ thuật cốt lõi trong Domain 3 gồm Zero-shot, Few-shot, Chain-of-thought, Self-consistency, Generate knowledge, Prompt chaining và Reverse prompting.',
        correctReason:
          'CoT là suy luận từng bước trong 1 prompt; Prompt chaining là nối chuỗi nhiều prompt; Self-consistency là lấy nhiều đường suy luận để bỏ phiếu đồng thuận; Generate knowledge là tự sinh nền kiến thức trước khi trả lời; Reverse prompting là suy ngược từ output ra prompt.',
        tip: 'Phân biệt cực kỹ Chain-of-thought vs Prompt chaining vs Self-consistency vì đây là cụm câu hỏi hay gây nhầm lẫn nhất.',
      },
    },
    {
      id: 'genai-q09',
      type: 'sequencing',
      track: 'GEN_AI',
      domainId: 'D3',
      objectiveId: '3.5',
      difficulty: 'medium',
      prompt:
        'Một phóng viên dùng AI tóm tắt báo cáo tài chính quý hiện tại và các mốc lịch sử thành lập công ty. Hãy chọn và sắp xếp 4 bước ĐÚNG để kiểm chứng độ chính xác của đầu ra AI (Mục 3.5).',
      instruction: 'Chọn đúng 4 bước từ danh sách trái và xếp theo thứ tự thực hiện sang phải (loại bỏ bước sai).',
      partialCredit: false,
      requiredCount: 4,
      items: [
        {
          id: 'seq1',
          text: 'Tách riêng các nhận định thành 3 nhóm cần kiểm chứng: Sự kiện lịch sử, Thông tin hiện hành và Số liệu thống kê',
        },
        {
          id: 'seq2',
          text: 'Đối chiếu số liệu tài chính và tính toán lại trực tiếp trên báo cáo tài chính gốc đã kiểm toán',
        },
        {
          id: 'seq3',
          text: 'Kiểm tra các sự kiện lịch sử và thông tin thời sự mới nhất qua nguồn lưu trữ chính thức và báo chí uy tín',
        },
        {
          id: 'seq4',
          text: 'Chỉnh sửa các số liệu/mốc thời gian sai lệch (hallucinations) trước khi xuất bản và ghi chú nguồn tham chiếu',
        },
        {
          id: 'seq-bad',
          text: 'Hỏi lại chính chatbot câu "Bạn có chắc 100% không?" rồi tin dùng ngay nếu AI trả lời "Có"',
        },
      ],
      correctOrder: ['seq1', 'seq2', 'seq3', 'seq4'],
      explanation: {
        summary:
          'Mục 3.5 yêu cầu kiểm chứng 3 loại dữ kiện (Historical facts, Current facts, Numerical data) bằng nguồn độc lập và tự xác minh số liệu thay vì hỏi lại chính AI.',
        correctReason:
          'Phân loại dữ kiện -> kiểm chứng số liệu gốc -> đối chiếu nguồn lịch sử/thời sự độc lập -> hiệu đính trước khi phát hành.',
        distractorNotes: {
          'seq-bad': 'Chatbot có thể tự tin khẳng định lại thông tin ảo giác (hallucination); hỏi lại AI không phải phương pháp kiểm chứng hợp lệ.',
        },
        tip: 'Luôn loại ngay bất kỳ lựa chọn nào đề xuất "hỏi lại AI xem có chắc chắn không".',
      },
    },
    {
      id: 'genai-q10',
      type: 'matrix_tf',
      track: 'GEN_AI',
      domainId: 'D4',
      objectiveId: '4.1',
      difficulty: 'medium',
      prompt:
        'Đánh giá tính Đúng hoặc Sai của các phát biểu sau về Thiên kiến (Bias) và Hàng rào kiểm soát (Guardrails) trong AI tạo sinh.',
      instruction: 'Chọn Đúng hoặc Sai cho tất cả 4 phát biểu.',
      partialCredit: false,
      trueLabel: 'Đúng',
      falseLabel: 'Sai',
      statements: [
        {
          id: 'st1',
          text: 'Các mô hình AI tạo sinh khác nhau có thể thể hiện những dạng thiên kiến khác nhau do dữ liệu huấn luyện và thiết kế khác nhau.',
          correct: true,
        },
        {
          id: 'st2',
          text: 'Một số nền tảng như Azure OpenAI cho phép bật hoặc tắt các hàng rào kiểm soát (guardrails) bổ sung tùy nhu cầu triển khai.',
          correct: true,
        },
        {
          id: 'st3',
          text: 'Thiên kiến chỉ có thể đến từ tập dữ liệu huấn luyện, không bao giờ xuất phát từ cách người dùng viết prompt.',
          correct: false,
        },
        {
          id: 'st4',
          text: 'Khi nhà phát triển thêm guardrails vào mô hình, điều đó đảm bảo mô hình hoàn toàn trung lập và không còn bất kỳ thiên kiến nào.',
          correct: false,
        },
      ],
      explanation: {
        summary:
          'Mục 4.1 khẳng định: bias có thể đến từ dữ liệu huấn luyện, từ chính prompt của người dùng, và bản thân người tạo mô hình cũng có thể đưa quan điểm/bias vào thông qua việc thiết kế guardrails.',
        correctReason:
          'Phát biểu 1 và 2 trích đúng 4.1.ii và 4.1.iii (Azure OpenAI). Phát biểu 3 sai vì prompt cũng gây bias (4.1.iv). Phát biểu 4 sai vì guardrails không đảm bảo triệt tiêu tuyệt đối bias (4.1.iii).',
        tip: 'Cảnh giác các từ khóa tuyệt đối ("không bao giờ", "hoàn toàn") trong câu hỏi Đúng/Sai của Certiport.',
      },
    },
    {
      id: 'genai-q11',
      type: 'multiple_choice',
      track: 'GEN_AI',
      domainId: 'D4',
      objectiveId: '4.3',
      difficulty: 'medium',
      prompt:
        'Nhân viên phòng Nhân sự dự định tải bảng lương gồm số CCCD, số tài khoản và địa chỉ nhà của 500 nhân viên lên một chatbot AI công cộng miễn phí để nhờ thống kê nhanh. Hành động này tiềm ẩn những rủi ro và hệ lụy nào theo chuẩn Certiport? (Chọn 2 đáp án)',
      instruction: 'Chọn đúng 2 đáp án.',
      partialCredit: false,
      requiredCount: 2,
      options: [
        {
          id: 'A',
          text: 'Dữ liệu cá nhân (PII) và thông tin mật của công ty có nguy cơ bị dùng để huấn luyện mô hình công cộng nếu không có chế độ bảo mật/opt-out',
        },
        {
          id: 'B',
          text: 'Nguy cơ rò rỉ PII dẫn đến đánh cắp danh tính (identity theft), kéo theo hậu quả pháp lý dân sự hoặc hình sự và vi phạm chính sách nội bộ',
        },
        {
          id: 'C',
          text: 'Nếu nhân viên xóa lịch sử cuộc trò chuyện trên trình duyệt ngay sau đó, dữ liệu chắc chắn được xóa vĩnh viễn khỏi máy chủ huấn luyện',
        },
        {
          id: 'D',
          text: 'Chatbot công cộng miễn phí tự động mã hóa và lưu trữ ngoại tuyến toàn bộ bảng lương trên máy tính cá nhân của nhân viên',
        },
      ],
      correctOptionIds: ['A', 'B'],
      explanation: {
        summary:
          'Mục 4.3 nhấn mạnh rủi ro rò rỉ dữ liệu công ty và PII khi đưa lên mô hình công cộng chưa phê duyệt, nguy cơ identity theft dẫn đến trách nhiệm dân sự/hình sự.',
        correctReason: 'A và B phản ánh trực tiếp các ý 4.3.i – 4.3.v.',
        distractorNotes: {
          C: 'Xóa giao diện lịch sử chat không đồng nghĩa thu hồi dữ liệu đã gửi đi trừ khi có chính sách/cơ chế opt-out rõ ràng.',
          D: 'Chatbot web công cộng xử lý trên máy chủ đám mây, không chạy ngoại tuyến cục bộ.',
        },
        tip: 'Nhớ cụm từ PII -> Identity Theft -> Civil and criminal actions trong mục 4.3.',
      },
    },
    {
      id: 'genai-q12',
      type: 'single_choice',
      track: 'GEN_AI',
      domainId: 'D4',
      objectiveId: '4.4',
      difficulty: 'medium',
      prompt:
        'Một công ty truyền thông dùng AI viết hàng loạt bài tư vấn sức khỏe và đăng tải thẳng lên website mà không qua kiểm duyệt chuyên môn. Khi độc giả làm theo thông tin sai lệch dẫn đến thiệt hại sức khỏe và kiện công ty, nguyên tắc nào trong sử dụng AI có trách nhiệm đã bị vi phạm trực tiếp nhất?',
      instruction: 'Chọn 1 đáp án đúng nhất.',
      partialCredit: false,
      options: [
        {
          id: 'A',
          text: 'Thiếu sự giám sát của con người (Human oversight) và không nhận thức rằng người xuất bản phải chịu trách nhiệm cho nội dung mình tạo ra',
        },
        {
          id: 'B',
          text: 'Mô hình chưa sử dụng đủ lượng GPU trong quá trình huấn luyện ban đầu',
        },
        {
          id: 'C',
          text: 'Công ty quên sử dụng kỹ thuật Reverse prompting để tạo ảnh đại diện',
        },
        {
          id: 'D',
          text: 'Luật bản quyền yêu cầu mọi bài báo phải gắn nhãn màu đen trắng',
        },
      ],
      correctOptionId: 'A',
      explanation: {
        summary:
          'Mục 4.4 nêu rõ: bắt buộc có human oversight để tránh phát tán thông tin sai/gây hại dẫn tới rủi ro tài chính và pháp lý, và người sử dụng chịu trách nhiệm cho sản phẩm mình tạo ra.',
        correctReason: 'Đăng thẳng bài tư vấn sức khỏe do AI sinh ra mà không kiểm duyệt là vi phạm điển hình nguyên tắc Human oversight & Accountability.',
        tip: 'Người dùng/tổ chức phát hành luôn là chủ thể chịu trách nhiệm cuối cùng, không thể đổ lỗi cho mô hình AI.',
      },
    },
  ],
};

export const SAMPLE_ITS_AI_DECK: ExamDeck = {
  id: 'starter-its-307-12',
  title: 'Bộ đề mẫu ITS-307 AI (12 câu chuẩn 7 dạng Certiport)',
  description:
    'Bộ đề khởi động gồm 12 câu hỏi tình huống vòng đời phát triển AI (ITS-307 / AI2) phủ đủ 6 Domain và toàn bộ 7 dạng tương tác (bao gồm Confusion Matrix hotspot, tính Precision/Sensitivity/Specificity, CI/CD, Drift & Decommission). Đề thi thật gồm 45–50 câu trong 50 phút.',
  track: 'ITS_AI',
  language: 'vi',
  durationMinutes: 15,
  passScore: 700,
  version: '1.0.0',
  createdAt: '2026-12-09T00:00:00.000Z',
  updatedAt: '2026-12-09T00:00:00.000Z',
  isBuiltIn: true,
  questions: [
    {
      id: 'its-q01',
      type: 'single_choice',
      track: 'ITS_AI',
      domainId: 'D1',
      objectiveId: '1.3',
      difficulty: 'medium',
      prompt:
        'Một chuỗi nhà thuốc muốn xây dựng tính năng phân loại ảnh hóa đơn viết tay thành 12 nhóm thuốc phổ biến với ngân sách hạn chế và chỉ có 400 ảnh hóa đơn nội bộ. Hướng tiếp cận mô hình nào phù hợp nhất?',
      instruction: 'Chọn 1 đáp án đúng nhất.',
      partialCredit: false,
      options: [
        {
          id: 'A',
          text: 'Sử dụng mô hình nhận diện văn bản/ảnh đã huấn luyện sẵn (pre-trained) và tinh chỉnh (fine-tune) trên 400 ảnh hóa đơn nội bộ',
        },
        {
          id: 'B',
          text: 'Huấn luyện từ đầu (train from scratch) một mạng neural network sâu hàng trăm triệu tham số chỉ với 400 ảnh',
        },
        {
          id: 'C',
          text: 'Áp dụng thuật toán phân cụm không giám sát K-means vì bài toán này không có nhãn danh mục',
        },
        {
          id: 'D',
          text: 'Chuyển sang bài toán hồi quy (Regression) để dự đoán số lượng hóa đơn bán ra vào tháng sau',
        },
      ],
      correctOptionId: 'A',
      explanation: {
        summary:
          'Mục 1.3 yêu cầu nhận diện khi nào dùng mô hình pre-trained, fine-tune hay train from scratch dựa trên dữ liệu và nguồn lực thực tế.',
        correctReason:
          'Với chỉ 400 ảnh và ngân sách hạn chế, fine-tune từ một mô hình pre-trained tận dụng được tri thức thị giác sẵn có và khả thi về chi phí.',
        distractorNotes: {
          B: '400 ảnh quá ít để train from scratch mạng sâu -> dễ overfitting nặng và tốn kém.',
          C: 'Bài toán có 12 nhãn nhóm thuốc rõ ràng -> đây là Supervised Classification, không phải Unsupervised.',
          D: 'Regression dự đoán giá trị số liên tục, sai mục tiêu phân loại ảnh.',
        },
        tip: 'Dữ liệu nhỏ + ngân sách vừa phải -> ưu tiên Pre-trained / Fine-tune thay vì Train from scratch.',
      },
    },
    {
      id: 'its-q02',
      type: 'multiple_choice',
      track: 'ITS_AI',
      domainId: 'D1',
      objectiveId: '1.5',
      difficulty: 'medium',
      prompt:
        'Một ngân hàng triển khai hệ thống AI chấm điểm phê duyệt khoản vay tín dụng cá nhân. Để đáp ứng yêu cầu minh bạch, xác thực và tuân thủ quy định ngành ngân hàng (Mục 1.2 & 1.5), nhóm dự án bắt buộc phải làm 2 việc nào sau đây? (Chọn 2 đáp án)',
      instruction: 'Chọn đúng 2 đáp án.',
      partialCredit: false,
      requiredCount: 2,
      options: [
        {
          id: 'A',
          text: 'Lựa chọn phương pháp giải thích mô hình (explainability methods) để giải thích lý do phê duyệt hoặc từ chối cho khách hàng và cơ quan quản lý',
        },
        {
          id: 'B',
          text: 'Rà soát quy định pháp lý đặc thù của ngành tài chính – tín dụng, minh bạch mục đích thu thập dữ liệu và phân quyền người được xem kết quả',
        },
        {
          id: 'C',
          text: 'Ẩn toàn bộ tiêu chí chấm điểm và chỉ giao cho kỹ sư AI tự quyết định quy tắc tín dụng mà không cần chuyên gia nghiệp vụ (SME)',
        },
        {
          id: 'D',
          text: 'Công khai toàn bộ hồ sơ thu nhập cá nhân của khách hàng lên cổng thông tin mở để cộng đồng tự kiểm chứng',
        },
      ],
      correctOptionIds: ['A', 'B'],
      explanation: {
        summary:
          'Mục 1.5 nhấn mạnh rà soát luật chuyên ngành, truyền đạt mục đích thu thập dữ liệu, kiểm soát quyền xem kết quả và áp dụng explainability methods.',
        correctReason:
          'Lĩnh vực tín dụng yêu cầu khả năng giải trình cao và tuân thủ nghiêm ngặt luật bảo vệ dữ liệu tài chính.',
        distractorNotes: {
          C: 'Thiếu Business/Domain SME (1.2) và vi phạm minh bạch (1.5).',
          D: 'Vi phạm quyền riêng tư và kiểm soát người xem kết quả.',
        },
        tip: 'Trong tài chính và y tế trên ITS-307, Explainability và Legal compliance luôn là ưu tiên hàng đầu.',
      },
    },
    {
      id: 'its-q03',
      type: 'matrix_tf',
      track: 'ITS_AI',
      domainId: 'D2',
      objectiveId: '2.2',
      difficulty: 'medium',
      prompt:
        'Một đội ngũ thu thập dữ liệu đánh giá chất lượng tập dữ liệu ảnh X-quang phổi trước khi huấn luyện (Mục 2.2). Hãy chọn Đúng hoặc Sai cho từng nhận định.',
      instruction: 'Chọn Đúng hoặc Sai cho tất cả 4 nhận định.',
      partialCredit: false,
      trueLabel: 'Đúng',
      falseLabel: 'Sai',
      statements: [
        {
          id: 'd2-s1',
          text: 'Cần kiểm tra các phần tử dữ liệu bị thiếu (missing) hoặc tệp ảnh hỏng (corrupt) trước khi đưa vào huấn luyện.',
          correct: true,
        },
        {
          id: 'd2-s2',
          text: 'Cần đánh giá chất lượng gắn nhãn (annotation quality) xem bác sĩ có gắn nhãn nhất quán hay không.',
          correct: true,
        },
        {
          id: 'd2-s3',
          text: 'Chỉ cần thu thập thật nhiều ảnh từ một bệnh viện nhi khoa duy nhất là đủ độ đa dạng để áp dụng cho mọi độ tuổi bệnh nhân.',
          correct: false,
        },
        {
          id: 'd2-s4',
          text: 'Phương pháp thu thập dữ liệu không bao giờ tạo ra thiên kiến nếu kích thước tệp dữ liệu lớn hơn 100 GB.',
          correct: false,
        },
      ],
      explanation: {
        summary:
          'Mục 2.2 gồm 4 trụ cột: phát hiện missing/corrupt data, kiểm tra nguồn bias trong thu thập, đảm bảo cả số lượng lẫn độ đa dạng (amount & variety), và đánh giá annotation quality.',
        correctReason:
          'Dữ liệu lớn nhưng chỉ lấy từ 1 nhóm tuổi (nhi khoa) vẫn thiếu đa dạng (variety) và gây bias nghiêm trọng.',
        tip: 'Dung lượng lớn (amount) KHÔNG bao giờ thay thế được độ đa dạng (variety) của dữ liệu.',
      },
    },
    {
      id: 'its-q04',
      type: 'single_choice',
      track: 'ITS_AI',
      domainId: 'D3',
      objectiveId: '3.4',
      difficulty: 'hard',
      prompt:
        'Trong quá trình chuẩn bị dữ liệu cho hệ thống chấm điểm rủi ro bảo hiểm, cơ quan quản lý (regulators) và người dùng cuối yêu cầu mức độ minh bạch sâu về lý do lựa chọn các biến đầu vào. Nhóm kỹ thuật cần lập tài liệu ghi chép (Document data decisions) những nội dung cốt lõi nào theo chuẩn mục 3.4?',
      instruction: 'Chọn 1 đáp án đúng nhất.',
      partialCredit: false,
      options: [
        {
          id: 'A',
          text: 'Danh sách các giả định (assumptions), tiền đề/vị từ (predicates) và ràng buộc (constraints) làm cơ sở cho quyết định thiết kế dữ liệu',
        },
        {
          id: 'B',
          text: 'Chỉ ghi lại tên thư viện Python và thông số xung nhịp CPU của máy trạm lập trình',
        },
        {
          id: 'C',
          text: 'Chỉ lưu biểu đồ tốc độ tải trang web của giao diện đăng nhập người dùng',
        },
        {
          id: 'D',
          text: 'Xóa bỏ các giả định thiết kế để giữ bí mật thương mại tuyệt đối trước cơ quan kiểm toán',
        },
      ],
      correctOptionId: 'A',
      explanation: {
        summary:
          'Mục 3.4 nêu đích danh bộ ba cần tài liệu hóa cho regulators và end users: assumptions (giả định), predicates (tiền đề/điều kiện), và constraints (ràng buộc).',
        correctReason:
          'Các giả định, tiền đề và ràng buộc giúp chứng minh cơ sở hợp lý của thiết kế dữ liệu khi bị kiểm toán hoặc giải trình.',
        tip: 'Nhớ bộ ba từ khóa vàng của mục 3.4: "assumptions, predicates, and constraints".',
      },
    },
    {
      id: 'its-q05',
      type: 'sequencing',
      track: 'ITS_AI',
      domainId: 'D3',
      objectiveId: '3.2',
      difficulty: 'hard',
      prompt:
        'Hãy chọn và sắp xếp 4 bước ĐÚNG theo trình tự chuẩn của quy trình Kỹ thuật đặc trưng (Feature Engineering) và chuẩn bị tập Train/Test (Mục 3.1 – 3.3).',
      instruction: 'Chọn đúng 4 bước hợp lệ và sắp xếp từ đầu đến cuối (loại bỏ bước sai kỹ thuật).',
      partialCredit: false,
      requiredCount: 4,
      items: [
        {
          id: 'fe1',
          text: 'Tham vấn chuyên gia lĩnh vực (SMEs) để chọn các đặc trưng có ý nghĩa nghiệp vụ và dựng vector đặc trưng ban đầu',
        },
        {
          id: 'fe2',
          text: 'Tách dữ liệu thành tập huấn luyện (training) và tập kiểm thử (test) đảm bảo tập test đại diện cho thực tế',
        },
        {
          id: 'fe3',
          text: 'Xác định và áp dụng các phép biến đổi chuẩn (scaling/encoding) để tạo tập dữ liệu đã xử lý (processed datasets)',
        },
        {
          id: 'fe4',
          text: 'Kiểm tra lại xem các phép biến đổi đặc trưng đã được áp dụng chính xác và nhất quán trước khi huấn luyện',
        },
        {
          id: 'fe-leak',
          text: 'Dùng thông tin giá trị trung bình của tập Test để điền khuyết cho tập Train trước khi tách dữ liệu',
        },
      ],
      correctOrder: ['fe1', 'fe2', 'fe3', 'fe4'],
      explanation: {
        summary:
          'Quy trình đúng: Chọn đặc trưng cùng SME (3.1) -> Tách Train/Test đại diện (3.3) -> Áp dụng phép biến đổi đặc trưng (3.2) -> Kiểm tra tính đúng đắn của phép biến đổi (3.2).',
        correctReason:
          'Tách dữ liệu trước khi tính thống kê biến đổi giúp tránh rò rỉ dữ liệu (data leakage) từ tập test sang tập train.',
        distractorNotes: {
          'fe-leak': 'Sử dụng thống kê của tập test để biến đổi tập train gây data leakage, làm sai lệch kết quả đánh giá.',
        },
        tip: 'Luôn để ý bẫy data leakage (tính chuẩn hóa trước khi chia train/test) trong câu Sequencing của Domain 3.',
      },
    },
    {
      id: 'its-q06',
      type: 'matching',
      track: 'ITS_AI',
      domainId: 'D4',
      objectiveId: '4.1',
      difficulty: 'medium',
      prompt:
        'Ghép mỗi bài toán doanh nghiệp dưới đây với họ thuật toán / mô hình phù hợp nhất (Mục 4.1).',
      instruction: 'Chọn 1 thuật toán cho mỗi bài toán. Có 1 thuật toán thừa không sử dụng.',
      partialCredit: false,
      allowReuse: false,
      sources: [
        { id: 'alg1', text: 'Regression (Hồi quy)' },
        { id: 'alg2', text: 'Unsupervised learning — K-means (Phân cụm không nhãn)' },
        { id: 'alg3', text: 'Supervised classification — Decision Tree (Cây quyết định có giải thích)' },
        { id: 'alg4', text: 'Reinforcement learning (Học tăng cường)' },
        { id: 'alg5', text: 'Natural Language Processing — NLP (Xử lý ngôn ngữ tự nhiên)' },
      ],
      targets: [
        {
          id: 'prob1',
          text: 'Dự báo doanh thu liên tục (tính bằng triệu đồng) của từng cửa hàng trong tháng tới',
          correctSourceId: 'alg1',
        },
        {
          id: 'prob2',
          text: 'Tự động gom nhóm 200.000 khách hàng chưa gắn nhãn thành các phân khúc hành vi mua sắm tương đồng',
          correctSourceId: 'alg2',
        },
        {
          id: 'prob3',
          text: 'Phân loại hồ sơ vay vốn (Đạt / Không đạt) với yêu cầu xuất ra bộ quy tắc dễ giải thích cho nhân viên thẩm định',
          correctSourceId: 'alg3',
        },
        {
          id: 'prob4',
          text: 'Huấn luyện robot tự hành điều hướng trong kho hàng thông qua cơ chế thử-sai và điểm thưởng/phạt theo hành động',
          correctSourceId: 'alg4',
        },
      ],
      explanation: {
        summary:
          'Mục 4.1 kiểm tra khả năng khớp 5 họ thuật toán (Supervised, Unsupervised, Reinforcement, NLP, Regression) và thuật toán tiêu biểu (Neural network, Decision tree, K-means) với bài toán.',
        correctReason:
          'Dự báo số liên tục -> Regression; phân nhóm không nhãn -> K-means; phân loại cần giải thích quy tắc -> Decision Tree; tối ưu hành động qua thưởng/phạt -> Reinforcement Learning.',
        tip: 'Gặp từ khóa "chưa có nhãn / gom nhóm phân khúc" -> chọn K-means (Unsupervised); gặp "giá trị số liên tục" -> chọn Regression.',
      },
    },
    {
      id: 'its-q07',
      type: 'hotspot_table',
      track: 'ITS_AI',
      domainId: 'D4',
      objectiveId: '4.3',
      difficulty: 'hard',
      prompt:
        'Một mô hình phát hiện gian lận thẻ tín dụng được kiểm thử trên 10.000 giao dịch (dữ liệu mất cân bằng: chỉ 1% giao dịch thực sự là gian lận). Hãy nhấp chọn đúng 2 ô trên Confusion Matrix được sử dụng trực tiếp để tính chỉ số Độ chuẩn xác dương tính (Precision).',
      instruction: 'Nhấp chọn đúng 2 ô tạo nên công thức của Precision.',
      partialCredit: false,
      requiredSelections: 2,
      grid: {
        title: 'Confusion Matrix — Phát hiện gian lận giao dịch (N = 10.000)',
        headers: ['', 'Dự đoán: Gian lận (Positive)', 'Dự đoán: Hợp lệ (Negative)'],
        rows: [
          {
            rowLabel: 'Thực tế: Gian lận',
            cells: [
              { id: 'cm-tp', label: 'TP = 80', selectable: true, tone: 'accent' },
              { id: 'cm-fn', label: 'FN = 20', selectable: true },
            ],
          },
          {
            rowLabel: 'Thực tế: Hợp lệ',
            cells: [
              { id: 'cm-fp', label: 'FP = 40', selectable: true },
              { id: 'cm-tn', label: 'TN = 9.860', selectable: true },
            ],
          },
        ],
      },
      correctCellIds: ['cm-tp', 'cm-fp'],
      explanation: {
        summary:
          'Công thức Precision = TP / (TP + FP) = 80 / (80 + 40) = 66,7%. Chỉ số này nhìn theo cột "Dự đoán Positive" (TP và FP).',
        correctReason:
          'Precision trả lời câu hỏi: Trong số những giao dịch bị hệ thống báo động gian lận (TP + FP), có bao nhiêu phần trăm thực sự là gian lận (TP)?',
        distractorNotes: {
          'cm-fn': 'FN nằm trong công thức Recall/Sensitivity = TP / (TP + FN), không nằm trong Precision.',
          'cm-tn': 'TN nằm trong Accuracy và Specificity = TN / (TN + FP).',
        },
        tip: 'Mẹo nhớ Confusion Matrix: Precision lấy cột Dự đoán Positive (TP, FP); Sensitivity/Recall lấy hàng Thực tế Positive (TP, FN); Specificity lấy hàng Thực tế Negative (TN, FP).',
      },
    },
    {
      id: 'its-q08',
      type: 'dropdown_fill',
      track: 'ITS_AI',
      domainId: 'D4',
      objectiveId: '4.3',
      difficulty: 'hard',
      prompt:
        'Quan sát bảng kết quả kiểm thử mô hình chẩn đoán bệnh lý bên trái (N = 1.000 ca) và hoàn thành các nhận định đánh giá hiệu năng sau.',
      instruction: 'Chọn đúng giá trị cho cả 3 ô thả xuống.',
      exhibit: {
        title: 'Bảng kết quả Confusion Matrix & Huấn luyện',
        kind: 'table',
        tableHeaders: ['Chỉ số / Tập dữ liệu', 'Giá trị ghi nhận'],
        tableRows: [
          ['True Positive (TP)', '90 ca'],
          ['False Negative (FN)', '10 ca'],
          ['False Positive (FP)', '50 ca'],
          ['True Negative (TN)', '850 ca'],
          ['Accuracy trên tập Train', '99.2%'],
          ['Accuracy trên tập Test mới', '71.0%'],
        ],
      },
      partialCredit: false,
      template:
        'Dựa trên bảng số liệu, Độ nhạy (Sensitivity / Recall) của mô hình đạt {{m1}} và Độ đặc hiệu (Specificity) đạt {{m2}}. Ngoài ra, việc mô hình đạt 99.2% trên tập Train nhưng tụt xuống 71.0% trên tập Test cho thấy mô hình đang bị hiện tượng {{m3}}.',
      blanks: [
        {
          id: 'm1',
          label: 'Giá trị Sensitivity (Recall)',
          options: ['90.0% (90 / 100)', '64.3% (90 / 140)', '94.4% (850 / 900)'],
          correctOption: '90.0% (90 / 100)',
        },
        {
          id: 'm2',
          label: 'Giá trị Specificity',
          options: ['94.4% (850 / 900)', '90.0% (90 / 100)', '85.0% (850 / 1000)'],
          correctOption: '94.4% (850 / 900)',
        },
        {
          id: 'm3',
          label: 'Hiện tượng huấn luyện',
          options: ['Overfitting (Quá khớp)', 'Underfitting (Chưa khớp)', 'Data Annotation (Gắn nhãn)'],
          correctOption: 'Overfitting (Quá khớp)',
        },
      ],
      explanation: {
        summary:
          'Sensitivity = TP / (TP + FN) = 90 / (90 + 10) = 90.0%. Specificity = TN / (TN + FP) = 850 / (850 + 50) = 94.4%. Khoảng cách lớn giữa Train (99.2%) và Test (71.0%) là dấu hiệu kinh điển của Overfitting.',
        correctReason:
          'Mỗi chỉ số khớp chính xác phép tính từ bảng số liệu Exhibit.',
        tip: 'Bạn có thể mở Máy tính bỏ túi (Calculator) ngay trên thanh Tools ▾ trong phòng thi để bấm nhanh các phép chia TP/(TP+FN) và TN/(TN+FP)!',
      },
    },
    {
      id: 'its-q09',
      type: 'matrix_tf',
      track: 'ITS_AI',
      domainId: 'D4',
      objectiveId: '4.4',
      difficulty: 'medium',
      prompt:
        'Đánh giá các nhận định sau về Nguồn gây thiên kiến (Sources of Bias) trong quá trình huấn luyện mô hình AI (Mục 4.4).',
      instruction: 'Chọn Đúng hoặc Sai cho từng phát biểu.',
      partialCredit: false,
      trueLabel: 'Đúng',
      falseLabel: 'Sai',
      statements: [
        {
          id: 'b1',
          text: 'Cần xác nhận dữ liệu huấn luyện không chứa các tương quan giả/không liên quan (irrelevant correlations) mà mô hình có thể dựa nhầm vào để phân loại.',
          correct: true,
        },
        {
          id: 'b2',
          text: 'Cần đề phòng vòng lặp lời tiên tri tự hoàn thành (self-fulfilling prophecies) khi mô hình lặp lại và khuếch đại thiên kiến từ dữ liệu lịch sử.',
          correct: true,
        },
        {
          id: 'b3',
          text: 'Nếu tập dữ liệu mất cân bằng nặng (98% lớp A, 2% lớp B), mô hình luôn tự động cân bằng công bằng cho cả hai lớp mà không cần kiểm tra.',
          correct: false,
        },
        {
          id: 'b4',
          text: 'Đầu vào thực tế khi vận hành không cần phải giống với phân bố dữ liệu huấn luyện vì mô hình luôn tự suy luận chính xác mọi miền dữ liệu mới.',
          correct: false,
        },
      ],
      explanation: {
        summary:
          'Mục 4.4 liệt kê 4 kiểm tra bắt buộc: đầu vào khớp dữ liệu train, loại bỏ tương quan giả (irrelevant correlations), kiểm tra mất cân bằng dữ liệu (imbalances), và tránh self-fulfilling prophecies.',
        correctReason: 'Phát biểu 1 & 2 phản ánh đúng 4.4; phát biểu 3 & 4 mắc bẫy khẳng định sai về mất cân bằng và phân bố dữ liệu.',
        tip: 'Thuật ngữ "self-fulfilling prophecies based upon historical biases" là cụm từ rất đặc trưng của ITS-307 mục 4.4.',
      },
    },
    {
      id: 'its-q10',
      type: 'sequencing',
      track: 'ITS_AI',
      domainId: 'D5',
      objectiveId: '5.1',
      difficulty: 'hard',
      prompt:
        'Một công ty thương mại điện tử muốn đưa mô hình gợi ý sản phẩm vào ứng dụng di động thông qua pipeline vận hành (Mục 5.1). Hãy chọn và sắp xếp 4 bước ĐÚNG theo trình tự thiết kế & triển khai.',
      instruction: 'Chọn đúng 4 bước hợp lệ và sắp xếp theo thứ tự trước – sau.',
      partialCredit: false,
      requiredCount: 4,
      items: [
        {
          id: 'ml1',
          text: 'Thiết kế pipeline kết nối trực tiếp với các kho dữ liệu (data stores) hiện có của hệ thống',
        },
        {
          id: 'ml2',
          text: 'Xây dựng cổng kết nối (API integration) giữa mô hình AI và ứng dụng di động',
        },
        {
          id: 'ml3',
          text: 'Kiểm thử độ chính xác, độ bền vững (robustness), độ trễ (latency) và kích thước mô hình phù hợp với thiết bị di động',
        },
        {
          id: 'ml4',
          text: 'Thiết lập quy trình Tích hợp liên tục & Triển khai liên tục (CI/CD) để phát hành ổn định',
        },
        {
          id: 'ml-bad',
          text: 'Bỏ qua kiểm thử độ trễ và dung lượng vì điện thoại di động luôn có GPU mạnh tương đương cụm máy chủ đám mây',
        },
      ],
      correctOrder: ['ml1', 'ml2', 'ml3', 'ml4'],
      explanation: {
        summary:
          'Mục 5.1 quy định thiết kế pipeline kết nối data stores -> nối AI với ứng dụng -> kiểm thử accuracy, robustness, latency và kích thước theo ngữ cảnh (mobile) -> vận hành CI/CD.',
        correctReason:
          'Đáp ứng đúng quy trình kỹ thuật phần mềm & MLOps trong 5.1.',
        distractorNotes: {
          'ml-bad': 'Thiết bị di động bị giới hạn tài nguyên và độ trễ; mục 5.1 nêu đích danh "Test application to fit the size of use case (e.g., in AI for mobile applications)".',
        },
        tip: 'Khi gặp ngữ cảnh "mobile application" trong ITS-307, luôn nhớ kiểm tra size, latency và robustness.',
      },
    },
    {
      id: 'its-q11',
      type: 'single_choice',
      track: 'ITS_AI',
      domainId: 'D5',
      objectiveId: '5.3',
      difficulty: 'medium',
      prompt:
        'Một nền tảng chống gian lận trực tuyến sử dụng mô hình học theo thời gian thực (real-time learning model) tự cập nhật từ luồng giao dịch mới. Theo kế hoạch bảo mật ở mục 5.3, đâu là bề mặt tấn công (attack surface) đặc thù cần ưu tiên đánh giá phòng thủ?',
      instruction: 'Chọn 1 đáp án đúng nhất.',
      partialCredit: false,
      options: [
        {
          id: 'A',
          text: 'Tấn công đối nghịch (Adversarial attacks) đầu độc dữ liệu đầu vào thời gian thực nhằm làm lệch hành vi mô hình, kết hợp kiểm soát phân quyền truy cập nội bộ và bảo mật hạ tầng',
        },
        {
          id: 'B',
          text: 'Chỉ cần đổi phông chữ trên màn hình quản trị viên là ngăn chặn hoàn toàn mọi tấn công vào mô hình',
        },
        {
          id: 'C',
          text: 'Tắt hoàn toàn cơ chế ghi log (logging) để tin tặc không thể đọc được cảnh báo lỗi',
        },
        {
          id: 'D',
          text: 'Cấp quyền quản trị hệ thống cho toàn bộ người dùng cuối để họ tự chỉnh trọng số mô hình',
        },
      ],
      correctOptionId: 'A',
      explanation: {
        summary:
          'Mục 5.3 nêu rõ 3 trụ cột bảo mật: phân quyền truy cập nội bộ (internal access levels/permissions), bảo mật hạ tầng (infrastructure security), và đánh giá bề mặt tấn công như adversarial attacks trên real-time learning models.',
        correctReason:
          'Mô hình học thời gian thực rất nhạy cảm với dữ liệu đầu vào bị kẻ xấu thao túng có chủ đích (adversarial attacks).',
        tip: 'Mục 5.3 nhắc đích danh "adversarial attacks on real-time learning models".',
      },
    },
    {
      id: 'its-q12',
      type: 'multiple_choice',
      track: 'ITS_AI',
      domainId: 'D6',
      objectiveId: '6.5',
      difficulty: 'medium',
      prompt:
        'Sau 18 tháng vận hành hệ thống AI gợi ý tuyển dụng, bộ phát hiện trôi dữ liệu (Drift detector) liên tục phát cảnh báo do thị trường lao động thay đổi, đồng thời chỉ số hài lòng ở nhóm ứng viên mới ra trường giảm mạnh. Đội vận hành nên thực hiện 2 hành động nào theo chuẩn Domain 6? (Chọn 2 đáp án)',
      instruction: 'Chọn đúng 2 đáp án.',
      partialCredit: false,
      requiredCount: 2,
      options: [
        {
          id: 'A',
          text: 'Phản ứng kịp thời với cảnh báo drift, đo lường tác động bất lợi lên phân nhóm cụ thể (subgroups) và đưa phản hồi người dùng vào bản nâng cấp',
        },
        {
          id: 'B',
          text: 'Đánh giá tổng thể tác động kinh doanh, cộng đồng và xu hướng công nghệ để quyết định Tái huấn luyện (Retrain), Tiếp tục nguyên trạng, hoặc Ngừng vận hành (Decommission)',
        },
        {
          id: 'C',
          text: 'Tắt bộ phát hiện drift để hệ thống không phát cảnh báo nữa nhằm giữ nguyên KPI báo cáo',
        },
        {
          id: 'D',
          text: 'Bỏ qua phản hồi của nhóm ứng viên mới ra trường vì tỷ lệ hài lòng trung bình toàn hệ thống vẫn đạt 75%',
        },
      ],
      correctOptionIds: ['A', 'B'],
      explanation: {
        summary:
          'Domain 6 bao phủ giám sát & phản ứng theo cảnh báo (6.1), đo tác động lên phân nhóm cộng đồng (6.3), xử lý phản hồi người dùng (6.4) và đánh giá định kỳ chọn giữa Retrain / Continue as-is / Decommission (6.5).',
        correctReason:
          'A xử lý trực diện cảnh báo drift + subgroup impact + feedback; B áp dụng đúng khung ra quyết định định kỳ của 6.5.',
        distractorNotes: {
          C: 'Tắt cảnh báo vi phạm trực tiếp 6.1 (Act upon alerts).',
          D: 'Bỏ qua phân nhóm bị thiệt hại vi phạm trực tiếp 6.3 (Measure impacts on individuals and communities).',
        },
        tip: 'Nhớ 3 phương án quyết định ở mục 6.5: Retrain AI, Continue to use AI as-is, hoặc Decommission AI.',
      },
    },
  ],
};

export const STARTER_DECKS: ExamDeck[] = [SAMPLE_GEN_AI_DECK, SAMPLE_ITS_AI_DECK];
