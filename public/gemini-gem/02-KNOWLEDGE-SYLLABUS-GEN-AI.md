# Certiport Generative AI Foundations (CCS) (CCS-GEN-AI)

- **Track Code (JSON `track`):** `GEN_AI`
- **Số câu thi thật:** 40–45 câu | **Thời lượng:** 50 phút | **Điểm đạt:** 700/1000
- **Mô tả:** Chứng chỉ Critical Career Skills (CCS) về sử dụng giải pháp AI tạo sinh (USE AI solutions), kỹ thuật Prompt cơ bản & tinh chỉnh nâng cao, kiểm chứng đầu ra và đạo đức – pháp lý – quyền riêng tư. Không thi lập trình hay công thức toán học.
- **Lưu ý phạm vi:** CHỈ hỏi về sử dụng giải pháp AI tạo sinh, kỹ thuật Prompt, kiểm chứng đầu ra và đạo đức/pháp lý. TUYỆT ĐỐI KHÔNG ra câu hỏi lập trình Python hay công thức toán học.

---

## Domain 1 (`D1`): Phương pháp và phương pháp luận của AI tạo sinh — *Generative AI Methods and Methodologies*

### Objective `1.1` — Định nghĩa AI tạo sinh (*Define Generative AI*)
- **Kiến thức trọng tâm:**
  - So sánh Generative AI với Predictive AI, Discriminative AI, Analytical AI và Statistical AI.
  - Phân biệt Generative AI (tổng hợp nội dung mới từ xác suất) với Search Engines (truy xuất/lập chỉ mục tài liệu có sẵn).
  - Hiểu bản chất nền tảng của Diffusion model, Transformer model, Generative Adversarial Networks (GANs) và Variational Autoencoders (VAEs).
- **Bẫy đề thi Certiport:** Bẫy phổ biến: Nhầm công cụ tìm kiếm (trả về nguồn có sẵn) với AI tạo sinh; nhầm Predictive AI (dự báo giá trị/nhãn) với Generative AI (tạo nội dung mới).

### Objective `1.2` — Giải thích quy trình cơ bản AI tạo sinh dùng để tạo đầu ra (*Explain the basic processes Generative AI uses to produce an output*)
- **Kiến thức trọng tâm:**
  - Mỗi mô hình được huấn luyện khác nhau: mô hình văn bản (OpenAI GPTx, Google Gemini, Anthropic Claude, Meta LLaMA) và mô hình ảnh (DALL-E, Adobe Firefly).
  - LLM cần lượng dữ liệu huấn luyện khổng lồ nên có thể chứa quan điểm, góc nhìn đa chiều và thiên kiến xã hội.
  - Mô hình tạo ảnh được huấn luyện trên các cặp văn bản–hình ảnh gắn nhãn thủ công (text-image pairs manually tagged).
  - Huấn luyện mô hình tiêu tốn nhiều năng lượng và đòi hỏi GPU mạnh.
  - Thuật ngữ cốt lõi: neural networks, CNN (convolutional neural network), tokenization, diffusion, noise generation, refinement algorithms, hyperparameters, dataset.
- **Bẫy đề thi Certiport:** Bẫy: Quên rằng mô hình ảnh cần cặp text-image gắn nhãn thủ công, hoặc nhầm tokenization/hyperparameters với bước hậu kỳ người dùng.

### Objective `1.3` — Nhận diện các loại đầu vào và đầu ra trong kịch bản AI tạo sinh (*Recognize the input and output types used in a Generative AI scenario*)
- **Kiến thức trọng tâm:**
  - Có thể kết hợp nhiều đầu vào (multimodal inputs: text, audio, video, images) để tạo một đầu ra.
  - Các loại đầu ra tạo sinh: generative text, generative video, generative image, generative audio.
  - Mỗi công cụ hỗ trợ tập hợp định dạng đầu vào/đầu ra khác nhau.
- **Bẫy đề thi Certiport:** Bẫy: Chọn giải pháp chỉ nhận văn bản cho bài toán yêu cầu phân tích trực tiếp file âm thanh/video mà công cụ đó không hỗ trợ.

