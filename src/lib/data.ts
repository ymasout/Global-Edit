import type { MockFile } from "@/app/types";

export const mockFiles: MockFile[] = [
  {
    id: "1",
    name: "项目提案.docx",
    type: "word",
    content: "这是一个关于新项目的提案。我们团队计划在本季度完成。我们的团队非常优秀。",
    folder: "projectAlpha",
  },
  {
    id: "2",
    name: "会议纪要.docx",
    type: "word",
    content: "今天团队会议的纪要。讨论了团队的下一步计划。",
    folder: "projectAlpha",
  },
  {
    id: "3",
    name: "财务报告.xlsx",
    type: "excel",
    content: "这是第一季度的财务报告。整个团队的努力得到了回报。",
    folder: "general",
  },
  {
    id: "4",
    name: "技术文档.docx",
    type: "word",
    content: "技术实现细节。steam-team. a team of engineers.",
    folder: "general",
  },
];
