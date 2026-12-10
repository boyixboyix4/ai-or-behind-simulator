# IT Specialist – Artificial Intelligence (ITS-307) (ITS-307 (AI2))

- **Track Code (JSON `track`):** `ITS_AI`
- **Số câu thi thật:** 45–50 câu | **Thời lượng:** 50 phút | **Điểm đạt:** 700/1000
- **Mô tả:** Chứng chỉ IT Specialist (ITS-307 / AI2) về phát triển giải pháp AI theo vòng đời AI Development Lifecycle: xác định bài toán, thu thập dữ liệu, kỹ thuật đặc trưng, lựa chọn & đánh giá mô hình (Confusion Matrix, Precision/Recall/Sensitivity/Specificity/F1), triển khai CI/CD, bảo mật và giám sát vận hành.
- **Lưu ý phạm vi:** Tập trung toàn bộ vòng đời phát triển giải pháp AI (AI Development Lifecycle), chuẩn bị dữ liệu, chọn thuật toán, Confusion Matrix & các chỉ số đánh giá (Precision, Sensitivity/Recall, Specificity, F1), CI/CD, bảo mật và giám sát vận hành.

---

## Domain 1 (`D1`): Xác định bài toán AI — *AI Problem Definition*

### Objective `1.1` — Xác định bài toán cần giải quyết bằng AI (*Identify the problem you are trying to solve using AI (e.g., user segmentation, improving customer service)*)
- **Kiến thức trọng tâm:**
  - Xác định chân dung người dùng (user persona) và nhu cầu cốt lõi cần giải quyết.
  - Xem xét yêu cầu & ràng buộc đầu vào/đầu ra; đánh giá liệu có thực sự cần dùng AI hay giải pháp lập trình quy tắc đơn giản là đủ.
  - Xác định nhu cầu tương tác giữa AI và con người (human-in-the-loop), cân nhắc ưu/nhược điểm, định nghĩa tiêu chí thành công đo lường được (measurable success) và đối chiếu rủi ro đặc thù của lĩnh vực.
- **Bẫy đề thi Certiport:** Bẫy: Luôn mặc định "mọi bài toán đều nên dùng AI phức tạp" ngay cả khi bài toán có quy tắc tất định rẻ hơn và dễ giải thích hơn.

### Objective `1.2` — Xác định chuyên môn và nguồn lực cần thiết (*Identify the areas of expertise and resource requirements needed to solve the problem*)
- **Kiến thức trọng tâm:**
  - 4 nhóm chuyên môn: Business expertise, Domain (subject-matter) expertise, AI expertise, Implementation expertise.
  - Đánh giá tính khả thi với tài nguyên tính toán hiện có (computing resources), ngân sách (budget) và nguồn lực sẵn sàng.
- **Bẫy đề thi Certiport:** Bẫy: Thiếu chuyên gia nghiệp vụ/lĩnh vực (SME - Subject-Matter Expert) khi xây dựng hệ thống y tế/tài chính mà chỉ có kỹ sư AI.

### Objective `1.3` — Phân loại bài toán AI (*Classify the problem (e.g., regression, unsupervised learning)*)
- **Kiến thức trọng tâm:**
  - Khảo sát dữ liệu sẵn có và xác định loại bài toán: Classification, Regression, Unsupervised learning (như clustering), Reinforcement learning.
  - Quyết định dùng mô hình huấn luyện sẵn (pre-trained), tinh chỉnh (fine-tune) hay huấn luyện từ đầu (train from scratch).
  - Thực hiện phân tích tính khả thi (feasibility analysis) xem bài toán có mô hình hóa được thực tế không.
- **Bẫy đề thi Certiport:** Bẫy: Nhầm Classification (dự đoán nhãn rời rạc: có/không, loại bệnh) với Regression (dự đoán giá trị liên tục: giá nhà, nhiệt độ) hoặc Unsupervised (phân cụm khách hàng chưa có nhãn).

### Objective `1.4` — Lập kế hoạch sử dụng AI có trách nhiệm (*Plan for AI to be used responsibly*)
- **Kiến thức trọng tâm:**
  - Nhận diện nguy cơ AI dự đoán sai gây hại cho các nhóm người dùng đặc thù.
  - Đặt quy chuẩn thu thập/sử dụng dữ liệu và quy chuẩn chọn thuật toán theo yêu cầu người dùng.
  - Xem xét cách người dùng diễn giải kết quả và ngăn ngừa việc dùng kết quả AI sai ngữ cảnh (out-of-context use).
