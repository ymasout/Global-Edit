import type { MockFile } from "@/app/types";

export const mockFiles: MockFile[] = [
  {
    id: "1",
    name: "项目提案.docx",
    type: "word",
    content:
      "该项目将由市场营销团队管理。我们的团队致力于超越期望，作为一个有凝聚力的单位工作。这个团队的成功至关重要。",
  },
  {
    id: "2",
    name: "第三季度预算.xlsx",
    type: "excel",
    content:
      "团队的市场营销费用目前超出预算。执行团队已要求对本季度所有团队支出进行全面审查。",
  },
  {
    id: "3",
    name: "团队角色.docx",
    type: "word",
    content:
      "每个团队成员都有明确的角色。“蓝队”将处理客户关系，而“红队”则专注于开发。这是一个优秀的团队。",
  },
  {
    id: "4",
    name: "竞争对手分析.xlsx",
    type: "excel",
    content:
      "我们的销售团队表现优于竞争对手。然而，市场营销团队正面临挑战，需要重新组合。这不是一个团队的努力。",
  },
  {
    id: "5",
    name: "入职手册.docx",
    type: "word",
    content:
      "欢迎加入团队！我们很高兴您能加入我们的团队。公司由几个团队单位组成。",
  },
];
