import type { ExamTrack, SyllabusDomain, SyllabusObjective, SyllabusTrack } from '../types/exam';

export const SYLLABUS_TRACKS: SyllabusTrack[] = [
  {
    track: 'GEN_AI',
    name: 'Certiport Generative AI Foundations (CCS)',
    examCode: 'CCS-GEN-AI',
    questionRange: '40–45',
    durationMinutes: 50,
    passScore: 700,
    description:
      'Chứng chỉ Critical Career Skills (CCS) về sử dụng giải pháp AI tạo sinh (USE AI solutions), kỹ thuật Prompt cơ bản & tinh chỉnh nâng cao, kiểm chứng đầu ra và đạo đức – pháp lý – quyền riêng tư. Không thi lập trình hay công thức toán học.',
    domains: [
      {
        id: 'D1',
        number: 1,
        titleEn: 'Generative AI Methods and Methodologies',
        titleVi: 'Phương pháp và phương pháp luận của AI tạo sinh',
        objectives: [
          {
            id: '1.1',
            code: '1.1',
            titleEn: 'Define Generative AI',
            titleVi: 'Định nghĩa AI tạo sinh',
            keyPoints: [
              'So sánh Generative AI với Predictive AI, Discriminative AI, Analytical AI và Statistical AI.',
              'Phân biệt Generative AI (tổng hợp nội dung mới từ xác suất) với Search Engines (truy xuất/lập chỉ mục tài liệu có sẵn).',
              'Hiểu bản chất nền tảng của Diffusion model, Transformer model, Generative Adversarial Networks (GANs) và Variational Autoencoders (VAEs).',
            ],
            trapNotes:
              'Bẫy phổ biến: Nhầm công cụ tìm kiếm (trả về nguồn có sẵn) với AI tạo sinh; nhầm Predictive AI (dự báo giá trị/nhãn) với Generative AI (tạo nội dung mới).',
          },
          {
            id: '1.2',
            code: '1.2',
            titleEn: 'Explain the basic processes Generative AI uses to produce an output',
            titleVi: 'Giải thích quy trình cơ bản AI tạo sinh dùng để tạo đầu ra',
            keyPoints: [
              'Mỗi mô hình được huấn luyện khác nhau: mô hình văn bản (OpenAI GPTx, Google Gemini, Anthropic Claude, Meta LLaMA) và mô hình ảnh (DALL-E, Adobe Firefly).',
              'LLM cần lượng dữ liệu huấn luyện khổng lồ nên có thể chứa quan điểm, góc nhìn đa chiều và thiên kiến xã hội.',
              'Mô hình tạo ảnh được huấn luyện trên các cặp văn bản–hình ảnh gắn nhãn thủ công (text-image pairs manually tagged).',
              'Huấn luyện mô hình tiêu tốn nhiều năng lượng và đòi hỏi GPU mạnh.',
              'Thuật ngữ cốt lõi: neural networks, CNN (convolutional neural network), tokenization, diffusion, noise generation, refinement algorithms, hyperparameters, dataset.',
            ],
            trapNotes:
              'Bẫy: Quên rằng mô hình ảnh cần cặp text-image gắn nhãn thủ công, hoặc nhầm tokenization/hyperparameters với bước hậu kỳ người dùng.',
          },
          {
            id: '1.3',
            code: '1.3',
            titleEn: 'Recognize the input and output types used in a Generative AI scenario',
            titleVi: 'Nhận diện các loại đầu vào và đầu ra trong kịch bản AI tạo sinh',
            keyPoints: [
              'Có thể kết hợp nhiều đầu vào (multimodal inputs: text, audio, video, images) để tạo một đầu ra.',
              'Các loại đầu ra tạo sinh: generative text, generative video, generative image, generative audio.',
              'Mỗi công cụ hỗ trợ tập hợp định dạng đầu vào/đầu ra khác nhau.',
            ],
            trapNotes:
              'Bẫy: Chọn giải pháp chỉ nhận văn bản cho bài toán yêu cầu phân tích trực tiếp file âm thanh/video mà công cụ đó không hỗ trợ.',
          },
          {
            id: '1.4',
            code: '1.4',
            titleEn: 'Recognize that Generative AI models can be customized to perform individualized tasks',
            titleVi: 'Nhận biết mô hình AI tạo sinh có thể tùy biến cho tác vụ chuyên biệt',
            keyPoints: [
              'Ứng dụng khép kín (self-contained app) được cấu hình sẵn cho một tác vụ riêng.',
              'Ví dụ điển hình nêu đích danh trong chuẩn: Custom GPT, Google Gems, Microsoft Copilots.',
            ],
            trapNotes:
              'Lưu ý: Mục tiêu nhấn mạnh các trợ lý cấu hình sẵn không cần code như Custom GPT, Google Gems, Microsoft Copilots.',
          },
          {
            id: '1.5',
            code: '1.5',
            titleEn: 'Select an appropriate tool to perform a specific task',
            titleVi: 'Lựa chọn công cụ AI tạo sinh phù hợp cho tác vụ cụ thể',
            keyPoints: [
              '9 công cụ nêu tên trong syllabus: Microsoft Copilot, Google Gemini, MetaGPT, Adobe Express, Canva, OpenAI ChatGPT, Claude, Microsoft Azure AI Studio, Stable Diffusion.',
              '9 tiêu chí lựa chọn công cụ: purpose & functionality, ease of use, cost, updates & support, data privacy, security, quality, customizability, parameters available for output control.',
            ],
            trapNotes:
              'Bẫy: Đề yêu cầu kiểm soát tham số sâu/chạy cục bộ (Stable Diffusion) hoặc triển khai doanh nghiệp bảo mật cao (Microsoft Azure AI Studio) hay điều phối đa tác tử (MetaGPT), nhưng bẫy lại chọn công cụ thiết kế phổ thông như Canva.',
          },
          {
            id: '1.6',
            code: '1.6',
            titleEn: 'Describe the limitations of Generative AI',
            titleVi: 'Mô tả các giới hạn của AI tạo sinh',
            keyPoints: [
              'Đầu ra không đáng tin cậy tuyệt đối; có thể chứa bias, misinformation và hallucinations.',
              'Cần năng lực xử lý và quyền truy cập dữ liệu (thường cần Internet).',
              'Hội thoại có thể được dùng để huấn luyện lại trừ khi bật thiết lập quyền riêng tư (privacy settings / opt-out).',
              'Chưa có tiêu chuẩn thống nhất toàn cầu về cách sử dụng.',
              'Hạn chế về tính nhất quán thị giác/logic (ví dụ kinh điển của Certiport: "two clocks, each show a different time" — hai chiếc đồng hồ trong cùng ảnh chỉ hai giờ khác nhau).',
              'Công nghệ thay đổi quá nhanh khiến quy trình/sản phẩm cũ dễ trở nên lỗi thời.',
            ],
            trapNotes:
              'Bẫy kinh điển: Nhận diện ảnh lỗi nhất quán ("two clocks showing different times", thừa ngón tay) thuộc giới hạn nhất quán của mô hình tạo sinh.',
          },
        ],
      },
      {
        id: 'D2',
        number: 2,
        titleEn: 'Basic Prompt Engineering',
        titleVi: 'Kỹ thuật tạo câu lệnh cơ bản',
        objectives: [
          {
            id: '2.1',
            code: '2.1',
            titleEn: 'Identify appropriate prompts to elicit textual information',
            titleVi: 'Xác định prompt phù hợp để trích xuất/tạo thông tin văn bản',
            keyPoints: [
              'Thu thập nội dung (Content gathering).',
              'Tóm tắt văn bản (Summarization).',
              'Sáng tạo nội dung và lên ý tưởng (Content creation and ideation).',
            ],
            trapNotes:
              'Bẫy: Nhầm lẫn giữa prompt tóm tắt giữ nguyên ý gốc (summarization) với prompt viết lại/biến đổi cấu trúc hoàn toàn.',
          },
          {
            id: '2.2',
            code: '2.2',
            titleEn: 'Identify appropriate prompts to transform content',
            titleVi: 'Xác định prompt phù hợp để chuyển đổi nội dung',
            keyPoints: [
              'Định dạng lại nội dung theo yêu cầu (Reformatting content to meet a requirement — ví dụ chuyển đoạn văn thành bảng Markdown/CSV).',
              'Biên tập và hiệu đính tài liệu (Editing and proofreading documents).',
              'Trực quan hóa nội dung (Providing a visualization of content).',
              'Chuyển đổi sang loại phương tiện khác (Transforming content into a different media type — ví dụ bài báo thành kịch bản podcast).',
              'Dịch thuật sang ngôn ngữ khác (Translating content to a different language).',
              'Cá nhân hóa và điều chỉnh nội dung để hỗ trợ học tập và tiếp thu (Personalizing and adapting content for learning/comprehension).',
            ],
            trapNotes:
              'Bẫy: Chọn prompt yêu cầu viết mới từ đầu thay vì chỉ định rõ chuyển đổi định dạng/ngôn ngữ/trình độ người đọc từ tài liệu nguồn.',
          },
          {
            id: '2.3',
            code: '2.3',
            titleEn: 'Identify appropriate prompts to elicit image creation and transformation',
            titleVi: 'Xác định prompt phù hợp để tạo và biến đổi hình ảnh',
            keyPoints: [
              'Tạo hình ảnh phục vụ mục đích cụ thể (Producing an image for a specific purpose).',
              'Khám phá ý tưởng nghệ thuật (Exploring artistic ideas).',
              'Biến đổi một hình ảnh có sẵn (Transforming an image — inpainting/outpainting/style transfer).',
              'Mô tả nội dung của hình ảnh (Describing the content of images — image-to-text / alt-text).',
            ],
            trapNotes:
              'Bẫy: Quên rằng "Describing the content of images" cũng là một nhóm tác vụ prompt ảnh quan trọng trong mục 2.3.',
          },
          {
            id: '2.4',
            code: '2.4',
            titleEn: 'Identify appropriate prompts to elicit video creation and transformation',
            titleVi: 'Xác định prompt phù hợp để tạo và biến đổi video',
            keyPoints: [
              '7 tác vụ video chính thức: (i) Thêm chuyển động cho ảnh tĩnh (Adding motion to images).',
              '(ii) Nội suy chuyển cảnh giữa các ảnh (Interpolating between images).',
              '(iii) Tô màu phim đen trắng (Colorizing a black and white movie).',
              '(iv) Tạo video từ câu lệnh (Generating video from a prompt).',
              '(v) Tạo avatar đọc kịch bản (Generating an avatar that reads a script).',
              '(vi) Thêm và xóa vật thể trong video (Adding and removing objects in a video).',
              '(vii) Tạo phụ đề tự động (Automated subtitling).',
            ],
            trapNotes:
              'Bẫy hay gặp: Nhầm giữa "Adding motion to images" (làm 1 ảnh tĩnh chuyển động) và "Interpolating between images" (tạo khung hình chuyển tiếp giữa 2+ ảnh).',
          },
        ],
      },
      {
        id: 'D3',
        number: 3,
        titleEn: 'Prompt Refinement',
        titleVi: 'Tinh chỉnh câu lệnh, kỹ thuật nâng cao & kiểm chứng kết quả',
        objectives: [
          {
            id: '3.1',
            code: '3.1',
            titleEn: 'Given an initial prompt and its output, evaluate how the prompt can be improved to elicit more targeted output',
            titleVi: 'Đánh giá cặp Prompt – Output cho sẵn và cải thiện theo 4 trục tinh chỉnh',
            keyPoints: [
              'Content: Độ chi tiết vừa đủ (right level of specificity), rõ ràng không viết tắt mơ hồ, không mặc định AI "tự hiểu" ngầm ý.',
              'Style: Chỉ định phong cách/giọng điệu (style and tone) hoặc đính kèm hướng dẫn phong cách (style guide).',
              'Persona: Giao cho AI một vai trò/nhân vật cụ thể (persona or role).',
              'Context: Cung cấp bối cảnh vì AI là máy móc, không thể tự suy diễn bối cảnh thực tế.',
            ],
            trapNotes:
              'Bẫy trọng tâm của đề thi: Đề cho sẵn Initial Prompt + Output bị lạc tông/thiếu đối tượng; cần chẩn đoán đúng trục bị thiếu (Persona vs Context vs Style vs Content) chứ không phải sửa lan man.',
          },
          {
            id: '3.2',
            code: '3.2',
            titleEn: 'Given an initial prompt and its output, identify additional inputs you can use to elicit more targeted output',
            titleVi: 'Xác định đầu vào bổ sung để đạt kết quả sát mục tiêu hơn',
            keyPoints: [
              '5 loại đầu vào bổ sung: Examples (few-shot prompting — ví dụ mẫu).',
              'Glossary for translation (bảng thuật ngữ chuyên ngành khi dịch).',
              'Templates (biểu mẫu cấu trúc đầu ra).',
              'Documents to use for research (tài liệu nguồn để tra cứu/tham chiếu).',
              'Earlier conversation in the same thread (lịch sử hội thoại trước đó trong cùng luồng).',
            ],
            trapNotes:
              'Bẫy: Đề bài dịch tài liệu kỹ thuật bị sai thuật ngữ nội bộ -> đáp án đúng là bổ sung Glossary, không phải đổi sang Chain-of-thought.',
          },
          {
            id: '3.3',
            code: '3.3',
            titleEn: 'Recognize common prompting techniques',
            titleVi: 'Nhận diện các kỹ thuật viết prompt phổ biến',
            keyPoints: [
              'Zero-shot: Hỏi trực tiếp không kèm ví dụ.',
              'Few-shot: Cung cấp một vài cặp ví dụ Input -> Output mẫu.',
              'Chain-of-thought (CoT): Yêu cầu suy luận từng bước (step-by-step reasoning).',
              'Self-consistency: Sinh nhiều chuỗi suy luận/lời giải độc lập rồi chọn kết quả đồng thuận nhất.',
              'Generate knowledge: Yêu cầu AI tự tạo kiến thức nền/sự kiện liên quan trước khi trả lời câu hỏi chính.',
              'Prompt chaining: Chia tác vụ phức tạp thành chuỗi nhiều prompt nối tiếp nhau (output bước trước làm input bước sau).',
            ],
            trapNotes:
              'Bẫy cực cao: Nhầm giữa Chain-of-thought (suy luận từng bước trong 1 prompt), Prompt chaining (nối nhiều prompt tuần tự), và Self-consistency (lấy mẫu nhiều lần để đối chiếu độ nhất quán).',
          },
          {
            id: '3.4',
            code: '3.4',
            titleEn: 'Use reverse prompting techniques to achieve an outcome',
            titleVi: 'Sử dụng kỹ thuật Reverse Prompting để đạt mục tiêu',
            keyPoints: [
              'Reverse prompting: Đưa cho AI sản phẩm/kết quả mẫu hoặc mục tiêu cuối và yêu cầu AI ngược lại viết ra câu lệnh (prompt) hoặc đặt câu hỏi phỏng vấn người dùng để tái tạo kết quả tương tự.',
              'Phù hợp khi người dùng biết kết quả mong muốn trông như thế nào nhưng chưa biết cách diễn đạt prompt tối ưu.',
            ],
            trapNotes:
              'Bẫy: Nhầm Reverse Prompting (suy ngược từ kết quả ra prompt) với Few-shot (đưa nhiều ví dụ để AI bắt chước tạo tiếp nội dung).',
          },
          {
            id: '3.5',
            code: '3.5',
            titleEn: 'Given an AI output, explain how you can verify the accuracy of the output',
            titleVi: 'Giải thích cách kiểm chứng độ chính xác của đầu ra AI',
            keyPoints: [
              'Kiểm chứng 3 nhóm dữ kiện: Historical facts (sự kiện lịch sử), Current facts (thông tin thời sự hiện hành), và Numerical data (số liệu thống kê, phép tính).',
              'Đối chiếu với nguồn uy tín, tài liệu gốc, cơ sở dữ liệu cập nhật và tự tính lại số liệu thay vì chỉ hỏi lại chính AI đó.',
            ],
            trapNotes:
              'Bẫy: Chọn phương án "Hỏi lại AI xem nó có chắc chắn không" — đây luôn là đáp án SAI theo chuẩn kiểm chứng Certiport.',
          },
        ],
      },
      {
        id: 'D4',
        number: 4,
        titleEn: 'Ethics, Law, and Societal Impact',
        titleVi: 'Đạo đức, Pháp lý và Tác động xã hội',
        objectives: [
          {
            id: '4.1',
            code: '4.1',
            titleEn: 'Identify the potential for bias in Generative AI output',
            titleVi: 'Nhận diện nguy cơ thiên kiến (bias) trong đầu ra AI tạo sinh',
            keyPoints: [
              'AI phản ánh thiên kiến có sẵn trong dữ liệu huấn luyện; các mô hình khác nhau có thể mang thiên kiến khác nhau.',
              'Nhà phát triển có thể vô tình hoặc chủ động đưa thiên kiến vào qua hàng rào kiểm soát (guardrails) — một số công cụ như Azure OpenAI cho phép bật/tắt mức guardrail bổ sung.',
              'Thiên kiến cũng có thể bị kích hoạt từ chính cách viết prompt của người dùng.',
              '9 nhóm thiên kiến phổ biến: gender, race, disability, age, religion, cultural, language, nationality, economic status.',
              'AI tạo sinh có thể khuếch đại/lan truyền thiên kiến (propagate bias).',
            ],
            trapNotes:
              'Bẫy: Cho rằng "thêm guardrails luôn loại bỏ hoàn toàn thiên kiến" hoặc "thiên kiến chỉ đến từ dữ liệu chứ không đến từ prompt".',
          },
          {
            id: '4.2',
            code: '4.2',
            titleEn: 'Identify the potential legal implications of using Generative AI',
            titleVi: 'Nhận diện các hệ lụy pháp lý khi sử dụng AI tạo sinh',
            keyPoints: [
              'Tôn trọng quyền sở hữu trí tuệ (IP rights): luật bản quyền AI vẫn đang biến động, nguyên tắc an toàn nhất là không dùng tác phẩm của người khác khi chưa được phép.',
              'Một số mô hình đã sử dụng dữ liệu có bản quyền để huấn luyện.',
              'Nhận diện rủi ro pháp lý khi sử dụng nội dung AI sai mục đích hoặc vi phạm bản quyền/thương hiệu.',
              'Minh bạch (Transparency): ghi chép quy trình sử dụng AI trong môi trường chuyên nghiệp.',
            ],
            trapNotes:
              'Bẫy: Nghĩ rằng mọi nội dung do AI tạo ra đều tự động an toàn để thương mại hóa bất chấp việc prompt yêu cầu bắt chước tác phẩm/nhân vật có bản quyền.',
          },
          {
            id: '4.3',
            code: '4.3',
            titleEn: 'Explain the importance of data privacy',
            titleVi: 'Giải thích tầm quan trọng của quyền riêng tư dữ liệu',
            keyPoints: [
              'Thông tin cá nhân hoặc dữ liệu mật của doanh nghiệp nhập vào prompt có thể bị dùng để huấn luyện mô hình trừ khi chọn opt-out.',
              'Lộ thông tin định danh cá nhân (PII) có thể dẫn đến đánh cắp danh tính (identity theft) và kéo theo kiện tụng dân sự hoặc truy cứu hình sự.',
              'Doanh nghiệp ban hành chính sách nội bộ cấm nhân viên đưa dữ liệu mật lên các mô hình AI công cộng/chưa phê duyệt.',
            ],
            trapNotes:
              'Bẫy: Tin rằng xóa đoạn chat ở lịch sử giao diện sẽ xóa dữ liệu khỏi tập huấn luyện, hoặc quên yếu tố trách nhiệm dân sự/hình sự khi làm lộ PII.',
          },
          {
            id: '4.4',
            code: '4.4',
            titleEn: 'Determine the risks associated with using Generative AI',
            titleVi: 'Xác định các rủi ro gắn với việc sử dụng AI tạo sinh',
            keyPoints: [
              'Bắt buộc có sự giám sát của con người (human oversight) để tránh phát tán thông tin sai/độc hại gây thiệt hại tài chính hoặc pháp lý.',
              'Người dùng chịu trách nhiệm cho nội dung mình tạo ra.',
              'Tránh tạo nội dung gây hại (bullying, hate crimes, fraud, stalking, cheating) và cảnh giác nguy cơ deepfake, lừa đảo giả mạo tinh vi, đánh cắp danh tính.',
            ],
            trapNotes:
              'Bẫy: Đổ lỗi hoàn toàn cho nhà cung cấp AI khi phát tán thông tin sai từ AI mà không qua kiểm duyệt của con người.',
          },
          {
            id: '4.5',
            code: '4.5',
            titleEn: 'Identify the impacts of Generative AI on society',
            titleVi: 'Nhận diện tác động của AI tạo sinh lên xã hội',
            keyPoints: [
              'Tác động tiêu cực: giảm tương tác giữa người với người (AI không thay thế được tiếp xúc con người), suy giảm động lực do lệ thuộc AI, thao túng dư luận, nỗi lo mất việc/mất bản sắc, bất bình đẳng tiếp cận (socioeconomic divide).',
              'Tác động tích cực: tăng hiệu suất làm việc, giao tiếp đa ngôn ngữ, học tập hiệu quả, khơi gợi sáng tạo/brainstorming, hỗ trợ việc đời sống (thực đơn, danh sách mua sắm, tóm tắt tin nhắn dài), phát hiện cơ hội từ mẫu dữ liệu, tạo ra các công việc mới khác biệt.',
            ],
            trapNotes:
              'Bẫy: Chọn phương án cực đoan nói AI sẽ thay thế hoàn toàn mọi tương tác con người hoặc triệt tiêu hoàn toàn việc làm.',
          },
        ],
      },
    ],
  },
  {
    track: 'ITS_AI',
    name: 'IT Specialist – Artificial Intelligence (ITS-307)',
    examCode: 'ITS-307 (AI2)',
    questionRange: '45–50',
    durationMinutes: 50,
    passScore: 700,
    description:
      'Chứng chỉ IT Specialist (ITS-307 / AI2) về phát triển giải pháp AI theo vòng đời AI Development Lifecycle: xác định bài toán, thu thập dữ liệu, kỹ thuật đặc trưng, lựa chọn & đánh giá mô hình (Confusion Matrix, Precision/Recall/Sensitivity/Specificity/F1), triển khai CI/CD, bảo mật và giám sát vận hành.',
    domains: [
      {
        id: 'D1',
        number: 1,
        titleEn: 'AI Problem Definition',
        titleVi: 'Xác định bài toán AI',
        objectives: [
          {
            id: '1.1',
            code: '1.1',
            titleEn: 'Identify the problem you are trying to solve using AI (e.g., user segmentation, improving customer service)',
            titleVi: 'Xác định bài toán cần giải quyết bằng AI',
            keyPoints: [
              'Xác định chân dung người dùng (user persona) và nhu cầu cốt lõi cần giải quyết.',
              'Xem xét yêu cầu & ràng buộc đầu vào/đầu ra; đánh giá liệu có thực sự cần dùng AI hay giải pháp lập trình quy tắc đơn giản là đủ.',
              'Xác định nhu cầu tương tác giữa AI và con người (human-in-the-loop), cân nhắc ưu/nhược điểm, định nghĩa tiêu chí thành công đo lường được (measurable success) và đối chiếu rủi ro đặc thù của lĩnh vực.',
            ],
            trapNotes:
              'Bẫy: Luôn mặc định "mọi bài toán đều nên dùng AI phức tạp" ngay cả khi bài toán có quy tắc tất định rẻ hơn và dễ giải thích hơn.',
          },
          {
            id: '1.2',
            code: '1.2',
            titleEn: 'Identify the areas of expertise and resource requirements needed to solve the problem',
            titleVi: 'Xác định chuyên môn và nguồn lực cần thiết',
            keyPoints: [
              '4 nhóm chuyên môn: Business expertise, Domain (subject-matter) expertise, AI expertise, Implementation expertise.',
              'Đánh giá tính khả thi với tài nguyên tính toán hiện có (computing resources), ngân sách (budget) và nguồn lực sẵn sàng.',
            ],
            trapNotes:
              'Bẫy: Thiếu chuyên gia nghiệp vụ/lĩnh vực (SME - Subject-Matter Expert) khi xây dựng hệ thống y tế/tài chính mà chỉ có kỹ sư AI.',
          },
          {
            id: '1.3',
            code: '1.3',
            titleEn: 'Classify the problem (e.g., regression, unsupervised learning)',
            titleVi: 'Phân loại bài toán AI',
            keyPoints: [
              'Khảo sát dữ liệu sẵn có và xác định loại bài toán: Classification, Regression, Unsupervised learning (như clustering), Reinforcement learning.',
              'Quyết định dùng mô hình huấn luyện sẵn (pre-trained), tinh chỉnh (fine-tune) hay huấn luyện từ đầu (train from scratch).',
              'Thực hiện phân tích tính khả thi (feasibility analysis) xem bài toán có mô hình hóa được thực tế không.',
            ],
            trapNotes:
              'Bẫy: Nhầm Classification (dự đoán nhãn rời rạc: có/không, loại bệnh) với Regression (dự đoán giá trị liên tục: giá nhà, nhiệt độ) hoặc Unsupervised (phân cụm khách hàng chưa có nhãn).',
          },
          {
            id: '1.4',
            code: '1.4',
            titleEn: 'Plan for AI to be used responsibly',
            titleVi: 'Lập kế hoạch sử dụng AI có trách nhiệm',
            keyPoints: [
              'Nhận diện nguy cơ AI dự đoán sai gây hại cho các nhóm người dùng đặc thù.',
              'Đặt quy chuẩn thu thập/sử dụng dữ liệu và quy chuẩn chọn thuật toán theo yêu cầu người dùng.',
              'Xem xét cách người dùng diễn giải kết quả và ngăn ngừa việc dùng kết quả AI sai ngữ cảnh (out-of-context use).',
            ],
            trapNotes:
              'Bẫy: Chỉ tập trung vào độ chính xác tổng thể mà bỏ qua tác động bất công lên nhóm thiểu số hoặc việc dùng điểm số AI sai mục đích ban đầu.',
          },
          {
            id: '1.5',
            code: '1.5',
            titleEn: 'Choose transparency and validation activities',
            titleVi: 'Lựa chọn hoạt động minh bạch và xác thực',
            keyPoints: [
              'Truyền đạt rõ mục đích thu thập dữ liệu và quyết định ai được phép xem kết quả.',
              'Rà soát yêu cầu pháp lý đặc thù theo ngành (ví dụ y tế, tài chính, tín dụng).',
              'Mô tả phương pháp giải thích (explainability methods) để truyền đạt quyết định của AI cho các bên liên quan (stakeholders).',
            ],
            trapNotes:
              'Bẫy: Chọn mô hình hộp đen (black-box) khi bài toán thuộc ngành bắt buộc giải thích lý do từ chối/phê duyệt cho khách hàng hoặc cơ quan quản lý.',
          },
        ],
      },
      {
        id: 'D2',
        number: 2,
        titleEn: 'Data Collection and Transformation',
        titleVi: 'Thu thập và Biến đổi Dữ liệu',
        objectives: [
          {
            id: '2.1',
            code: '2.1',
            titleEn: 'Identify data sources and requirements',
            titleVi: 'Xác định nguồn dữ liệu và yêu cầu dữ liệu',
            keyPoints: [
              'Xác định loại/đặc tính dữ liệu cần thiết; quyết định dùng bộ dữ liệu có sẵn hay tự thu thập/tạo mới.',
              'Chọn phương pháp thu thập; nếu tự tạo dữ liệu, quyết định thu thập tự động hay cần người dùng nhập/gắn nhãn.',
            ],
            trapNotes:
              'Bẫy: Dùng bộ dữ liệu có sẵn nhưng khác phân bố/đặc tính so với ngữ cảnh thực tế của người dùng mục tiêu.',
          },
          {
            id: '2.2',
            code: '2.2',
            titleEn: 'Assess data quality',
            titleVi: 'Đánh giá chất lượng dữ liệu',
            keyPoints: [
              'Phát hiện phần tử dữ liệu thiếu (missing) hoặc lỗi/hỏng (corrupt).',
              'Kiểm tra kỹ thuật thu thập có tiềm ẩn thiên kiến (bias) không; đảm bảo số lượng và độ đa dạng đủ để huấn luyện mô hình không thiên lệch.',
              'Đánh giá chất lượng gắn nhãn (annotation quality).',
            ],
            trapNotes:
              'Bẫy: Nghĩ rằng tăng số lượng mẫu từ cùng một nhóm thiên lệch sẽ giải quyết được vấn đề đa dạng dữ liệu.',
          },
          {
            id: '2.3',
            code: '2.3',
            titleEn: 'Convert data into suitable formats (e.g., numerical, image, time series)',
            titleVi: 'Chuyển đổi dữ liệu sang định dạng phù hợp',
            keyPoints: [
              'Chuyển dữ liệu sang dạng nhị phân/số (ví dụ ảnh thành ma trận pixel).',
              'Biến đổi dữ liệu máy tính thành đặc trưng phù hợp cho AI (ví dụ câu văn thành tokens, dữ liệu chuỗi thời gian time series).',
              'Thực hiện gắn nhãn (annotate) dữ liệu khi cần thiết.',
            ],
            trapNotes:
              'Bẫy: Nhầm lẫn giữa chuyển đổi định dạng dữ liệu thô (pixel, token, time series) ở Domain 2 với kỹ thuật chọn/biến đổi đặc trưng (feature scaling/encoding) ở Domain 3.',
          },
        ],
      },
      {
        id: 'D3',
        number: 3,
        titleEn: 'Feature Engineering',
        titleVi: 'Kỹ thuật đặc trưng',
        objectives: [
          {
            id: '3.1',
            code: '3.1',
            titleEn: 'Select features for the AI model',
            titleVi: 'Lựa chọn đặc trưng cho mô hình AI',
            keyPoints: [
              'Xác định các đặc trưng (features) cần đưa vào mô hình và xây dựng vector đặc trưng ban đầu cho tập train/test.',
              'Tham vấn chuyên gia lĩnh vực (subject-matter experts - SMEs) để xác nhận việc lựa chọn đặc trưng có ý nghĩa nghiệp vụ.',
            ],
            trapNotes:
              'Bẫy: Đưa các cột định danh vô nghĩa (như ID khách hàng) hoặc thông tin rò rỉ từ tương lai (data leakage) vào feature vector.',
          },
          {
            id: '3.2',
            code: '3.2',
            titleEn: 'Engage in feature engineering',
            titleVi: 'Thực hiện kỹ thuật biến đổi đặc trưng',
            keyPoints: [
              'Rà soát đặc trưng để xác định phép biến đổi chuẩn cần áp dụng (normalization, standardization, encoding, binning).',
              'Tạo tập dữ liệu đã xử lý (processed datasets) và kiểm tra phép biến đổi đã áp dụng đúng chưa.',
            ],
            trapNotes:
              'Bẫy: Quên kiểm tra biến đổi có bị áp dụng sai lên cả nhãn hoặc tính thống kê chuẩn hóa trên toàn bộ dữ liệu trước khi tách test.',
          },
          {
            id: '3.3',
            code: '3.3',
            titleEn: 'Identify training and test datasets',
            titleVi: 'Xác định tập huấn luyện và tập kiểm thử',
            keyPoints: [
              'Tách dữ liệu sẵn có thành tập huấn luyện (training) và tập kiểm thử (test).',
              'Đảm bảo tập kiểm thử mang tính đại diện (representative) cho dữ liệu thực tế.',
            ],
            trapNotes:
              'Bẫy: Đánh giá mô hình ngay trên tập dữ liệu đã dùng để huấn luyện, hoặc tập test không đại diện cho phân bố thực tế.',
          },
          {
            id: '3.4',
            code: '3.4',
            titleEn: 'Document data decisions',
            titleVi: 'Ghi chép tài liệu các quyết định về dữ liệu',
            keyPoints: [
              'Liệt kê đầy đủ giả định (assumptions), tiền đề/vị từ (predicates) và ràng buộc (constraints) làm cơ sở cho lựa chọn thiết kế.',
              'Cung cấp tài liệu này cho cơ quan quản lý (regulators) và người dùng cuối yêu cầu độ minh bạch sâu; nhận diện tình huống cần loại tài liệu cụ thể.',
            ],
            trapNotes:
              'Bẫy từ khóa Certiport: Bộ ba thuật ngữ "assumptions, predicates, and constraints" gắn chặt với mục tiêu 3.4 dành cho regulators và người dùng cuối.',
          },
        ],
      },
      {
        id: 'D4',
        number: 4,
        titleEn: 'AI Algorithms and Models',
        titleVi: 'Thuật toán và Mô hình AI',
        objectives: [
          {
            id: '4.1',
            code: '4.1',
            titleEn: 'Consider applicability of specific algorithms',
            titleVi: 'Xem xét tính phù hợp của từng họ thuật toán',
            keyPoints: [
              '5 họ thuật toán: Supervised learning, Unsupervised learning, Reinforcement learning, Natural Language Processing (NLP), Regression.',
              'Chọn thuật toán cụ thể: Neural Network, Decision Tree, K-means, v.v. tùy bài toán.',
            ],
            trapNotes:
              'Bẫy: Dùng K-means (unsupervised) cho bài toán phân loại có sẵn nhãn cần độ giải thích cao như Decision Tree; hoặc dùng Regression cho phân cụm không nhãn.',
          },
          {
            id: '4.2',
            code: '4.2',
            titleEn: 'Train a model using the selected algorithms',
            titleVi: 'Huấn luyện mô hình với thuật toán đã chọn',
            keyPoints: [
              'Huấn luyện với bộ tham số khởi tạo (starting parameters), sau đó tinh chỉnh bằng cách thay đổi tham số (hyperparameter tuning).',
              'Xác định chỉ số hiệu năng (performance metrics) và quyết định có cần thêm vòng lặp huấn luyện (additional iterations) hay không.',
            ],
            trapNotes:
              'Bẫy: Nhầm lẫn giữa việc tinh chỉnh tham số mô hình (tuning parameters) với việc thay đổi hoàn toàn mục tiêu kinh doanh.',
          },
          {
            id: '4.3',
            code: '4.3',
            titleEn: 'Evaluate model accuracy, precision, and sensitivity',
            titleVi: 'Đánh giá độ chính xác, Precision, Sensitivity và Confusion Matrix',
            keyPoints: [
              'Kiểm tra Overfitting (khớp quá mức tập train, kém trên test) và Underfitting (chưa học đủ quy luật, kém cả train lẫn test).',
              'Tính và diễn giải KPI: Accuracy, Precision = TP/(TP+FP), Recall/Sensitivity = TP/(TP+FN), Specificity = TN/(TN+FP), F1 score, Confusion Matrix (TP, FP, TN, FN).',
              'Đưa dữ liệu kiểm thử mới vào kiểm chứng chéo (cross-validation) để đo độ bền vững trước dữ liệu chưa từng gặp và chọn kỹ thuật cải thiện phù hợp.',
            ],
            trapNotes:
              'Bẫy kinh điển trên Certiport: Dữ liệu mất cân bằng (ví dụ 99% không bệnh, 1% có bệnh) -> Accuracy cao ngất vẫn vô dụng; phải đọc đúng Precision vs Sensitivity (Recall) vs Specificity trên Confusion Matrix!',
          },
          {
            id: '4.4',
            code: '4.4',
            titleEn: 'Identify potential sources of bias',
            titleVi: 'Nhận diện các nguồn gây thiên kiến trong mô hình',
            keyPoints: [
              'Xác minh đầu vào thực tế có tương đồng dữ liệu huấn luyện không.',
              'Đảm bảo dữ liệu huấn luyện không chứa tương quan giả/không liên quan (irrelevant correlations).',
              'Kiểm tra mất cân bằng dữ liệu (imbalances) và phòng tránh vòng lặp tự hoàn thành dựa trên thiên kiến lịch sử (self-fulfilling prophecies).',
            ],
            trapNotes:
              'Bẫy: Thuật ngữ "self-fulfilling prophecies based upon historical biases" (ví dụ: chỉ tuần tra khu vực từng bắt nhiều -> phát hiện thêm vụ việc ở đó -> tiếp tục dồn lực vào đó).',
          },
          {
            id: '4.5',
            code: '4.5',
            titleEn: 'Select specific model after experimentation',
            titleVi: 'Chọn mô hình tối ưu sau thử nghiệm',
            keyPoints: [
              'Cân bằng chi phí (cost), tốc độ (speed/latency) và các yếu tố vận hành khác khi so sánh các mô hình.',
              'Kiểm tra mô hình được chọn có đáp ứng yêu cầu giải thích được (explainability) hay không.',
            ],
            trapNotes:
              'Bẫy: Chọn mô hình nặng nhất có Accuracy nhỉnh hơn 0.5% nhưng vi phạm giới hạn chi phí/độ trễ hoặc không giải thích được cho kiểm toán.',
          },
          {
            id: '4.6',
            code: '4.6',
            titleEn: 'Tell data stories and obtain stakeholder approval',
            titleVi: 'Trực quan hóa câu chuyện dữ liệu và xin phê duyệt của các bên liên quan',
            keyPoints: [
              'Chọn loại biểu đồ phù hợp nhất với câu chuyện dữ liệu (data story); tạo trực quan hóa kết quả khi khả thi.',
              'Tìm xu hướng (trends), đảm bảo biểu đồ hỗ trợ ra quyết định thực chất.',
              'Tổng hợp kết quả, đối chiếu rủi ro (benchmark risks) và tổ chức phiên đánh giá giải pháp để nhận phê duyệt.',
            ],
            trapNotes:
              'Bẫy: Chọn biểu đồ tròn (pie chart) cho chuỗi thời gian liên tục, hoặc trình bày số liệu thô không gắn với rủi ro và quyết định kinh doanh.',
          },
        ],
      },
      {
        id: 'D5',
        number: 5,
        titleEn: 'Application Integrity and Deployment',
        titleVi: 'Tính Toàn vẹn và Triển khai Ứng dụng',
        objectives: [
          {
            id: '5.1',
            code: '5.1',
            titleEn: 'Design a production pipeline, including application integration',
            titleVi: 'Thiết kế pipeline vận hành và tích hợp ứng dụng',
            keyPoints: [
              'Lập kế hoạch Tích hợp liên tục & Triển khai liên tục (CI/CD).',
              'Thiết kế pipeline kết nối với kho dữ liệu (data stores) hiện có và tích hợp vào ứng dụng.',
              'Kiểm thử độ chính xác, độ bền vững (robustness), độ trễ (latency) qua ứng dụng và đảm bảo kích thước mô hình vừa với ngữ cảnh (ví dụ thiết bị di động).',
            ],
            trapNotes:
              'Bẫy: Chỉ kiểm thử mô hình rời rạc trong notebook mà quên kiểm thử độ trễ/bộ nhớ/kết nối qua ứng dụng thực tế (đặc biệt trên mobile).',
          },
          {
            id: '5.2',
            code: '5.2',
            titleEn: 'Identify potential challenges of models in production and plan for AI solution support',
            titleVi: 'Nhận diện thách thức khi vận hành và lập kế hoạch hỗ trợ',
            keyPoints: [
              'Hiểu loại thách thức, dấu hiệu nhận biết (indicators) và cách giảm thiểu.',
              'Tài liệu hóa các chức năng để bảo trì (cập nhật, sửa lỗi, xử lý edge cases) và đào tạo đội ngũ hỗ trợ (support team).',
              'Triển khai cơ chế phản hồi (feedback mechanism), bộ phát hiện trôi dữ liệu/mô hình (drift detector) và cơ chế thu thập dữ liệu mới.',
            ],
            trapNotes:
              'Bẫy: Nhầm lẫn giữa nhiệm vụ "thiết kế & gắn drift detector / cơ chế feedback trước khi vận hành" (Domain 5.2) với "theo dõi, đọc cảnh báo và quyết định tái huấn luyện trong quá trình vận hành" (Domain 6).',
          },
          {
            id: '5.3',
            code: '5.3',
            titleEn: 'Build a security plan',
            titleVi: 'Xây dựng kế hoạch bảo mật',
            keyPoints: [
              'Thiết lập phân quyền truy cập nội bộ (internal access levels/permissions) và bảo mật hạ tầng (infrastructure security).',
              'Đánh giá rủi ro mô hình và bề mặt tấn công (attack surfaces), điển hình là tấn công đối nghịch (adversarial attacks) vào mô hình học thời gian thực (real-time learning models).',
            ],
            trapNotes:
              'Bẫy: Nghĩ bảo mật AI chỉ cần tường lửa mạng thông thường mà bỏ qua adversarial attacks hoặc đầu độc dữ liệu trên mô hình real-time learning.',
          },
          {
            id: '5.4',
            code: '5.4',
            titleEn: 'Train customers on how to use product and what to expect from it',
            titleVi: 'Hướng dẫn khách hàng cách sử dụng và kỳ vọng thực tế',
            keyPoints: [
              'Thông báo rõ giới hạn của mô hình (model limitations) và mục đích sử dụng dự kiến (intended usage).',
              'Chia sẻ tài liệu hướng dẫn và quản lý kỳ vọng khách hàng (manage customer expectations).',
            ],
            trapNotes:
              'Bẫy: Quảng bá AI đạt 100% chính xác không cần kiểm tra lại dẫn đến kỳ vọng sai lệch và rủi ro pháp lý khi dùng sai mục đích.',
          },
        ],
      },
      {
        id: 'D6',
        number: 6,
        titleEn: 'Maintaining and Monitoring AI in Production',
        titleVi: 'Bảo trì và Giám sát AI trong Môi trường Vận hành',
        objectives: [
          {
            id: '6.1',
            code: '6.1',
            titleEn: 'Engage in oversight',
            titleVi: 'Thực hiện giám sát vận hành liên tục',
            keyPoints: [
              'Ghi nhật ký (log) và giám sát hiệu năng ứng dụng/mô hình phục vụ bảo mật, gỡ lỗi, giải trình (accountability) và kiểm toán (audit).',
              'Phản ứng kịp thời theo cảnh báo (act upon alerts).',
              'Quan sát hệ thống theo thời gian trong nhiều bối cảnh để phát hiện drift, chế độ suy giảm (degraded modes), không hỗ trợ thông tin mới và đối chiếu ngưỡng quy định pháp lý.',
            ],
            trapNotes:
              'Bẫy: Tắt cảnh báo hoặc chỉ kiểm tra log một lần sau ngày ra mắt thay vì giám sát liên tục qua nhiều bối cảnh.',
          },
          {
            id: '6.2',
            code: '6.2',
            titleEn: 'Assess business impact (key performance indicators)',
            titleVi: 'Đánh giá tác động kinh doanh qua các chỉ số KPI',
            keyPoints: [
              'Theo dõi chỉ số tác động để xác định giải pháp có thực sự giải quyết bài toán kinh doanh hay không.',
              'So sánh chỉ số trước và sau khi thay đổi mô hình; xử lý khi KPI biến động bất thường.',
            ],
            trapNotes:
              'Bẫy: Mô hình có F1 score tăng nhưng KPI kinh doanh (tỷ lệ giữ chân khách hàng, doanh thu, thời gian xử lý) không cải thiện hoặc giảm.',
          },
          {
            id: '6.3',
            code: '6.3',
            titleEn: 'Measure impacts on individuals and communities',
            titleVi: 'Đo lường tác động lên cá nhân và cộng đồng',
            keyPoints: [
              'Nhận diện tác động lên từng phân nhóm dân cư/người dùng cụ thể (specific subgroups).',
              'Xác định và giảm thiểu vấn đề bất bình đẳng phát sinh; tìm cơ hội tối ưu hóa công bằng.',
            ],
            trapNotes:
              'Bẫy: Đánh giá chỉ số trung bình toàn cục mà bỏ sót sự suy giảm chất lượng trên một phân nhóm yếu thế cụ thể.',
          },
          {
            id: '6.4',
            code: '6.4',
            titleEn: 'Handle feedback from users',
            titleVi: 'Xử lý phản hồi từ người dùng',
            keyPoints: [
              'Đo lường mức độ hài lòng của người dùng (user satisfaction).',
              'Kiểm tra xem người dùng có bị nhầm lẫn về chức năng thực sự của AI hay không.',
              'Đưa phản hồi thực tế vào các phiên bản nâng cấp tiếp theo.',
            ],
            trapNotes:
              'Bẫy: Chỉ thu thập phản hồi mà không kiểm tra mức độ hiểu đúng của người dùng hoặc không đưa vào vòng cải tiến phiên bản mới.',
          },
          {
            id: '6.5',
            code: '6.5',
            titleEn: 'Evaluate operation on a regular basis',
            titleVi: 'Đánh giá vận hành định kỳ (Tái huấn luyện vs Duy trì vs Ngừng khai thác)',
            keyPoints: [
              'Tổng hợp quan sát tác động kinh doanh, cộng đồng và xu hướng công nghệ để đánh giá giá trị của AI.',
              'Ra quyết định chiến lược 3 hướng: Tái huấn luyện (retrain AI), Tiếp tục sử dụng nguyên trạng (continue as-is), hoặc Ngừng vận hành/loại bỏ (decommission AI).',
            ],
            trapNotes:
              'Bẫy: Cố chấp tái huấn luyện (retrain) khi công nghệ đã lỗi thời hoặc bài toán không còn tạo giá trị kinh doanh thay vì quyết định ngừng khai thác (decommission).',
          },
        ],
      },
    ],
  },
];