### Objective `1.4` — Nhận biết mô hình AI tạo sinh có thể tùy biến cho tác vụ chuyên biệt (*Recognize that Generative AI models can be customized to perform individualized tasks*)
- **Kiến thức trọng tâm:**
  - Ứng dụng khép kín (self-contained app) được cấu hình sẵn cho một tác vụ riêng.
  - Ví dụ điển hình nêu đích danh trong chuẩn: Custom GPT, Google Gems, Microsoft Copilots.
- **Bẫy đề thi Certiport:** Lưu ý: Mục tiêu nhấn mạnh các trợ lý cấu hình sẵn không cần code như Custom GPT, Google Gems, Microsoft Copilots.

### Objective `1.5` — Lựa chọn công cụ AI tạo sinh phù hợp cho tác vụ cụ thể (*Select an appropriate tool to perform a specific task*)
- **Kiến thức trọng tâm:**
  - 9 công cụ nêu tên trong syllabus: Microsoft Copilot, Google Gemini, MetaGPT, Adobe Express, Canva, OpenAI ChatGPT, Claude, Microsoft Azure AI Studio, Stable Diffusion.
  - 9 tiêu chí lựa chọn công cụ: purpose & functionality, ease of use, cost, updates & support, data privacy, security, quality, customizability, parameters available for output control.
- **Bẫy đề thi Certiport:** Bẫy: Đề yêu cầu kiểm soát tham số sâu/chạy cục bộ (Stable Diffusion) hoặc triển khai doanh nghiệp bảo mật cao (Microsoft Azure AI Studio) hay điều phối đa tác tử (MetaGPT), nhưng bẫy lại chọn công cụ thiết kế phổ thông như Canva.

### Objective `1.6` — Mô tả các giới hạn của AI tạo sinh (*Describe the limitations of Generative AI*)
- **Kiến thức trọng tâm:**
  - Đầu ra không đáng tin cậy tuyệt đối; có thể chứa bias, misinformation và hallucinations.
  - Cần năng lực xử lý và quyền truy cập dữ liệu (thường cần Internet).
  - Hội thoại có thể được dùng để huấn luyện lại trừ khi bật thiết lập quyền riêng tư (privacy settings / opt-out).
  - Chưa có tiêu chuẩn thống nhất toàn cầu về cách sử dụng.
  - Hạn chế về tính nhất quán thị giác/logic (ví dụ kinh điển của Certiport: "two clocks, each show a different time" — hai chiếc đồng hồ trong cùng ảnh chỉ hai giờ khác nhau).
  - Công nghệ thay đổi quá nhanh khiến quy trình/sản phẩm cũ dễ trở nên lỗi thời.
- **Bẫy đề thi Certiport:** Bẫy kinh điển: Nhận diện ảnh lỗi nhất quán ("two clocks showing different times", thừa ngón tay) thuộc giới hạn nhất quán của mô hình tạo sinh.

---

## Domain 2 (`D2`): Kỹ thuật tạo câu lệnh cơ bản — *Basic Prompt Engineering*

### Objective `2.1` — Xác định prompt phù hợp để trích xuất/tạo thông tin văn bản (*Identify appropriate prompts to elicit textual information*)
- **Kiến thức trọng tâm:**
  - Thu thập nội dung (Content gathering).
  - Tóm tắt văn bản (Summarization).
  - Sáng tạo nội dung và lên ý tưởng (Content creation and ideation).
- **Bẫy đề thi Certiport:** Bẫy: Nhầm lẫn giữa prompt tóm tắt giữ nguyên ý gốc (summarization) với prompt viết lại/biến đổi cấu trúc hoàn toàn.

### Objective `2.2` — Xác định prompt phù hợp để chuyển đổi nội dung (*Identify appropriate prompts to transform content*)
- **Kiến thức trọng tâm:**
  - Định dạng lại nội dung theo yêu cầu (Reformatting content to meet a requirement — ví dụ chuyển đoạn văn thành bảng Markdown/CSV).
  - Biên tập và hiệu đính tài liệu (Editing and proofreading documents).
  - Trực quan hóa nội dung (Providing a visualization of content).
  - Chuyển đổi sang loại phương tiện khác (Transforming content into a different media type — ví dụ bài báo thành kịch bản podcast).
  - Dịch thuật sang ngôn ngữ khác (Translating content to a different language).
  - Cá nhân hóa và điều chỉnh nội dung để hỗ trợ học tập và tiếp thu (Personalizing and adapting content for learning/comprehension).
