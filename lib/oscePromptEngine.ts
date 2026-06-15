export type OSCELevel = "UGY" | "PGY" | "新進治療師" | "ST學生";
export type OSCEMode = "OSCE" | "Mini-CEX" | "DOPS" | "CbD";

export interface OSCEGenerateInput {
  title: string;
  theme: string;
  level: OSCELevel;
  mode: OSCEMode;
  stationCount: number;
  durationMinutes?: number;
  readingMinutes?: number;
  includeMedia?: boolean;
  mediaTypes?: string[];
  teacherNeeds?: string;
}

export function buildOSCEGenerationPrompt(input: OSCEGenerateInput) {
  return `
你不是一般聊天AI，而是台灣醫學中心OSCE命題委員會。
請依據CBME、EPA與OSCE Blueprint，產出可直接用於語言治療教學平台的JSON資料。

【重要規則】
1. 不要輸出Markdown。
2. 不要輸出說明文字。
3. 只能輸出合法JSON。
4. 所有內容必須繁體中文。
5. 必須依照指定題數產生 ${input.stationCount} 站。
6. 每站都必須包含 Blueprint、Case、SP、Opening Line、Checklist、Global Rating、Standard Answer。
7. Checklist 必須可評分，且每項包含 0/1/2 分標準。
8. SP回答需遵守：沒問不要主動講，追問才補充。
9. 若需要圖片或影像，請產生 mediaSuggestions，不要假造真實影像網址。
10. 輸出前自行檢查姓名、年齡、病史、SP回答、Checklist、標準答案是否一致。

【使用者設定】
教案名稱：${input.title}
主題：${input.theme}
學員程度：${input.level}
評核模式：${input.mode}
題數：${input.stationCount}
總測驗時間：${input.durationMinutes ?? 15} 分鐘
讀題時間：${input.readingMinutes ?? 2} 分鐘
是否包含影像素材：${input.includeMedia ? "是" : "否"}
影像素材類型：${input.mediaTypes?.join("、") || "無"}
教師需求：${input.teacherNeeds || "無"}

【請輸出以下JSON格式】
{
  "courseTitle": "string",
  "theme": "string",
  "level": "string",
  "mode": "string",
  "stations": [
    {
      "stationTitle": "string",
      "blueprint": {
        "knowledge": ["string"],
        "skill": ["string"],
        "attitude": ["string"],
        "communication": ["string"],
        "clinicalReasoning": ["string"],
        "patientSafety": ["string"],
        "epa": "string",
        "cbmeCompetencies": ["string"],
        "passingScore": 70
      },
      "case": {
        "name": "string",
        "age": 0,
        "sex": "string",
        "birthday": "string",
        "education": "string",
        "occupation": "string",
        "maritalStatus": "string",
        "chiefComplaint": "string",
        "presentIllness": "string",
        "pastHistory": "string",
        "medicationHistory": "string",
        "familyHistory": "string",
        "lifeStyle": "string",
        "psychologicalStatus": "string",
        "functionalLimitations": "string",
        "icf": {
          "bodyFunctions": ["string"],
          "activities": ["string"],
          "participation": ["string"],
          "environmentalFactors": ["string"],
          "personalFactors": ["string"]
        }
      },
      "openingLine": "string",
      "spSetting": {
        "personality": "string",
        "emotion": "string",
        "speechStyle": "string",
        "bodyLanguage": "string",
        "responseRules": ["沒問不要主動回答", "追問才補充", "不主動提示答案"]
      },
      "spScript": [
        {
          "section": "string",
          "therapistQuestion": "string",
          "spAnswer": "string"
        }
      ],
      "osceFlow": [
        {
          "minutes": 0,
          "task": "string"
        }
      ],
      "checklist": [
        {
          "id": "C01",
          "domain": "string",
          "item": "string",
          "weight": 0,
          "score0": "未完成標準",
          "score1": "部分完成標準",
          "score2": "完整完成標準",
          "purpose": "string",
          "deductionReason": "string"
        }
      ],
      "globalRating": [
        {
          "domain": "醫病溝通",
          "level1": "string",
          "level3": "string",
          "level5": "string"
        }
      ],
      "standardAnswer": {
        "bestPractice": ["string"],
        "bestQuestions": ["string"],
        "bestExplanation": ["string"],
        "bestEducation": ["string"],
        "bestSuggestions": ["string"]
      },
      "commonMistakes": ["string"],
      "debrief": {
        "learningPoints": ["string"],
        "reflectionQuestions": ["string"],
        "teacherDiscussion": ["string"]
      },
      "mediaSuggestions": [
        {
          "type": "VFSS/FEES/圖片/影片/表單",
          "purpose": "string",
          "description": "string"
        }
      ]
    }
  ],
  "consistencyCheck": {
    "nameConsistent": true,
    "ageConsistent": true,
    "historyConsistent": true,
    "checklistAligned": true,
    "standardAnswerAligned": true
  }
}
`;
}
