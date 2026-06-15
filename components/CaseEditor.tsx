"use client";

import { useState } from "react";

const THEMES = [
  "成人吞嚥評估",
  "成人吞嚥治療",
  "成人嗓音評估",
  "成人嗓音治療",
  "成人失語症評估",
  "成人失語症治療",
  "兒童構音評估",
  "兒童構音治療",
  "兒童語言評估",
  "兒童語言治療",
  "兒童吞嚥評估",
  "兒童吞嚥治療"
];

const MEDIA_TYPES = ["圖片", "VFSS", "FEES", "CT", "MRI", "影片", "評估表單"];

export default function CaseEditor() {
  const [title, setTitle] = useState("成人吞嚥評估-OSCE教案01");
  const [theme, setTheme] = useState("成人吞嚥評估");
  const [level, setLevel] = useState("PGY");
  const [mode, setMode] = useState("OSCE");
  const [stationCount, setStationCount] = useState(1);
  const [includeMedia, setIncludeMedia] = useState(false);
  const [mediaTypes, setMediaTypes] = useState<string[]>([]);
  const [teacherNeeds, setTeacherNeeds] = useState("");
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  function toggleMediaType(type: string) {
    setMediaTypes(prev =>
      prev.includes(type) ? prev.filter(x => x !== type) : [...prev, type]
    );
  }

  async function generateCase() {
    setLoading(true);
    setResult(null);

    const res = await fetch("/api/osce/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        theme,
        level,
        mode,
        stationCount,
        includeMedia,
        mediaTypes,
        teacherNeeds
      })
    });

    const data = await res.json();
    setResult(data);
    setLoading(false);
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 p-6">
      <section className="rounded-2xl border p-6 bg-white">
        <h2 className="text-2xl font-bold mb-4">教案設定</h2>

        <label className="block font-semibold mb-1">教案名稱</label>
        <input className="w-full border rounded-xl p-3 mb-4" value={title} onChange={e => setTitle(e.target.value)} />

        <label className="block font-semibold mb-1">主題</label>
        <select className="w-full border rounded-xl p-3 mb-4" value={theme} onChange={e => setTheme(e.target.value)}>
          {THEMES.map(t => <option key={t}>{t}</option>)}
        </select>

        <label className="block font-semibold mb-1">學員程度</label>
        <div className="flex gap-3 mb-4">
          {["UGY", "PGY", "新進治療師", "ST學生"].map(x => (
            <button
              key={x}
              onClick={() => setLevel(x)}
              className={`flex-1 rounded-xl p-3 border ${level === x ? "bg-teal-700 text-white" : "bg-white"}`}
            >
              {x}
            </button>
          ))}
        </div>

        <label className="block font-semibold mb-1">評核模式</label>
        <select className="w-full border rounded-xl p-3 mb-4" value={mode} onChange={e => setMode(e.target.value)}>
          {["OSCE", "Mini-CEX", "DOPS", "CbD"].map(x => <option key={x}>{x}</option>)}
        </select>

        <label className="block font-semibold mb-1">AI生成題目數量</label>
        <select
          className="w-full border rounded-xl p-3 mb-4"
          value={stationCount}
          onChange={e => setStationCount(Number(e.target.value))}
        >
          {[1, 3, 5, 10, 20].map(n => <option key={n} value={n}>{n}題</option>)}
        </select>

        <label className="flex items-center gap-2 font-semibold mb-3">
          <input type="checkbox" checked={includeMedia} onChange={e => setIncludeMedia(e.target.checked)} />
          需要影像或圖片素材
        </label>

        {includeMedia && (
          <div className="flex flex-wrap gap-2 mb-4">
            {MEDIA_TYPES.map(type => (
              <button
                key={type}
                onClick={() => toggleMediaType(type)}
                className={`rounded-full border px-4 py-2 ${mediaTypes.includes(type) ? "bg-teal-700 text-white" : "bg-white"}`}
              >
                {type}
              </button>
            ))}
          </div>
        )}

        <label className="block font-semibold mb-1">教師需求</label>
        <textarea
          className="w-full border rounded-xl p-3 mb-4 h-28"
          placeholder="例如：希望加入紅旗辨識、吞嚥安全、家屬衛教、VFSS判讀..."
          value={teacherNeeds}
          onChange={e => setTeacherNeeds(e.target.value)}
        />

        <button
          onClick={generateCase}
          disabled={loading}
          className="rounded-xl bg-emerald-600 text-white px-6 py-3 font-bold"
        >
          {loading ? "AI生成中..." : "生成OSCE教案"}
        </button>
      </section>

      <section className="rounded-2xl border p-6 bg-white">
        <h2 className="text-2xl font-bold mb-4">生成結果</h2>
        {!result && <p className="text-gray-500">尚未生成教案。</p>}
        {result && (
          <pre className="bg-slate-950 text-white rounded-xl p-4 overflow-auto max-h-[720px] text-sm">
            {JSON.stringify(result, null, 2)}
          </pre>
        )}
      </section>
    </div>
  );
}