- **Bẫy đề thi Certiport:** Bẫy: Chọn prompt yêu cầu viết mới từ đầu thay vì chỉ định rõ chuyển đổi định dạng/ngôn ngữ/trình độ người đọc từ tài liệu nguồn.

### Objective `2.3` — Xác định prompt phù hợp để tạo và biến đổi hình ảnh (*Identify appropriate prompts to elicit image creation and transformation*)
- **Kiến thức trọng tâm:**
  - Tạo hình ảnh phục vụ mục đích cụ thể (Producing an image for a specific purpose).
  - Khám phá ý tưởng nghệ thuật (Exploring artistic ideas).
  - Biến đổi một hình ảnh có sẵn (Transforming an image — inpainting/outpainting/style transfer).
  - Mô tả nội dung của hình ảnh (Describing the content of images — image-to-text / alt-text).
- **Bẫy đề thi Certiport:** Bẫy: Quên rằng "Describing the content of images" cũng là một nhóm tác vụ prompt ảnh quan trọng trong mục 2.3.

### Objective `2.4` — Xác định prompt phù hợp để tạo và biến đổi video (*Identify appropriate prompts to elicit video creation and transformation*)
- **Kiến thức trọng tâm:**
  - 7 tác vụ video chính thức: (i) Thêm chuyển động cho ảnh tĩnh (Adding motion to images).
  - (ii) Nội suy chuyển cảnh giữa các ảnh (Interpolating between images).
  - (iii) Tô màu phim đen trắng (Colorizing a black and white movie).
  - (iv) Tạo video từ câu lệnh (Generating video from a prompt).
  - (v) Tạo avatar đọc kịch bản (Generating an avatar that reads a script).
  - (vi) Thêm và xóa vật thể trong video (Adding and removing objects in a video).
  - (vii) Tạo phụ đề tự động (Automated subtitling).
- **Bẫy đề thi Certiport:** Bẫy hay gặp: Nhầm giữa "Adding motion to images" (làm 1 ảnh tĩnh chuyển động) và "Interpolating between images" (tạo khung hình chuyển tiếp giữa 2+ ảnh).

---

## Domain 3 (`D3`): Tinh chỉnh câu lệnh, kỹ thuật nâng cao & kiểm chứng kết quả — *Prompt Refinement*

### Objective `3.1` — Đánh giá cặp Prompt – Output cho sẵn và cải thiện theo 4 trục tinh chỉnh (*Given an initial prompt and its output, evaluate how the prompt can be improved to elicit more targeted output*)
- **Kiến thức trọng tâm:**
  - Content: Độ chi tiết vừa đủ (right level of specificity), rõ ràng không viết tắt mơ hồ, không mặc định AI "tự hiểu" ngầm ý.
  - Style: Chỉ định phong cách/giọng điệu (style and tone) hoặc đính kèm hướng dẫn phong cách (style guide).
  - Persona: Giao cho AI một vai trò/nhân vật cụ thể (persona or role).
  - Context: Cung cấp bối cảnh vì AI là máy móc, không thể tự suy diễn bối cảnh thực tế.
- **Bẫy đề thi Certiport:** Bẫy trọng tâm của đề thi: Đề cho sẵn Initial Prompt + Output bị lạc tông/thiếu đối tượng; cần chẩn đoán đúng trục bị thiếu (Persona vs Context vs Style vs Content) chứ không phải sửa lan man.

### Objective `3.2` — Xác định đầu vào bổ sung để đạt kết quả sát mục tiêu hơn (*Given an initial prompt and its output, identify additional inputs you can use to elicit more targeted output*)
- **Kiến thức trọng tâm:**
  - 5 loại đầu vào bổ sung: Examples (few-shot prompting — ví dụ mẫu).
  - Glossary for translation (bảng thuật ngữ chuyên ngành khi dịch).
  - Templates (biểu mẫu cấu trúc đầu ra).
  - Documents to use for research (tài liệu nguồn để tra cứu/tham chiếu).
  - Earlier conversation in the same thread (lịch sử hội thoại trước đó trong cùng luồng).
