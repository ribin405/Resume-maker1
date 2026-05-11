// import { formData } from "./state.js";
// import { generateCV } from "./render.js";
 
// // ── AI Enhancement ──────────────────────────────────────────────────────────
 
// export async function enhanceWithAI() {
//   const btn = document.getElementById("enhanceBtn");
//   const status = document.getElementById("aiStatus");
 
//   btn.disabled = true;
//   btn.textContent = "✨ Enhancing…";
//   status.textContent = "Claude is polishing your CV…";
//   status.className = "ai-status loading";
 
//   const prompt = buildPrompt();
 
//   try {
//     const response = await fetch("https://api.anthropic.com/v1/messages", {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({
//         model: "claude-sonnet-4-20250514",
//         max_tokens: 1000,
//         messages: [{ role: "user", content: prompt }]
//       })
//     });
 
//     const data = await response.json();
//     const raw = data.content?.map(b => b.text || "").join("") || "";
 
//     // Strip possible ```json fences
//     const clean = raw.replace(/```json|```/g, "").trim();
//     const enhanced = JSON.parse(clean);
 
//     applyEnhancements(enhanced);
 
//     status.textContent = "✅ CV enhanced! Scroll down to see the changes.";
//     status.className = "ai-status success";
//   } catch (err) {
//     console.error("AI enhancement error:", err);
//     status.textContent = "❌ Enhancement failed. Check your connection and try again.";
//     status.className = "ai-status error";
//   } finally {
//     btn.disabled = false;
//     btn.textContent = "✨ Enhance with AI";
//   }
// }
 
// function buildPrompt() {
//   return `You are a professional CV writer. Analyse the candidate's CV data below and return ONLY a JSON object (no markdown, no extra text) with these four keys:
 
// {
//   "summary": "<rewritten professional summary — 3–4 punchy sentences, confident tone>",
//   "experiences": [
//     {
//       "index": 0,
//       "description": "<improved description — achievement-focused, start verbs, quantify where possible>"
//     }
//   ],
//   "suggestedSkills": ["skill1", "skill2", "skill3"],
//   "note": "<one short coaching tip for this candidate>"
// }
 
// Rules:
// - Keep suggestedSkills to 3–5 skills genuinely missing from their profile based on their experience and role.
// - Do NOT invent job titles, companies, or dates.
// - experiences array must have one entry per experience in the input, with the same index.
// - Return valid JSON only.
 
// Candidate CV Data:
// Name: ${formData.name}
// Summary: ${formData.summary || "(none provided)"}
// Skills: ${formData.skills || "(none provided)"}
 
// Experiences:
// ${formData.experiences.map((e, i) => `[${i}] ${e.role} at ${e.company} (${e.from}–${e.to}): ${e.description || "(no description)"}`).join("\n")}
 
// Education:
// ${formData.educationEntries.map(e => `${e.level} — ${e.course} from ${e.institution} (${e.year})`).join("\n")}
 
// Projects:
// ${formData.projects.map(p => `${p.title}: ${p.description}`).join("\n")}`;
// }
 
// function applyEnhancements(enhanced) {
//   // Rewrite summary
//   if (enhanced.summary) {
//     formData.summary = enhanced.summary;
//   }
 
//   // Improve experience descriptions
//   if (Array.isArray(enhanced.experiences)) {
//     enhanced.experiences.forEach(({ index, description }) => {
//       if (formData.experiences[index] && description) {
//         formData.experiences[index].description = description;
//       }
//     });
//   }
 
//   // Append suggested skills (avoid duplicates)
//   if (Array.isArray(enhanced.suggestedSkills) && enhanced.suggestedSkills.length) {
//     const existing = formData.skills.toLowerCase();
//     const newSkills = enhanced.suggestedSkills.filter(
//       s => !existing.includes(s.toLowerCase())
//     );
//     if (newSkills.length) {
//       formData.skills = formData.skills
//         ? `${formData.skills}, ${newSkills.join(", ")}`
//         : newSkills.join(", ");
//     }
//   }
 
//   // Show coaching tip if present
//   if (enhanced.note) {
//     const tipEl = document.getElementById("aiTip");
//     if (tipEl) {
//       tipEl.textContent = `💡 ${enhanced.note}`;
//       tipEl.style.display = "block";
//     }
//   }
 
//   // Re-render the CV preview with updated data
//   const preview = document.getElementById("cvPreview");
//   if (preview) preview.innerHTML = generateCV();
// }
 
// // ── PDF Download ─────────────────────────────────────────────────────────────
 
// export async function downloadPDF() {
//   const btn = document.getElementById("downloadBtn");
//   btn.disabled = true;
//   btn.textContent = "Generating PDF…";
 
//   try {
//     // Dynamically load jsPDF + html2canvas from CDN
//     await loadScript("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js");
//     await loadScript("https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js");
 
//     const { jsPDF } = window.jspdf;
//     const cvEl = document.getElementById("cvPreview");
 
