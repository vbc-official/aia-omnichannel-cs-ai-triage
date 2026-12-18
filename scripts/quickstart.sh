#!/usr/bin/env bash
set -euo pipefail

SKILL_ID="454"
SKILL_SLUG="aia-omnichannel-cs-ai-triage"
REPO_URL="https://github.com/vbc-official/aia-omnichannel-cs-ai-triage.git"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

show_help() {
  cat <<EOF
Usage: bash scripts/quickstart.sh [--info | --inputs | --checklist | --template FILE | --validate FILE | --install DIR]
Skill: [${SKILL_ID}] ${SKILL_SLUG}
EOF
}

show_info() {
  printf 'Skill ID: %s\n' "${SKILL_ID}"
  printf 'Slug:     %s\n' "${SKILL_SLUG}"
  printf 'Repo:     %s\n' "${REPO_URL}"
}

show_inputs() {
  printf 'Required inputs for %s:\n' "${SKILL_SLUG}"
  printf '  - %s: %s\n' "Danh sách kênh tiếp nhận & Nền tảng Helpdesk" "Các kênh (Zalo OA, FB, Shopee, Email) và phần mềm đang dùng (Pancake, Haravan, Zendesk, Freshdesk hoặc tự xây)."
  printf '  - %s: %s\n' "Bộ phân loại ý định (Intent Taxonomy)" "Danh mục nhóm vấn đề: Hỏi thông tin SP, Tra cứu đơn hàng, Khiếu nại/Hoàn tiền, Hỗ trợ kỹ thuật, Spam."
  printf '  - %s: %s\n' "Kho tri thức FAQ & Chính sách CSKH" "Tài liệu trả lời chuẩn về bảo hành, đổi trả, vận chuyển và các mẫu câu theo giọng văn thương hiệu."
  printf '  - %s: %s\n' "Danh sách từ khóa/tình huống leo thang (Escalation)" "Các trường hợp bắt buộc chuyển ngay cho người thật: khách giận dữ, dọa bóc phốt, yêu cầu bồi thường > ngưỡng, lỗi thanh toán."
}

show_checklist() {
  printf 'Verification checklist for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. [ ] Bảng Intent Taxonomy & Ma trận phân tầng rủi ro (Auto-reply vs Draft-only vs Immediate Escalation)."
  printf '%s\n' "2. [ ] Luồng xử lý JSON phân loại Intent/Sentiment và Debounce tin nhắn."
  printf '%s\n' "3. [ ] Bộ System Prompt theo đúng giọng văn thương hiệu kèm danh sách điều cấm kỵ."
  printf '%s\n' "4. [ ] Dashboard/Báo cáo theo dõi tỷ lệ sửa bản nháp và thời gian phản hồi đầu tiên."
}

MODE="${1:---info}"
case "${MODE}" in
  --help|-h) show_help ;;
  --info) show_info ;;
  --inputs) show_inputs ;;
  --checklist) show_checklist ;;
  --playbook)
    printf 'Workflow Playbook for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. Hợp nhất luồng tin nhắn đa kênh và gộp ngữ cảnh hội thoại"
  printf '   - %s\n' "Thu thập tin nhắn từ các kênh qua webhook, gom các tin nhắn ngắn liên tiếp của cùng một khách hàng trong cửa sổ 15-30 giây (debounce) thành một lượt xử lý."
  printf '   - %s\n' "Truy vấn nhanh thông tin đơn hàng gần nhất của khách (nếu có SĐT/email) để đính kèm làm ngữ cảnh cho AI."
  printf '%s\n' "2. Phân loại Intent, Sentiment và đánh giá mức độ rủi ro"
  printf '   - %s\n' "Gọi LLM trả về JSON gồm: intent, sentiment (Tích cực/Trung tính/Bức xúc), urgency (Thấp/Trung bình/Cao) và risk_level."
  printf '   - %s\n' "Tự động gắn tag phân loại lên ticket/hội thoại trong phần mềm CSKH để phục vụ thống kê cuối tuần."
  printf '%s\n' "3. Định tuyến xử lý theo ma trận Auto-reply vs Human-in-the-loop"
  printf '   - %s\n' "Nhóm rủi ro thấp (FAQ rõ ràng, tra cứu giờ làm việc, hướng dẫn sử dụng cơ bản) và độ tin cậy cao: AI trả lời trực tiếp kèm tùy chọn 'Gặp nhân viên hỗ trợ'."
  printf '   - %s\n' "Nhóm rủi ro cao (khiếu nại, hoàn tiền, khách bức xúc, ngoài phạm vi FAQ): AI chỉ tạo 'Bản nháp gợi ý' (Draft Reply) cho nhân viên CSKH kiểm duyệt, sửa và bấm gửi."
  printf '%s\n' "4. Thiết lập nút thoát khẩn cấp và quy tắc không hứa hẹn"
  printf '   - %s\n' "Cài đặt quy tắc cứng: nếu khách nhắn 'gặp nhân viên', 'khiếu nại', hoặc lặp lại cùng câu hỏi 2 lần thì tắt bot ngay trên phiên chat đó và ping nhân viên."
  printf '   - %s\n' "Cấm AI tự sinh mã giảm giá, cam kết thời gian hoàn tiền hoặc nhận lỗi pháp lý khi chưa có phê duyệt của con người."
  printf '%s\n' "5. Đo lường hiệu quả và cải tiến từ bản nháp đã chỉnh sửa"
  printf '   - %s\n' "Theo dõi tỷ lệ nhân viên giữ nguyên bản nháp của AI so với phải viết lại để phát hiện các chủ đề FAQ còn thiếu hoặc sai."
  printf '   - %s\n' "Báo cáo hàng tuần: Thời gian phản hồi đầu tiên (FRT), Tỷ lệ giải quyết tự động hợp lệ và Top 5 lý do khách liên hệ."
    printf '\nRules & Guardrails:\n'
  printf '  * %s\n' "Ma trận quyết định gửi tin: Auto_Send = (Risk == 'Low') AND (Sentiment != 'Angry') AND (Confidence >= 0.85) AND (Grounded_In_FAQ == true)."
  printf '  * %s\n' "Quy tắc Debounce: Gom các tin nhắn rời rạc trong 15-20 giây trước khi gọi AI để tránh trả lời cắt ngang câu chuyện của khách."
  printf '  * %s\n' "Giới hạn leo thang: Tối đa 2 lượt bot trả lời; nếu khách vẫn chưa hài lòng, bắt buộc chuyển nhân viên (Human Handover)."
    ;;
  --template)
    OUT_FILE="${2:-input-template.json}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --template "${OUT_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --template "${OUT_FILE}"; fi
    ;;
  --validate)
    IN_FILE="${2:?Missing input JSON file path}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --validate "${IN_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --validate "${IN_FILE}"; fi
    ;;
  --install)
    TARGET_DIR="${2:-.agents/skills/${SKILL_SLUG}}"
    git clone "${REPO_URL}" "${TARGET_DIR}"
    ;;
  *)
    show_help
    exit 1
    ;;
esac