- **Bẫy đề thi Certiport:** Bẫy: Chỉ tập trung vào độ chính xác tổng thể mà bỏ qua tác động bất công lên nhóm thiểu số hoặc việc dùng điểm số AI sai mục đích ban đầu.

### Objective `1.5` — Lựa chọn hoạt động minh bạch và xác thực (*Choose transparency and validation activities*)
- **Kiến thức trọng tâm:**
  - Truyền đạt rõ mục đích thu thập dữ liệu và quyết định ai được phép xem kết quả.
  - Rà soát yêu cầu pháp lý đặc thù theo ngành (ví dụ y tế, tài chính, tín dụng).
  - Mô tả phương pháp giải thích (explainability methods) để truyền đạt quyết định của AI cho các bên liên quan (stakeholders).
- **Bẫy đề thi Certiport:** Bẫy: Chọn mô hình hộp đen (black-box) khi bài toán thuộc ngành bắt buộc giải thích lý do từ chối/phê duyệt cho khách hàng hoặc cơ quan quản lý.

---

## Domain 2 (`D2`): Thu thập và Biến đổi Dữ liệu — *Data Collection and Transformation*

### Objective `2.1` — Xác định nguồn dữ liệu và yêu cầu dữ liệu (*Identify data sources and requirements*)
- **Kiến thức trọng tâm:**
  - Xác định loại/đặc tính dữ liệu cần thiết; quyết định dùng bộ dữ liệu có sẵn hay tự thu thập/tạo mới.
  - Chọn phương pháp thu thập; nếu tự tạo dữ liệu, quyết định thu thập tự động hay cần người dùng nhập/gắn nhãn.
- **Bẫy đề thi Certiport:** Bẫy: Dùng bộ dữ liệu có sẵn nhưng khác phân bố/đặc tính so với ngữ cảnh thực tế của người dùng mục tiêu.

### Objective `2.2` — Đánh giá chất lượng dữ liệu (*Assess data quality*)
- **Kiến thức trọng tâm:**
  - Phát hiện phần tử dữ liệu thiếu (missing) hoặc lỗi/hỏng (corrupt).
  - Kiểm tra kỹ thuật thu thập có tiềm ẩn thiên kiến (bias) không; đảm bảo số lượng và độ đa dạng đủ để huấn luyện mô hình không thiên lệch.
  - Đánh giá chất lượng gắn nhãn (annotation quality).
- **Bẫy đề thi Certiport:** Bẫy: Nghĩ rằng tăng số lượng mẫu từ cùng một nhóm thiên lệch sẽ giải quyết được vấn đề đa dạng dữ liệu.

### Objective `2.3` — Chuyển đổi dữ liệu sang định dạng phù hợp (*Convert data into suitable formats (e.g., numerical, image, time series)*)
- **Kiến thức trọng tâm:**
  - Chuyển dữ liệu sang dạng nhị phân/số (ví dụ ảnh thành ma trận pixel).
  - Biến đổi dữ liệu máy tính thành đặc trưng phù hợp cho AI (ví dụ câu văn thành tokens, dữ liệu chuỗi thời gian time series).
  - Thực hiện gắn nhãn (annotate) dữ liệu khi cần thiết.
- **Bẫy đề thi Certiport:** Bẫy: Nhầm lẫn giữa chuyển đổi định dạng dữ liệu thô (pixel, token, time series) ở Domain 2 với kỹ thuật chọn/biến đổi đặc trưng (feature scaling/encoding) ở Domain 3.

---

## Domain 3 (`D3`): Kỹ thuật đặc trưng — *Feature Engineering*

### Objective `3.1` — Lựa chọn đặc trưng cho mô hình AI (*Select features for the AI model*)
- **Kiến thức trọng tâm:**
  - Xác định các đặc trưng (features) cần đưa vào mô hình và xây dựng vector đặc trưng ban đầu cho tập train/test.
  - Tham vấn chuyên gia lĩnh vực (subject-matter experts - SMEs) để xác nhận việc lựa chọn đặc trưng có ý nghĩa nghiệp vụ.
- **Bẫy đề thi Certiport:** Bẫy: Đưa các cột định danh vô nghĩa (như ID khách hàng) hoặc thông tin rò rỉ từ tương lai (data leakage) vào feature vector.

### Objective `3.2` — Thực hiện kỹ thuật biến đổi đặc trưng (*Engage in feature engineering*)
- **Kiến thức trọng tâm:**
  - Rà soát đặc trưng để xác định phép biến đổi chuẩn cần áp dụng (normalization, standardization, encoding, binning).
  - Tạo tập dữ liệu đã xử lý (processed datasets) và kiểm tra phép biến đổi đã áp dụng đúng chưa.
