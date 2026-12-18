# Phân loại và gợi ý trả lời tin nhắn CSKH đa kênh bằng AI có kiểm duyệt

> **Nhóm chuyên môn:** AI Agent, Tự động hóa & BI Dữ liệu | **Kho độc lập:** `vbc-official/aia-omnichannel-cs-ai-triage` | **Giấy phép:** MIT

Thiết kế hệ thống tiếp nhận tin nhắn CSKH đa kênh (Zalo OA, Facebook Messenger, Email, Livechat), dùng AI phân loại ý định và mức độ khẩn cấp, tự động trả lời các câu hỏi FAQ an toàn và chuyển cho nhân viên kiểm duyệt (Human-in-the-loop) với các ca nhạy cảm.

---

## 1. Chức năng cốt lõi của Skill

Skill này giúp AI Agent và người dùng thực hiện trọn vẹn nghiệp vụ **Phân loại và gợi ý trả lời tin nhắn CSKH đa kênh bằng AI có kiểm duyệt** theo quy trình chuẩn hóa:
1. **Kiểm tra & thu thập đủ đầu vào bắt buộc:** Tự động rà soát 4 trường dữ liệu đầu vào trước khi xử lý.
2. **Thực thi theo quy trình 5 bước chuẩn:** Dẫn dắt từng bước từ phân tích điều kiện, áp dụng căn cứ pháp lý đến hoàn thiện hồ sơ/kết quả đầu ra.
3. **Kiểm soát rủi ro & nghiệm thu:** Áp dụng các quy tắc kiểm soát bắt buộc, cảnh báo lỗi thường gặp và xuất checklist nghiệm thu 4 điểm.

## 2. Khi nào kích hoạt & Câu lệnh gọi mẫu

- Đội ngũ CSKH bị quá tải bởi hàng trăm tin nhắn hỏi giờ mở cửa, trạng thái đơn hàng, chính sách đổi trả mỗi ngày trên nhiều kênh khác nhau.
- Doanh nghiệp muốn ứng dụng AI rút ngắn thời gian phản hồi đầu tiên nhưng lo ngại AI tự ý hứa hẹn hoàn tiền, giảm giá sai quy định hoặc xử lý kém khi khách đang bức xúc.
- Cần hệ thống tự động gắn nhãn (tag) nguyên nhân liên hệ để quản lý theo dõi tỷ lệ khiếu nại theo sản phẩm/dịch vụ.

**Ví dụ câu lệnh gọi AI Agent (Prompt mẫu):**
- *"Áp dụng skill `aia-omnichannel-cs-ai-triage` để thực hiện: Phân loại và gợi ý trả lời tin nhắn CSKH đa kênh bằng AI có kiểm duyệt."*
- *"Kiểm tra dữ liệu đầu vào và lập checklist nghiệm thu cho nghiệp vụ Phân loại và gợi ý trả lời tin nhắn CSKH đa kênh bằng AI có kiểm duyệt."*
- *"Hướng dẫn chi tiết từng bước và cảnh báo lỗi thường gặp khi làm Phân loại và gợi ý trả lời tin nhắn CSKH đa kênh bằng AI có kiểm duyệt."*

## 3. Căn cứ pháp lý & Chuẩn nghiệp vụ

- Mô hình Human-in-the-loop (HITL) trong CSKH: phân tầng tự động hóa theo mức độ rủi ro (Low-risk Auto-reply vs High-risk Agent-assist).
- Quy tắc bảo vệ người tiêu dùng và cam kết dịch vụ (SLA): không để khách hàng bị mắc kẹt trong vòng lặp bot khi yêu cầu gặp nhân viên thật.
- Chính sách bảo mật dữ liệu khách hàng: che giấu (mask) số điện thoại, địa chỉ, số thẻ khi log dữ liệu huấn luyện hoặc gọi API bên ngoài.