- **Bẫy đề thi Certiport:** Bẫy: Đề bài dịch tài liệu kỹ thuật bị sai thuật ngữ nội bộ -> đáp án đúng là bổ sung Glossary, không phải đổi sang Chain-of-thought.

### Objective `3.3` — Nhận diện các kỹ thuật viết prompt phổ biến (*Recognize common prompting techniques*)
- **Kiến thức trọng tâm:**
  - Zero-shot: Hỏi trực tiếp không kèm ví dụ.
  - Few-shot: Cung cấp một vài cặp ví dụ Input -> Output mẫu.
  - Chain-of-thought (CoT): Yêu cầu suy luận từng bước (step-by-step reasoning).
  - Self-consistency: Sinh nhiều chuỗi suy luận/lời giải độc lập rồi chọn kết quả đồng thuận nhất.
  - Generate knowledge: Yêu cầu AI tự tạo kiến thức nền/sự kiện liên quan trước khi trả lời câu hỏi chính.
  - Prompt chaining: Chia tác vụ phức tạp thành chuỗi nhiều prompt nối tiếp nhau (output bước trước làm input bước sau).
- **Bẫy đề thi Certiport:** Bẫy cực cao: Nhầm giữa Chain-of-thought (suy luận từng bước trong 1 prompt), Prompt chaining (nối nhiều prompt tuần tự), và Self-consistency (lấy mẫu nhiều lần để đối chiếu độ nhất quán).

### Objective `3.4` — Sử dụng kỹ thuật Reverse Prompting để đạt mục tiêu (*Use reverse prompting techniques to achieve an outcome*)
- **Kiến thức trọng tâm:**
  - Reverse prompting: Đưa cho AI sản phẩm/kết quả mẫu hoặc mục tiêu cuối và yêu cầu AI ngược lại viết ra câu lệnh (prompt) hoặc đặt câu hỏi phỏng vấn người dùng để tái tạo kết quả tương tự.
  - Phù hợp khi người dùng biết kết quả mong muốn trông như thế nào nhưng chưa biết cách diễn đạt prompt tối ưu.
- **Bẫy đề thi Certiport:** Bẫy: Nhầm Reverse Prompting (suy ngược từ kết quả ra prompt) với Few-shot (đưa nhiều ví dụ để AI bắt chước tạo tiếp nội dung).

### Objective `3.5` — Giải thích cách kiểm chứng độ chính xác của đầu ra AI (*Given an AI output, explain how you can verify the accuracy of the output*)
- **Kiến thức trọng tâm:**
  - Kiểm chứng 3 nhóm dữ kiện: Historical facts (sự kiện lịch sử), Current facts (thông tin thời sự hiện hành), và Numerical data (số liệu thống kê, phép tính).
  - Đối chiếu với nguồn uy tín, tài liệu gốc, cơ sở dữ liệu cập nhật và tự tính lại số liệu thay vì chỉ hỏi lại chính AI đó.
- **Bẫy đề thi Certiport:** Bẫy: Chọn phương án "Hỏi lại AI xem nó có chắc chắn không" — đây luôn là đáp án SAI theo chuẩn kiểm chứng Certiport.

---

## Domain 4 (`D4`): Đạo đức, Pháp lý và Tác động xã hội — *Ethics, Law, and Societal Impact*

### Objective `4.1` — Nhận diện nguy cơ thiên kiến (bias) trong đầu ra AI tạo sinh (*Identify the potential for bias in Generative AI output*)
- **Kiến thức trọng tâm:**
  - AI phản ánh thiên kiến có sẵn trong dữ liệu huấn luyện; các mô hình khác nhau có thể mang thiên kiến khác nhau.
  - Nhà phát triển có thể vô tình hoặc chủ động đưa thiên kiến vào qua hàng rào kiểm soát (guardrails) — một số công cụ như Azure OpenAI cho phép bật/tắt mức guardrail bổ sung.
  - Thiên kiến cũng có thể bị kích hoạt từ chính cách viết prompt của người dùng.
  - 9 nhóm thiên kiến phổ biến: gender, race, disability, age, religion, cultural, language, nationality, economic status.
  - AI tạo sinh có thể khuếch đại/lan truyền thiên kiến (propagate bias).