- **Bẫy đề thi Certiport:** Bẫy: Quên kiểm tra biến đổi có bị áp dụng sai lên cả nhãn hoặc tính thống kê chuẩn hóa trên toàn bộ dữ liệu trước khi tách test.

### Objective `3.3` — Xác định tập huấn luyện và tập kiểm thử (*Identify training and test datasets*)
- **Kiến thức trọng tâm:**
  - Tách dữ liệu sẵn có thành tập huấn luyện (training) và tập kiểm thử (test).
  - Đảm bảo tập kiểm thử mang tính đại diện (representative) cho dữ liệu thực tế.
- **Bẫy đề thi Certiport:** Bẫy: Đánh giá mô hình ngay trên tập dữ liệu đã dùng để huấn luyện, hoặc tập test không đại diện cho phân bố thực tế.

### Objective `3.4` — Ghi chép tài liệu các quyết định về dữ liệu (*Document data decisions*)
- **Kiến thức trọng tâm:**
  - Liệt kê đầy đủ giả định (assumptions), tiền đề/vị từ (predicates) và ràng buộc (constraints) làm cơ sở cho lựa chọn thiết kế.
  - Cung cấp tài liệu này cho cơ quan quản lý (regulators) và người dùng cuối yêu cầu độ minh bạch sâu; nhận diện tình huống cần loại tài liệu cụ thể.
- **Bẫy đề thi Certiport:** Bẫy từ khóa Certiport: Bộ ba thuật ngữ "assumptions, predicates, and constraints" gắn chặt với mục tiêu 3.4 dành cho regulators và người dùng cuối.

---

## Domain 4 (`D4`): Thuật toán và Mô hình AI — *AI Algorithms and Models*

### Objective `4.1` — Xem xét tính phù hợp của từng họ thuật toán (*Consider applicability of specific algorithms*)
- **Kiến thức trọng tâm:**
  - 5 họ thuật toán: Supervised learning, Unsupervised learning, Reinforcement learning, Natural Language Processing (NLP), Regression.
  - Chọn thuật toán cụ thể: Neural Network, Decision Tree, K-means, v.v. tùy bài toán.
- **Bẫy đề thi Certiport:** Bẫy: Dùng K-means (unsupervised) cho bài toán phân loại có sẵn nhãn cần độ giải thích cao như Decision Tree; hoặc dùng Regression cho phân cụm không nhãn.

### Objective `4.2` — Huấn luyện mô hình với thuật toán đã chọn (*Train a model using the selected algorithms*)
- **Kiến thức trọng tâm:**
  - Huấn luyện với bộ tham số khởi tạo (starting parameters), sau đó tinh chỉnh bằng cách thay đổi tham số (hyperparameter tuning).
  - Xác định chỉ số hiệu năng (performance metrics) và quyết định có cần thêm vòng lặp huấn luyện (additional iterations) hay không.
- **Bẫy đề thi Certiport:** Bẫy: Nhầm lẫn giữa việc tinh chỉnh tham số mô hình (tuning parameters) với việc thay đổi hoàn toàn mục tiêu kinh doanh.

### Objective `4.3` — Đánh giá độ chính xác, Precision, Sensitivity và Confusion Matrix (*Evaluate model accuracy, precision, and sensitivity*)
- **Kiến thức trọng tâm:**
  - Kiểm tra Overfitting (khớp quá mức tập train, kém trên test) và Underfitting (chưa học đủ quy luật, kém cả train lẫn test).
  - Tính và diễn giải KPI: Accuracy, Precision = TP/(TP+FP), Recall/Sensitivity = TP/(TP+FN), Specificity = TN/(TN+FP), F1 score, Confusion Matrix (TP, FP, TN, FN).
  - Đưa dữ liệu kiểm thử mới vào kiểm chứng chéo (cross-validation) để đo độ bền vững trước dữ liệu chưa từng gặp và chọn kỹ thuật cải thiện phù hợp.
- **Bẫy đề thi Certiport:** Bẫy kinh điển trên Certiport: Dữ liệu mất cân bằng (ví dụ 99% không bệnh, 1% có bệnh) -> Accuracy cao ngất vẫn vô dụng; phải đọc đúng Precision vs Sensitivity (Recall) vs Specificity trên Confusion Matrix!

### Objective `4.4` — Nhận diện các nguồn gây thiên kiến trong mô hình (*Identify potential sources of bias*)
- **Kiến thức trọng tâm:**
  - Xác minh đầu vào thực tế có tương đồng dữ liệu huấn luyện không.
  - Đảm bảo dữ liệu huấn luyện không chứa tương quan giả/không liên quan (irrelevant correlations).
  - Kiểm tra mất cân bằng dữ liệu (imbalances) và phòng tránh vòng lặp tự hoàn thành dựa trên thiên kiến lịch sử (self-fulfilling prophecies).
