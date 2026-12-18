import fs from "node:fs";
import path from "node:path";

export interface SkillInputSpec {
  field: string;
  detail: string;
}

export interface WorkflowStepSpec {
  stepTitle: string;
  actions: string[];
}

export interface SkillSpecification {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  language: string;
  inputsRequired: SkillInputSpec[];
  workflowSteps: WorkflowStepSpec[];
  rules: string[];
  pitfalls: string[];
  checklist: string[];
}

export interface ValidationSummary {
  slug: string;
  ready: boolean;
  readinessPercent: number;
  presentFields: string[];
  missingFields: string[];
}

export const SKILL_SPEC: SkillSpecification = {
  "id": "454",
  "slug": "aia-omnichannel-cs-ai-triage",
  "title": "Phân loại và gợi ý trả lời tin nhắn CSKH đa kênh bằng AI có kiểm duyệt",
  "description": "Thiết kế hệ thống tiếp nhận tin nhắn CSKH đa kênh (Zalo OA, Facebook Messenger, Email, Livechat), dùng AI phân loại ý định và mức độ khẩn cấp, tự động trả lời các câu hỏi FAQ an toàn và chuyển cho nhân viên kiểm duyệt (Human-in-the-loop) với các ca nhạy cảm.",
  "category": "AI Agent, Tự động hóa & BI Dữ liệu",
  "language": "vi",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "Danh sách kênh tiếp nhận & Nền tảng Helpdesk",
      "detail": "Các kênh (Zalo OA, FB, Shopee, Email) và phần mềm đang dùng (Pancake, Haravan, Zendesk, Freshdesk hoặc tự xây)."
    },
    {
      "field": "Bộ phân loại ý định (Intent Taxonomy)",
      "detail": "Danh mục nhóm vấn đề: Hỏi thông tin SP, Tra cứu đơn hàng, Khiếu nại/Hoàn tiền, Hỗ trợ kỹ thuật, Spam."
    },
    {
      "field": "Kho tri thức FAQ & Chính sách CSKH",
      "detail": "Tài liệu trả lời chuẩn về bảo hành, đổi trả, vận chuyển và các mẫu câu theo giọng văn thương hiệu."
    },
    {
      "field": "Danh sách từ khóa/tình huống leo thang (Escalation)",
      "detail": "Các trường hợp bắt buộc chuyển ngay cho người thật: khách giận dữ, dọa bóc phốt, yêu cầu bồi thường > ngưỡng, lỗi thanh toán."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Hợp nhất luồng tin nhắn đa kênh và gộp ngữ cảnh hội thoại",
      "actions": [
        "Thu thập tin nhắn từ các kênh qua webhook, gom các tin nhắn ngắn liên tiếp của cùng một khách hàng trong cửa sổ 15-30 giây (debounce) thành một lượt xử lý.",
        "Truy vấn nhanh thông tin đơn hàng gần nhất của khách (nếu có SĐT/email) để đính kèm làm ngữ cảnh cho AI."
      ]
    },
    {
      "stepTitle": "Phân loại Intent, Sentiment và đánh giá mức độ rủi ro",
      "actions": [
        "Gọi LLM trả về JSON gồm: intent, sentiment (Tích cực/Trung tính/Bức xúc), urgency (Thấp/Trung bình/Cao) và risk_level.",
        "Tự động gắn tag phân loại lên ticket/hội thoại trong phần mềm CSKH để phục vụ thống kê cuối tuần."
      ]
    },
    {
      "stepTitle": "Định tuyến xử lý theo ma trận Auto-reply vs Human-in-the-loop",
      "actions": [
        "Nhóm rủi ro thấp (FAQ rõ ràng, tra cứu giờ làm việc, hướng dẫn sử dụng cơ bản) và độ tin cậy cao: AI trả lời trực tiếp kèm tùy chọn 'Gặp nhân viên hỗ trợ'.",
        "Nhóm rủi ro cao (khiếu nại, hoàn tiền, khách bức xúc, ngoài phạm vi FAQ): AI chỉ tạo 'Bản nháp gợi ý' (Draft Reply) cho nhân viên CSKH kiểm duyệt, sửa và bấm gửi."
      ]
    },
    {
      "stepTitle": "Thiết lập nút thoát khẩn cấp và quy tắc không hứa hẹn",
      "actions": [
        "Cài đặt quy tắc cứng: nếu khách nhắn 'gặp nhân viên', 'khiếu nại', hoặc lặp lại cùng câu hỏi 2 lần thì tắt bot ngay trên phiên chat đó và ping nhân viên.",
        "Cấm AI tự sinh mã giảm giá, cam kết thời gian hoàn tiền hoặc nhận lỗi pháp lý khi chưa có phê duyệt của con người."
      ]
    },
    {
      "stepTitle": "Đo lường hiệu quả và cải tiến từ bản nháp đã chỉnh sửa",
      "actions": [
        "Theo dõi tỷ lệ nhân viên giữ nguyên bản nháp của AI so với phải viết lại để phát hiện các chủ đề FAQ còn thiếu hoặc sai.",
        "Báo cáo hàng tuần: Thời gian phản hồi đầu tiên (FRT), Tỷ lệ giải quyết tự động hợp lệ và Top 5 lý do khách liên hệ."
      ]
    }
  ],
  "rules": [
    "Ma trận quyết định gửi tin: Auto_Send = (Risk == 'Low') AND (Sentiment != 'Angry') AND (Confidence >= 0.85) AND (Grounded_In_FAQ == true).",
    "Quy tắc Debounce: Gom các tin nhắn rời rạc trong 15-20 giây trước khi gọi AI để tránh trả lời cắt ngang câu chuyện của khách.",
    "Giới hạn leo thang: Tối đa 2 lượt bot trả lời; nếu khách vẫn chưa hài lòng, bắt buộc chuyển nhân viên (Human Handover)."
  ],
  "pitfalls": [
    "Để AI tự động trả lời 100% mọi tin nhắn kể cả khiếu nại hàng hỏng, khiến khách hàng bức xúc hơn vì câu trả lời máy móc.",
    "Không gom tin nhắn (debounce) khiến khách gõ 4 câu ngắn liên tiếp bị AI trả lời 4 lần chồng chéo nhau.",
    "Không có cơ chế tắt bot khi nhân viên đã vào tiếp quản cuộc trò chuyện, dẫn đến người và AI nói đè lên nhau."
  ],
  "checklist": [
    "Bảng Intent Taxonomy & Ma trận phân tầng rủi ro (Auto-reply vs Draft-only vs Immediate Escalation).",
    "Luồng xử lý JSON phân loại Intent/Sentiment và Debounce tin nhắn.",
    "Bộ System Prompt theo đúng giọng văn thương hiệu kèm danh sách điều cấm kỵ.",
    "Dashboard/Báo cáo theo dõi tỷ lệ sửa bản nháp và thời gian phản hồi đầu tiên."
  ]
};

export function createInputTemplate(): Record<string, string> {
  const template: Record<string, string> = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    template[item.field] = "";
  }
  return template;
}

export function validateSkillInput(payload: Record<string, unknown>): ValidationSummary {
  const presentFields: string[] = [];
  const missingFields: string[] = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const raw = payload[item.field];
    const hasValue = raw !== undefined && raw !== null && String(raw).trim().length > 0;
    if (hasValue) presentFields.push(item.field);
    else missingFields.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const readinessPercent = total > 0 ? Math.round((presentFields.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missingFields.length === 0, readinessPercent, presentFields, missingFields };
}

function runCli(): void {
  const args = process.argv.slice(2);
  if (args.includes("--checklist")) {
    console.log(SKILL_SPEC.checklist.map((item, idx) => `${idx + 1}. [ ] ${item}`).join("\n"));
    return;
  }
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const outPath = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(outPath, JSON.stringify(createInputTemplate(), null, 2) + "\n", "utf8");
    console.log("Wrote template:", outPath);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const parsed = JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")) as Record<string, unknown>;
    const result = validateSkillInput(parsed);
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    inputs: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (process.argv[1] && process.argv[1].endsWith("skill_runner.ts")) {
  runCli();
}