- **Bẫy đề thi Certiport:** Bẫy: Cho rằng "thêm guardrails luôn loại bỏ hoàn toàn thiên kiến" hoặc "thiên kiến chỉ đến từ dữ liệu chứ không đến từ prompt".

### Objective `4.2` — Nhận diện các hệ lụy pháp lý khi sử dụng AI tạo sinh (*Identify the potential legal implications of using Generative AI*)
- **Kiến thức trọng tâm:**
  - Tôn trọng quyền sở hữu trí tuệ (IP rights): luật bản quyền AI vẫn đang biến động, nguyên tắc an toàn nhất là không dùng tác phẩm của người khác khi chưa được phép.
  - Một số mô hình đã sử dụng dữ liệu có bản quyền để huấn luyện.
  - Nhận diện rủi ro pháp lý khi sử dụng nội dung AI sai mục đích hoặc vi phạm bản quyền/thương hiệu.
  - Minh bạch (Transparency): ghi chép quy trình sử dụng AI trong môi trường chuyên nghiệp.
- **Bẫy đề thi Certiport:** Bẫy: Nghĩ rằng mọi nội dung do AI tạo ra đều tự động an toàn để thương mại hóa bất chấp việc prompt yêu cầu bắt chước tác phẩm/nhân vật có bản quyền.

### Objective `4.3` — Giải thích tầm quan trọng của quyền riêng tư dữ liệu (*Explain the importance of data privacy*)
- **Kiến thức trọng tâm:**
  - Thông tin cá nhân hoặc dữ liệu mật của doanh nghiệp nhập vào prompt có thể bị dùng để huấn luyện mô hình trừ khi chọn opt-out.
  - Lộ thông tin định danh cá nhân (PII) có thể dẫn đến đánh cắp danh tính (identity theft) và kéo theo kiện tụng dân sự hoặc truy cứu hình sự.
  - Doanh nghiệp ban hành chính sách nội bộ cấm nhân viên đưa dữ liệu mật lên các mô hình AI công cộng/chưa phê duyệt.
- **Bẫy đề thi Certiport:** Bẫy: Tin rằng xóa đoạn chat ở lịch sử giao diện sẽ xóa dữ liệu khỏi tập huấn luyện, hoặc quên yếu tố trách nhiệm dân sự/hình sự khi làm lộ PII.

### Objective `4.4` — Xác định các rủi ro gắn với việc sử dụng AI tạo sinh (*Determine the risks associated with using Generative AI*)
- **Kiến thức trọng tâm:**
  - Bắt buộc có sự giám sát của con người (human oversight) để tránh phát tán thông tin sai/độc hại gây thiệt hại tài chính hoặc pháp lý.
  - Người dùng chịu trách nhiệm cho nội dung mình tạo ra.
  - Tránh tạo nội dung gây hại (bullying, hate crimes, fraud, stalking, cheating) và cảnh giác nguy cơ deepfake, lừa đảo giả mạo tinh vi, đánh cắp danh tính.
- **Bẫy đề thi Certiport:** Bẫy: Đổ lỗi hoàn toàn cho nhà cung cấp AI khi phát tán thông tin sai từ AI mà không qua kiểm duyệt của con người.

### Objective `4.5` — Nhận diện tác động của AI tạo sinh lên xã hội (*Identify the impacts of Generative AI on society*)
- **Kiến thức trọng tâm:**
  - Tác động tiêu cực: giảm tương tác giữa người với người (AI không thay thế được tiếp xúc con người), suy giảm động lực do lệ thuộc AI, thao túng dư luận, nỗi lo mất việc/mất bản sắc, bất bình đẳng tiếp cận (socioeconomic divide).
  - Tác động tích cực: tăng hiệu suất làm việc, giao tiếp đa ngôn ngữ, học tập hiệu quả, khơi gợi sáng tạo/brainstorming, hỗ trợ việc đời sống (thực đơn, danh sách mua sắm, tóm tắt tin nhắn dài), phát hiện cơ hội từ mẫu dữ liệu, tạo ra các công việc mới khác biệt.
- **Bẫy đề thi Certiport:** Bẫy: Chọn phương án cực đoan nói AI sẽ thay thế hoàn toàn mọi tương tác con người hoặc triệt tiêu hoàn toàn việc làm.