- **Bẫy đề thi Certiport:** Bẫy: Thuật ngữ "self-fulfilling prophecies based upon historical biases" (ví dụ: chỉ tuần tra khu vực từng bắt nhiều -> phát hiện thêm vụ việc ở đó -> tiếp tục dồn lực vào đó).

### Objective `4.5` — Chọn mô hình tối ưu sau thử nghiệm (*Select specific model after experimentation*)
- **Kiến thức trọng tâm:**
  - Cân bằng chi phí (cost), tốc độ (speed/latency) và các yếu tố vận hành khác khi so sánh các mô hình.
  - Kiểm tra mô hình được chọn có đáp ứng yêu cầu giải thích được (explainability) hay không.
- **Bẫy đề thi Certiport:** Bẫy: Chọn mô hình nặng nhất có Accuracy nhỉnh hơn 0.5% nhưng vi phạm giới hạn chi phí/độ trễ hoặc không giải thích được cho kiểm toán.

### Objective `4.6` — Trực quan hóa câu chuyện dữ liệu và xin phê duyệt của các bên liên quan (*Tell data stories and obtain stakeholder approval*)
- **Kiến thức trọng tâm:**
  - Chọn loại biểu đồ phù hợp nhất với câu chuyện dữ liệu (data story); tạo trực quan hóa kết quả khi khả thi.
  - Tìm xu hướng (trends), đảm bảo biểu đồ hỗ trợ ra quyết định thực chất.
  - Tổng hợp kết quả, đối chiếu rủi ro (benchmark risks) và tổ chức phiên đánh giá giải pháp để nhận phê duyệt.
- **Bẫy đề thi Certiport:** Bẫy: Chọn biểu đồ tròn (pie chart) cho chuỗi thời gian liên tục, hoặc trình bày số liệu thô không gắn với rủi ro và quyết định kinh doanh.

---

## Domain 5 (`D5`): Tính Toàn vẹn và Triển khai Ứng dụng — *Application Integrity and Deployment*

### Objective `5.1` — Thiết kế pipeline vận hành và tích hợp ứng dụng (*Design a production pipeline, including application integration*)
- **Kiến thức trọng tâm:**
  - Lập kế hoạch Tích hợp liên tục & Triển khai liên tục (CI/CD).
  - Thiết kế pipeline kết nối với kho dữ liệu (data stores) hiện có và tích hợp vào ứng dụng.
  - Kiểm thử độ chính xác, độ bền vững (robustness), độ trễ (latency) qua ứng dụng và đảm bảo kích thước mô hình vừa với ngữ cảnh (ví dụ thiết bị di động).
- **Bẫy đề thi Certiport:** Bẫy: Chỉ kiểm thử mô hình rời rạc trong notebook mà quên kiểm thử độ trễ/bộ nhớ/kết nối qua ứng dụng thực tế (đặc biệt trên mobile).

### Objective `5.2` — Nhận diện thách thức khi vận hành và lập kế hoạch hỗ trợ (*Identify potential challenges of models in production and plan for AI solution support*)
- **Kiến thức trọng tâm:**
  - Hiểu loại thách thức, dấu hiệu nhận biết (indicators) và cách giảm thiểu.
  - Tài liệu hóa các chức năng để bảo trì (cập nhật, sửa lỗi, xử lý edge cases) và đào tạo đội ngũ hỗ trợ (support team).
  - Triển khai cơ chế phản hồi (feedback mechanism), bộ phát hiện trôi dữ liệu/mô hình (drift detector) và cơ chế thu thập dữ liệu mới.
- **Bẫy đề thi Certiport:** Bẫy: Nhầm lẫn giữa nhiệm vụ "thiết kế & gắn drift detector / cơ chế feedback trước khi vận hành" (Domain 5.2) với "theo dõi, đọc cảnh báo và quyết định tái huấn luyện trong quá trình vận hành" (Domain 6).

### Objective `5.3` — Xây dựng kế hoạch bảo mật (*Build a security plan*)
- **Kiến thức trọng tâm:**
  - Thiết lập phân quyền truy cập nội bộ (internal access levels/permissions) và bảo mật hạ tầng (infrastructure security).
  - Đánh giá rủi ro mô hình và bề mặt tấn công (attack surfaces), điển hình là tấn công đối nghịch (adversarial attacks) vào mô hình học thời gian thực (real-time learning models).