//     const canvas = await html2canvas(cvEl, {
//       scale: 2,
//       useCORS: true,
//       backgroundColor: "#ffffff"
//     });
 
//     const imgData = canvas.toDataURL("image/png");
//     const pdf = new jsPDF("p", "mm", "a4");
 
//     const pageWidth = pdf.internal.pageSize.getWidth();
//     const pageHeight = pdf.internal.pageSize.getHeight();
//     const imgWidth = pageWidth;
//     const imgHeight = (canvas.height * imgWidth) / canvas.width;
 
//     // Handle multi-page CVs
//     let y = 0;
//     while (y < imgHeight) {
//       if (y > 0) pdf.addPage();
//       pdf.addImage(imgData, "PNG", 0, -y, imgWidth, imgHeight);
//       y += pageHeight;
//     }
 
//     const filename = `${formData.name.replace(/\s+/g, "_") || "CV"}_CV.pdf`;
//     pdf.save(filename);
//   } catch (err) {
//     console.error("PDF generation error:", err);
//     alert("PDF generation failed. Try the Print option instead.");
//   } finally {
//     btn.disabled = false;
//     btn.textContent = "⬇ Download PDF";
//   }
// }
 
// // ── Print ────────────────────────────────────────────────────────────────────
 
// export function printCV() {
//   const cvHTML = document.getElementById("cvPreview").innerHTML;
//   const win = window.open("", "_blank");
 
//   win.document.write(`
//     <!DOCTYPE html>
//     <html lang="en">
//     <head>
//       <meta charset="UTF-8">
//       <title>${formData.name || "CV"} — CV</title>
//       <style>
//         * { margin: 0; padding: 0; box-sizing: border-box; }
//         body {
//           font-family: "Segoe UI", Arial, sans-serif;
//           font-size: 13px;
//           color: #111827;
//           padding: 32px 40px;
//           line-height: 1.6;
//         }
//         h1 { font-size: 26px; margin-bottom: 4px; }
//         h2 {
//           font-size: 13px;
//           font-weight: 800;
//           text-transform: uppercase;
//           letter-spacing: 0.08em;
//           color: #2563eb;
//           margin-top: 18px;
//           margin-bottom: 8px;
//           padding-bottom: 4px;
//           border-bottom: 1.5px solid #dbe3ef;
//         }
//         p { margin-bottom: 6px; color: #374151; }
//         a { color: #2563eb; text-decoration: none; }
//         strong { color: #111827; }
//         @media print {
//           body { padding: 20px 28px; }
//           a { color: #2563eb; }
//         }
//       </style>
//     </head>
//     <body>${cvHTML}</body>
//     </html>
//   `);
 
//   win.document.close();
//   win.focus();
//   setTimeout(() => { win.print(); win.close(); }, 500);
// }
 
// // ── Helper ───────────────────────────────────────────────────────────────────
 
// function loadScript(src) {
//   return new Promise((resolve, reject) => {
//     if (document.querySelector(`script[src="${src}"]`)) return resolve();
//     const s = document.createElement("script");
//     s.src = src;
//     s.onload = resolve;
//     s.onerror = () => reject(new Error(`Failed to load: ${src}`));
//     document.head.appendChild(s);
//   });
// }

import { formData } from "./state.js";
import { generateCV } from "./render.js";

// ── AI Enhancement (Gemini) ──────────────────────────────────────────────────

const GEMINI_API_KEY = "AIzaSyASPtFbvVWWpjiVuk4uBUGrFkKNwgEyWSE";
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`;

export async function enhanceWithAI() {
  const btn = document.getElementById("enhanceBtn");
  const status = document.getElementById("aiStatus");

  btn.disabled = true;
  btn.textContent = "✨ Enhancing…";
  status.textContent = "Gemini is polishing your CV…";
  status.className = "ai-status loading";

  const prompt = buildPrompt();

  try {
    const response = await fetch(GEMINI_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.7, maxOutputTokens: 1000 }
      })
    });

    const data = await response.json();

    // Extract text from Gemini response structure
    const raw = data.candidates?.[0]?.content?.parts?.[0]?.text || "";

    // Strip possible ```json fences
    const clean = raw.replace(/```json|```/g, "").trim();
    const enhanced = JSON.parse(clean);

    applyEnhancements(enhanced);

    status.textContent = "✅ CV enhanced! Scroll down to see the changes.";
    status.className = "ai-status success";
  } catch (err) {
    console.error("AI enhancement error:", err);
    status.textContent = "❌ Enhancement failed. Check your connection and try again.";
    status.className = "ai-status error";
  } finally {
    btn.disabled = false;
    btn.textContent = "✨ Enhance with AI";
  }
}

