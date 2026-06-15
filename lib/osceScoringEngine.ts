export type ChecklistJudgement = "complete" | "partial" | "missing";

export interface ChecklistItem {
  id: string;
  domain: string;
  item: string;
  weight: number;
  score0: string;
  score1: string;
  score2: string;
}

export interface ItemScore {
  id: string;
  domain: string;
  item: string;
  judgement: ChecklistJudgement;
  rawScore: 0 | 1 | 2;
  weightedScore: number;
  evidence: string;
  feedback: string;
}

export interface ScoreResult {
  totalScore: number;
  epaLevel: string;
  domainScores: {
    name: string;
    score: number;
    comment: string;
  }[];
  itemScores: ItemScore[];
  strengths: string[];
  improvements: string[];
  ilp: string;
}

export function calculateScore(itemScores: ItemScore[], checklist: ChecklistItem[]): number {
  const totalWeight = checklist.reduce((sum, item) => sum + (item.weight || 1), 0);
  if (totalWeight === 0) return 0;

  const score = itemScores.reduce((sum, item) => {
    const matched = checklist.find(c => c.id === item.id);
    const weight = matched?.weight || 1;
    return sum + (item.rawScore / 2) * weight;
  }, 0);

  return Math.round((score / totalWeight) * 100);
}

export function mapScoreToEPALevel(score: number): string {
  if (score >= 90) return "Level 4：可獨立執行";
  if (score >= 80) return "Level 3b：可在低度監督下執行";
  if (score >= 70) return "Level 3a：可在中度監督下執行";
  if (score >= 60) return "Level 2：可在直接監督下執行";
  return "Level 1：僅能觀察或需密集指導";
}

export function buildScoringPrompt(params: {
  theme: string;
  level: string;
  studentTranscript: string;
  checklist: ChecklistItem[];
}) {
  return `
你是OSCE考官。請注意：不得直接憑印象給總分。
你必須先依Checklist逐項判定，再輸出JSON。

【主題】
${params.theme}

【學員程度】
${params.level}

【學生互動紀錄】
${params.studentTranscript}

【Checklist】
${JSON.stringify(params.checklist, null, 2)}

【評分規則】
1. 每項只能判定為 complete、partial、missing。
2. complete = 2分，partial = 1分，missing = 0分。
3. 必須提供 evidence，引用學生實際表現。
4. 不可因學生語氣好就提高專業項目分數。
5. 病人安全項目若缺漏，必須明確列入 improvements。
6. 僅輸出合法JSON，不要Markdown。

【輸出JSON格式】
{
  "itemScores": [
    {
      "id": "C01",
      "domain": "string",
      "item": "string",
      "judgement": "complete/partial/missing",
      "rawScore": 0,
      "weightedScore": 0,
      "evidence": "string",
      "feedback": "string"
    }
  ],
  "domainScores": [
    {
      "name": "病史詢問",
      "score": 0,
      "comment": "string"
    }
  ],
  "strengths": ["string"],
  "improvements": ["string"],
  "ilp": "string"
}
`;
}