## 4. Dữ liệu đầu vào cần chuẩn bị

| Trường dữ liệu | Mô tả & Yêu cầu cụ thể |
| :--- | :--- |
| **Danh sách kênh tiếp nhận & Nền tảng Helpdesk** | Các kênh (Zalo OA, FB, Shopee, Email) và phần mềm đang dùng (Pancake, Haravan, Zendesk, Freshdesk hoặc tự xây). |
| **Bộ phân loại ý định (Intent Taxonomy)** | Danh mục nhóm vấn đề: Hỏi thông tin SP, Tra cứu đơn hàng, Khiếu nại/Hoàn tiền, Hỗ trợ kỹ thuật, Spam. |
| **Kho tri thức FAQ & Chính sách CSKH** | Tài liệu trả lời chuẩn về bảo hành, đổi trả, vận chuyển và các mẫu câu theo giọng văn thương hiệu. |
| **Danh sách từ khóa/tình huống leo thang (Escalation)** | Các trường hợp bắt buộc chuyển ngay cho người thật: khách giận dữ, dọa bóc phốt, yêu cầu bồi thường > ngưỡng, lỗi thanh toán. |

**Mẫu JSON đầu vào (`input.json`):**
```json
{
  "Danh sách kênh tiếp nhận & Nền tảng Helpdesk": "<Các kênh (Zalo OA, FB, Shopee, Email) và phần mề>",
  "Bộ phân loại ý định (Intent Taxonomy)": "<Danh mục nhóm vấn đề: Hỏi thông tin SP, Tra cứu >",
  "Kho tri thức FAQ & Chính sách CSKH": "<Tài liệu trả lời chuẩn về bảo hành, đổi trả, vận>",
  "Danh sách từ khóa/tình huống leo thang (Escalation)": "<Các trường hợp bắt buộc chuyển ngay cho người th>"
}
```

## 5. Quy trình thực hiện chi tiết từng bước

### Bước 1: Hợp nhất luồng tin nhắn đa kênh và gộp ngữ cảnh hội thoại
  - Thu thập tin nhắn từ các kênh qua webhook, gom các tin nhắn ngắn liên tiếp của cùng một khách hàng trong cửa sổ 15-30 giây (debounce) thành một lượt xử lý.
  - Truy vấn nhanh thông tin đơn hàng gần nhất của khách (nếu có SĐT/email) để đính kèm làm ngữ cảnh cho AI.

### Bước 2: Phân loại Intent, Sentiment và đánh giá mức độ rủi ro
  - Gọi LLM trả về JSON gồm: intent, sentiment (Tích cực/Trung tính/Bức xúc), urgency (Thấp/Trung bình/Cao) và risk_level.
  - Tự động gắn tag phân loại lên ticket/hội thoại trong phần mềm CSKH để phục vụ thống kê cuối tuần.

### Bước 3: Định tuyến xử lý theo ma trận Auto-reply vs Human-in-the-loop
  - Nhóm rủi ro thấp (FAQ rõ ràng, tra cứu giờ làm việc, hướng dẫn sử dụng cơ bản) và độ tin cậy cao: AI trả lời trực tiếp kèm tùy chọn 'Gặp nhân viên hỗ trợ'.
  - Nhóm rủi ro cao (khiếu nại, hoàn tiền, khách bức xúc, ngoài phạm vi FAQ): AI chỉ tạo 'Bản nháp gợi ý' (Draft Reply) cho nhân viên CSKH kiểm duyệt, sửa và bấm gửi.

### Bước 4: Thiết lập nút thoát khẩn cấp và quy tắc không hứa hẹn
  - Cài đặt quy tắc cứng: nếu khách nhắn 'gặp nhân viên', 'khiếu nại', hoặc lặp lại cùng câu hỏi 2 lần thì tắt bot ngay trên phiên chat đó và ping nhân viên.
  - Cấm AI tự sinh mã giảm giá, cam kết thời gian hoàn tiền hoặc nhận lỗi pháp lý khi chưa có phê duyệt của con người.

