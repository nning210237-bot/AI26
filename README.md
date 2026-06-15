# TeachFlow AI OSCE 調整版程式

這包程式主要修正：
1. AI評分不再直接憑感覺給分，而是先依 Checklist 逐項判定，再加權計算。
2. 介面文字改為中文。
3. 可選擇 AI 生成題目數量。
4. Case 支援附件素材欄位，例如圖片、VFSS、FEES、CT、MRI、影片連結。
5. Prompt 改為後端 Prompt Engine，不建議直接顯示給一般使用者。
6. AI輸出固定 JSON，避免內容不符合期待。

建議放置位置：
- lib/oscePromptEngine.ts
- lib/osceScoringEngine.ts
- app/api/osce/generate/route.ts
- app/api/osce/score/route.ts
- components/CaseEditor.tsx
- components/AIScorePanel.tsx
