import type { MockFile } from "@/app/types";

export const mockFiles: MockFile[] = [
  {
    id: "1",
    name: "Project Proposal.docx",
    type: "word",
    content:
      "This project will be managed by the marketing team. Our team is dedicated to exceeding expectations and working as a cohesive unit. The success of this team is critical.",
  },
  {
    id: "2",
    name: "Q3 Budget.xlsx",
    type: "excel",
    content:
      "The marketing expenses for the team are currently over budget. The executive team has requested a full review of all team spending for this quarter.",
  },
  {
    id: "3",
    name: "Team Roles.docx",
    type: "word",
    content:
      "Each team member has a defined role. The 'Blue team' will handle client relations, while the 'Red team' will focus on development. This is an excellent team.",
  },
  {
    id: "4",
    name: "Competitor Analysis.xlsx",
    type: "excel",
    content:
      "Our sales team is outperforming the competition. However, the marketing team is facing challenges and needs to regroup. This is not a team effort.",
  },
  {
    id: "5",
    name: "Onboarding Manual.docx",
    type: "word",
    content:
      "Welcome to the team! We are excited to have you join our team. The company is structured into several team units.",
  },
];