### Bước 5: Đo lường hiệu quả và cải tiến từ bản nháp đã chỉnh sửa
  - Theo dõi tỷ lệ nhân viên giữ nguyên bản nháp của AI so với phải viết lại để phát hiện các chủ đề FAQ còn thiếu hoặc sai.
  - Báo cáo hàng tuần: Thời gian phản hồi đầu tiên (FRT), Tỷ lệ giải quyết tự động hợp lệ và Top 5 lý do khách liên hệ.

## 6. Công thức, Định mức & Quy tắc kiểm soát

- Ma trận quyết định gửi tin: Auto_Send = (Risk == 'Low') AND (Sentiment != 'Angry') AND (Confidence >= 0.85) AND (Grounded_In_FAQ == true).
- Quy tắc Debounce: Gom các tin nhắn rời rạc trong 15-20 giây trước khi gọi AI để tránh trả lời cắt ngang câu chuyện của khách.
- Giới hạn leo thang: Tối đa 2 lượt bot trả lời; nếu khách vẫn chưa hài lòng, bắt buộc chuyển nhân viên (Human Handover).

## 7. Lỗi thường gặp & Checklist nghiệm thu

### Lỗi thực tế cần tránh
- [!] Để AI tự động trả lời 100% mọi tin nhắn kể cả khiếu nại hàng hỏng, khiến khách hàng bức xúc hơn vì câu trả lời máy móc.
- [!] Không gom tin nhắn (debounce) khiến khách gõ 4 câu ngắn liên tiếp bị AI trả lời 4 lần chồng chéo nhau.
- [!] Không có cơ chế tắt bot khi nhân viên đã vào tiếp quản cuộc trò chuyện, dẫn đến người và AI nói đè lên nhau.

### Checklist đầu ra bắt buộc
- [ ] Bảng Intent Taxonomy & Ma trận phân tầng rủi ro (Auto-reply vs Draft-only vs Immediate Escalation).
- [ ] Luồng xử lý JSON phân loại Intent/Sentiment và Debounce tin nhắn.
- [ ] Bộ System Prompt theo đúng giọng văn thương hiệu kèm danh sách điều cấm kỵ.
- [ ] Dashboard/Báo cáo theo dõi tỷ lệ sửa bản nháp và thời gian phản hồi đầu tiên.

## 8. Hướng dẫn Cài đặt & Cấu trúc Kho

### Cài đặt trực tiếp vào dự án / công cụ AI
```bash
git clone https://github.com/vbc-official/aia-omnichannel-cs-ai-triage.git
```

- **Antigravity Plugin:** chép thư mục này vào `%USERPROFILE%\.gemini\config\plugins\aia-omnichannel-cs-ai-triage` (Windows) hoặc `~/.gemini/config/plugins/aia-omnichannel-cs-ai-triage` (macOS/Linux).
- **Standalone Skill (Antigravity / Claude Code / Codex / Cursor / Gemini CLI):** chép `skills/aia-omnichannel-cs-ai-triage/` vào `.agents/skills/aia-omnichannel-cs-ai-triage` hoặc `.claude/skills/aia-omnichannel-cs-ai-triage`.

### Cấu trúc tệp trong Repository
```text
aia-omnichannel-cs-ai-triage/
├── SKILL.md                              # Hướng dẫn chuẩn cho AI Agent (YAML + 6 mục)
├── skills/aia-omnichannel-cs-ai-triage/SKILL.md         # Bản tương thích Plugin/Agents
├── plugin.json                           # Metadata Antigravity Plugin
├── README.md                             # Tài liệu hướng dẫn đầy đủ
└── assets/icon.svg
```

## Giấy phép

MIT License - Copyright (c) 2026 Vietnam Enterprise Community Development Co., Ltd. (VBC).