function normalizeDomainId(domainId: string): string {
  return domainId.trim().toUpperCase().replace(/^DOMAIN\s*/i, '').replace(/^D/i, '');
}

export function getSyllabusTrack(track: ExamTrack): SyllabusTrack | undefined {
  if (track === 'CUSTOM') return undefined;
  return SYLLABUS_TRACKS.find((item) => item.track === track);
}

export function getDomainInfo(track: ExamTrack, domainId: string): SyllabusDomain | undefined {
  const syllabus = getSyllabusTrack(track);
  if (!syllabus) return undefined;
  const normalizedTarget = normalizeDomainId(domainId);
  return syllabus.domains.find(
    (domain) => domain.id.toUpperCase() === domainId.trim().toUpperCase() || String(domain.number) === normalizedTarget,
  );
}

export function getObjectiveInfo(
  track: ExamTrack,
  objectiveId: string,
): (SyllabusObjective & { domainId: string; domainTitleEn: string; domainTitleVi: string }) | undefined {
  const syllabus = getSyllabusTrack(track);
  if (!syllabus) return undefined;
  const target = objectiveId.trim();
  for (const domain of syllabus.domains) {
    const found = domain.objectives.find((obj) => obj.id === target || obj.code === target);
    if (found) {
      return {
        ...found,
        domainId: domain.id,
        domainTitleEn: domain.titleEn,
        domainTitleVi: domain.titleVi,
      };
    }
  }
  return undefined;
}

export function getDomainTitle(track: ExamTrack, domainId: string): string {
  const domain = getDomainInfo(track, domainId);
  if (!domain) {
    return domainId ? `Domain ${domainId}` : 'Tất cả Domain';
  }
  return `Domain ${domain.number}: ${domain.titleVi} (${domain.titleEn})`;
}