function buildPrompt() {
  return `You are a professional CV writer. Analyse the candidate's CV data below and return ONLY a JSON object (no markdown, no extra text) with these four keys:

{
  "summary": "<rewritten professional summary — 3–4 punchy sentences, confident tone>",
  "experiences": [
    {
      "index": 0,
      "description": "<improved description — achievement-focused, start with action verbs, quantify where possible>"
    }
  ],
  "suggestedSkills": ["skill1", "skill2", "skill3"],
  "note": "<one short coaching tip for this candidate>"
}

Rules:
- Keep suggestedSkills to 3–5 skills genuinely missing from their profile based on their experience and role.
- Do NOT invent job titles, companies, or dates.
- experiences array must have one entry per experience in the input, with the same index.
- Return valid JSON only. No markdown. No extra text.

Candidate CV Data:
Name: ${formData.name}
Summary: ${formData.summary || "(none provided)"}
Skills: ${formData.skills || "(none provided)"}

Experiences:
${formData.experiences.map((e, i) => `[${i}] ${e.role} at ${e.company} (${e.from}–${e.to}): ${e.description || "(no description)"}`).join("\n")}

Education:
${formData.educationEntries.map(e => `${e.level} — ${e.course} from ${e.institution} (${e.year})`).join("\n")}

Projects:
${formData.projects.map(p => `${p.title}: ${p.description}`).join("\n")}`;
}

function applyEnhancements(enhanced) {
  // Rewrite summary
  if (enhanced.summary) {
    formData.summary = enhanced.summary;
  }

  // Improve experience descriptions
  if (Array.isArray(enhanced.experiences)) {
    enhanced.experiences.forEach(({ index, description }) => {
      if (formData.experiences[index] && description) {
        formData.experiences[index].description = description;
      }
    });
  }

  // Append suggested skills (avoid duplicates)
  if (Array.isArray(enhanced.suggestedSkills) && enhanced.suggestedSkills.length) {
    const existing = formData.skills.toLowerCase();
    const newSkills = enhanced.suggestedSkills.filter(
      s => !existing.includes(s.toLowerCase())
    );
    if (newSkills.length) {
      formData.skills = formData.skills
        ? `${formData.skills}, ${newSkills.join(", ")}`
        : newSkills.join(", ");
    }
  }

  // Show coaching tip if present
  if (enhanced.note) {
    const tipEl = document.getElementById("aiTip");
    if (tipEl) {
      tipEl.textContent = `💡 ${enhanced.note}`;
      tipEl.style.display = "block";
    }
  }

  // Re-render the CV preview with updated data
  const preview = document.getElementById("cvPreview");
  if (preview) preview.innerHTML = generateCV();
}

// ── PDF Download ─────────────────────────────────────────────────────────────

export async function downloadPDF() {
  const btn = document.getElementById("downloadBtn");
  btn.disabled = true;
  btn.textContent = "Generating PDF…";

  try {
    await loadScript("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js");
    await loadScript("https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js");

    const { jsPDF } = window.jspdf;
    const cvEl = document.getElementById("cvPreview");

    const canvas = await html2canvas(cvEl, {
      scale: 2,
      useCORS: true,
      backgroundColor: "#ffffff"
    });

    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "mm", "a4");

    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const imgWidth = pageWidth;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    let y = 0;
    while (y < imgHeight) {
      if (y > 0) pdf.addPage();
      pdf.addImage(imgData, "PNG", 0, -y, imgWidth, imgHeight);
      y += pageHeight;
    }

    const filename = `${formData.name.replace(/\s+/g, "_") || "CV"}_CV.pdf`;
    pdf.save(filename);
  } catch (err) {
    console.error("PDF generation error:", err);
    alert("PDF generation failed. Try the Print option instead.");
  } finally {
    btn.disabled = false;
    btn.textContent = "⬇ Download PDF";
  }
}

// ── Print ────────────────────────────────────────────────────────────────────

export function printCV() {
  const cvHTML = document.getElementById("cvPreview").innerHTML;
  const win = window.open("", "_blank");

  win.document.write(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <title>${formData.name || "CV"} — CV</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
          font-family: "Segoe UI", Arial, sans-serif;
          font-size: 13px;
          color: #111827;
          padding: 32px 40px;
          line-height: 1.6;
        }
        h1 { font-size: 26px; margin-bottom: 4px; }
        h2 {
          font-size: 13px;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: #2563eb;
          margin-top: 18px;
          margin-bottom: 8px;
          padding-bottom: 4px;
          border-bottom: 1.5px solid #dbe3ef;
        }
        p { margin-bottom: 6px; color: #374151; }
        a { color: #2563eb; text-decoration: none; }
        strong { color: #111827; }
        @media print {
          body { padding: 20px 28px; }
        }
      </style>
    </head>
    <body>${cvHTML}</body>
    </html>
  `);

  win.document.close();
  win.focus();
  setTimeout(() => { win.print(); win.close(); }, 500);
}

// ── Helper ───────────────────────────────────────────────────────────────────

function loadScript(src) {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) return resolve();
    const s = document.createElement("script");
    s.src = src;
    s.onload = resolve;
    s.onerror = () => reject(new Error(`Failed to load: ${src}`));
    document.head.appendChild(s);
  });
}