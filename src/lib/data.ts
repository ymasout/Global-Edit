import type { MockFile } from "@/app/types";

export const mockFiles: MockFile[] = [
  {
    id: "1",
    name: "Project_Proposal.docx",
    type: "word",
    content:
      "The project will be managed by the marketing team. Our team is dedicated to exceeding expectations and working as a cohesive unit. The success of this team is paramount.",
  },
  {
    id: "2",
    name: "Budget_Q3.xlsx",
    type: "excel",
    content:
      "Marketing expenses for the team are currently over budget. The executive team has requested a full review of all team expenditures for this quarter.",
  },
  {
    id: "3",
    name: "Team_Roles.docx",
    type: "word",
    content:
      "Each team member has a defined role. The 'Blue' team will handle client relations, while the 'Red' team focuses on development. This is a good team.",
  },
  {
    id: "4",
    name: "Competitor_Analysis.xlsx",
    type: "excel",
    content:
      "Our sales team is outperforming the competition. However, the marketing team is facing challenges and needs to regroup. This is not a team effort.",
  },
  {
    id: "5",
    name: "Onboarding_Manual.docx",
    type: "word",
    content:
      "Welcome to the team! We are excited to have you join our team. The company is structured into several team units.",
  },
];