- **Bẫy đề thi Certiport:** Bẫy: Nghĩ bảo mật AI chỉ cần tường lửa mạng thông thường mà bỏ qua adversarial attacks hoặc đầu độc dữ liệu trên mô hình real-time learning.

### Objective `5.4` — Hướng dẫn khách hàng cách sử dụng và kỳ vọng thực tế (*Train customers on how to use product and what to expect from it*)
- **Kiến thức trọng tâm:**
  - Thông báo rõ giới hạn của mô hình (model limitations) và mục đích sử dụng dự kiến (intended usage).
  - Chia sẻ tài liệu hướng dẫn và quản lý kỳ vọng khách hàng (manage customer expectations).
- **Bẫy đề thi Certiport:** Bẫy: Quảng bá AI đạt 100% chính xác không cần kiểm tra lại dẫn đến kỳ vọng sai lệch và rủi ro pháp lý khi dùng sai mục đích.

---

## Domain 6 (`D6`): Bảo trì và Giám sát AI trong Môi trường Vận hành — *Maintaining and Monitoring AI in Production*

### Objective `6.1` — Thực hiện giám sát vận hành liên tục (*Engage in oversight*)
- **Kiến thức trọng tâm:**
  - Ghi nhật ký (log) và giám sát hiệu năng ứng dụng/mô hình phục vụ bảo mật, gỡ lỗi, giải trình (accountability) và kiểm toán (audit).
  - Phản ứng kịp thời theo cảnh báo (act upon alerts).
  - Quan sát hệ thống theo thời gian trong nhiều bối cảnh để phát hiện drift, chế độ suy giảm (degraded modes), không hỗ trợ thông tin mới và đối chiếu ngưỡng quy định pháp lý.
- **Bẫy đề thi Certiport:** Bẫy: Tắt cảnh báo hoặc chỉ kiểm tra log một lần sau ngày ra mắt thay vì giám sát liên tục qua nhiều bối cảnh.

### Objective `6.2` — Đánh giá tác động kinh doanh qua các chỉ số KPI (*Assess business impact (key performance indicators)*)
- **Kiến thức trọng tâm:**
  - Theo dõi chỉ số tác động để xác định giải pháp có thực sự giải quyết bài toán kinh doanh hay không.
  - So sánh chỉ số trước và sau khi thay đổi mô hình; xử lý khi KPI biến động bất thường.
- **Bẫy đề thi Certiport:** Bẫy: Mô hình có F1 score tăng nhưng KPI kinh doanh (tỷ lệ giữ chân khách hàng, doanh thu, thời gian xử lý) không cải thiện hoặc giảm.

### Objective `6.3` — Đo lường tác động lên cá nhân và cộng đồng (*Measure impacts on individuals and communities*)
- **Kiến thức trọng tâm:**
  - Nhận diện tác động lên từng phân nhóm dân cư/người dùng cụ thể (specific subgroups).
  - Xác định và giảm thiểu vấn đề bất bình đẳng phát sinh; tìm cơ hội tối ưu hóa công bằng.
- **Bẫy đề thi Certiport:** Bẫy: Đánh giá chỉ số trung bình toàn cục mà bỏ sót sự suy giảm chất lượng trên một phân nhóm yếu thế cụ thể.

### Objective `6.4` — Xử lý phản hồi từ người dùng (*Handle feedback from users*)
- **Kiến thức trọng tâm:**
  - Đo lường mức độ hài lòng của người dùng (user satisfaction).
  - Kiểm tra xem người dùng có bị nhầm lẫn về chức năng thực sự của AI hay không.
  - Đưa phản hồi thực tế vào các phiên bản nâng cấp tiếp theo.
- **Bẫy đề thi Certiport:** Bẫy: Chỉ thu thập phản hồi mà không kiểm tra mức độ hiểu đúng của người dùng hoặc không đưa vào vòng cải tiến phiên bản mới.

### Objective `6.5` — Đánh giá vận hành định kỳ (Tái huấn luyện vs Duy trì vs Ngừng khai thác) (*Evaluate operation on a regular basis*)
- **Kiến thức trọng tâm:**
  - Tổng hợp quan sát tác động kinh doanh, cộng đồng và xu hướng công nghệ để đánh giá giá trị của AI.
  - Ra quyết định chiến lược 3 hướng: Tái huấn luyện (retrain AI), Tiếp tục sử dụng nguyên trạng (continue as-is), hoặc Ngừng vận hành/loại bỏ (decommission AI).
- **Bẫy đề thi Certiport:** Bẫy: Cố chấp tái huấn luyện (retrain) khi công nghệ đã lỗi thời hoặc bài toán không còn tạo giá trị kinh doanh thay vì quyết định ngừng khai thác (decommission).
