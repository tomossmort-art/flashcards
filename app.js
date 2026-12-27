import { getStroke } from 'https://cdn.jsdelivr.net/npm/perfect-freehand@1.2.0/+esm';
import * as pdfjsLib from 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.0.269/build/pdf.min.mjs';

pdfjsLib.GlobalWorkerOptions.workerSrc =
  'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.0.269/build/pdf.worker.min.mjs';

const STORAGE_KEY = 'nexus_v2_state';
const SETTINGS_KEY = 'nexus_v2_settings';

const DEFAULT_DATA = {
  activeSubjectId: 'econ',
  subjects: [
    {
      id: 'econ',
      name: 'Economics',
      subtitle: 'Macroeconomic policy, inflation, and AD/AS mechanisms',
      nodes: [
        {
          id: 'econ-inflation',
          title: 'Demand-Pull vs Cost-Push Inflation',
          summary: 'Distinguish AD-driven price rises from AS cost shocks.',
          deps: [],
          status: 'learning',
          notes: 'Demand-pull occurs when AD exceeds productive capacity near full employment. Cost-push occurs when rising input costs (wages, oil) shift AS left, causing stagflation.',
          visual: [
            'Identify Shock → AD shifts right (Demand-Pull) OR AS shifts left (Cost-Push)',
            'Price Level → Rises in both scenarios',
            'Real GDP → Rises in Demand-Pull, Falls in Cost-Push (Stagflation)'
          ]
        },
        {
          id: 'econ-rba',
          title: 'RBA Monetary Transmission',
          summary: 'How cash rate changes flow through C, I, and the AUD.',
          deps: ['econ-inflation'],
          status: 'unstarted',
          notes: 'Higher cash rate raises borrowing costs, lowers C and I, and attracts foreign capital—appreciating the AUD and reducing net exports (X-M).',
          visual: [
            'Cash Rate ↑',
            'Borrowing Costs ↑ & Savings Incentive ↑ → C & I ↓',
            'Capital Inflow ↑ → AUD Appreciates → (X - M) ↓',
            'Aggregate Demand ↓ → Inflationary Pressure Eases'
          ]
        },
        {
          id: 'econ-multiplier',
          title: 'AD/AS & Simple Multiplier',
          summary: 'Link injections to final GDP via k = 1/(1-MPC).',
          deps: ['econ-rba'],
          status: 'unstarted',
          notes: 'An initial injection multiplies through circular flow of income. Steep AS near full employment means AD shifts cause more inflation than real output growth.',
          visual: [
            'Initial Injection (ΔG or ΔI)',
            'Multiplier k = 1 / (1 - MPC)',
            'Final ΔY = k × Injection (constrained by AS capacity)'
          ]
        }
      ]
    },
    {
      id: 'legal',
      name: 'Legal Studies',
      subtitle: 'Crime, young offenders, and effectiveness criteria',
      nodes: [
        {
          id: 'legal-elements',
          title: 'Elements of a Crime & Causation',
          summary: 'Actus reus, mens rea, strict liability, and causation.',
          deps: [],
          status: 'unstarted',
          notes: 'Prosecution must prove actus reus (guilty act), mens rea (intention, recklessness, criminal negligence), and causation beyond reasonable doubt.',
          visual: ['Actus Reus (Physical Act)', 'Mens Rea (Mental State)', 'Direct Chain of Causation', 'Criminal Liability (unless Strict Liability)']
        },
        {
          id: 'legal-young-offenders',
          title: 'Young Offenders & Doli Incapax',
          summary: 'Age of criminal responsibility and rehabilitation focus.',
          deps: ['legal-elements'],
          status: 'unstarted',
          notes: 'Under 10 is a conclusive presumption of doli incapax. Ages 10–13 carry a rebuttable presumption where prosecution must prove the child knew the act was seriously wrong.',
          visual: ['Under 10 → Conclusive Doli Incapax', '10–13 → Rebuttable Presumption (Prosecution burden)', '14–17 → Children’s Court & Young Offenders Act 1997']
        }
      ]
    },
    {
      id: 'geo',
      name: 'Geography',
      subtitle: 'Ecosystems, rural/urban places, and sustainability',
      nodes: [
        {
          id: 'geo-ecosystems',
          title: 'Ecosystem Vulnerability & Resilience',
          summary: 'Location, extent, biodiversity, and linkages.',
          deps: [],
          status: 'unstarted',
          notes: 'Vulnerability rises with specialised location, small extent, low biodiversity, and simple linkages. Resilience is the ability to recover after stress.',
          visual: ['4 Factors: Location | Extent | Biodiversity | Linkages', 'Elasticity (Rate of recovery) vs Malleability (Change from pre-stress)']
        },
        {
          id: 'geo-urban',
          title: 'Urban Dynamics & Place Character',
          summary: 'Suburbanisation, consolidation, and renewal.',
          deps: [],
          status: 'unstarted',
          notes: 'Urban consolidation increases density near transport hubs to curb sprawl; urban renewal repurposes former industrial precincts.',
          visual: ['Driver (Population / Economic Shift)', 'Urban Dynamic (Consolidation / Renewal)', 'Spatial & Social Outcomes (Density, Affordability)']
        }
      ]
    },
    {
      id: 'english',
      name: 'English',
      subtitle: 'Textual analysis, conceptual thesis, and synthesis',
      nodes: [
        {
          id: 'eng-thesis',
          title: 'Conceptual Thesis & Line of Argument',
          summary: 'Anchor essays in ideas and authorial purpose, not plot.',
          deps: [],
          status: 'unstarted',
          notes: 'A strong thesis answers the question with a conceptual claim about human experience or context, then unpacks how form and language construct that meaning.',
          visual: ['Question Keywords → Conceptual Claim', 'Topic Sentence → Specific facet of thesis', 'Analysis → Quote + Technique + Effect on Responder']
        }
      ]
    }
  ],
  cards: [
    {
      id: 'c1',
      subjectId: 'econ',
      conceptId: 'econ-inflation',
      front: 'Why does cost-push inflation create a harder policy dilemma for the RBA than demand-pull inflation?',
      back: 'Raising rates to curb inflation further reduces AD and worsens unemployment/falling GDP (stagflation).',
      interval: 1,
      due: Date.now()
    },
    {
      id: 'c2',
      subjectId: 'legal',
      conceptId: 'legal-young-offenders',
      front: 'What is the legal difference in doli incapax between a 9-year-old and a 12-year-old in NSW?',
      back: 'Under 10 is conclusive; 10–13 is a rebuttable presumption where the prosecution must prove the child knew the act was seriously wrong.',
      interval: 1,
      due: Date.now()
    }
  ]
};

let state = load(STORAGE_KEY, DEFAULT_DATA);
let settings = load(SETTINGS_KEY, { apiKey: '', kazepoyUrl: '' });
let activeNodeId = null;
let activeScreen = 'map';
let cardIdx = 0;

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : structuredClone(fallback);
  } catch {
    return structuredClone(fallback);
  }
}
function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  updateDueBadge();
}
function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.add('hidden'), 2400);
}

const getSubject = () => state.subjects.find(s => s.id === state.activeSubjectId) || state.subjects[0];
const getNode = () => getSubject().nodes.find(n => n.id === activeNodeId) || getSubject().nodes[0] || null;

// --- Screen Switching ---
function showScreen(name) {
  activeScreen = name;
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(`screen-${name}`).classList.add('active');
  if (name === 'map') renderMap();
  if (name === 'study') renderStudy(1);
  if (name === 'flashcards') renderFlashcards();
}

function renderSubjectPills() {
  const wrap = document.getElementById('subject-pills');
  wrap.innerHTML = '';
  state.subjects.forEach(s => {
    const b = document.createElement('button');
    b.className = `subj-pill ${s.id === state.activeSubjectId ? 'active' : ''}`;
    b.textContent = s.name;
    b.onclick = () => {
      state.activeSubjectId = s.id;
      activeNodeId = s.nodes[0]?.id || null;
      cardIdx = 0;
      save();
      renderSubjectPills();
      showScreen('map');
    };
    wrap.appendChild(b);
  });
}

function updateDueBadge() {
  const due = state.cards.filter(c => c.subjectId === state.activeSubjectId && c.due <= Date.now()).length;
  document.getElementById('due-badge').textContent = due;
}

// --- SCREEN 1: CONCEPT MAP ---
function computeLayers(nodes) {
  const map = new Map(nodes.map(n => [n.id, n]));
  const memo = new Map();
  const depth = (id, seen = new Set()) => {
    if (memo.has(id)) return memo.get(id);
    if (seen.has(id)) return 0;
    seen.add(id);
    const n = map.get(id);
    if (!n?.deps?.length) return 0;
    const d = 1 + Math.max(...n.deps.map(p => (map.has(p) ? depth(p, seen) : 0)));
    memo.set(id, d);
    return d;
  };
  const cols = [];
  nodes.forEach(n => {
    const d = depth(n.id);
    (cols[d] ||= []).push(n);
  });
  return cols;
}

function renderMap() {
  const subj = getSubject();
  document.getElementById('map-title').textContent = subj.name;
  document.getElementById('map-subtitle').textContent = subj.subtitle;

  const colsWrap = document.getElementById('graph-columns');
  const svg = document.getElementById('graph-svg');
  colsWrap.innerHTML = '';
  svg.innerHTML = '';

  if (!subj.nodes.length) {
    colsWrap.innerHTML = '<p class="muted">No concepts yet. Click <strong>+ Notes / PDF</strong> or <strong>+ Add Concept</strong> to start.</p>';
    return;
  }

  const elById = new Map();
  computeLayers(subj.nodes).forEach(colNodes => {
    const col = document.createElement('div');
    col.className = 'graph-col';
    colNodes.forEach(node => {
      const card = document.createElement('div');
      card.className = `node-card status-${node.status}`;
      card.innerHTML = `<span class="code-tag">${node.id}</span><h4>${node.title}</h4><p>${node.summary}</p>`;
      card.onclick = () => {
        activeNodeId = node.id;
        showScreen('study');
      };
      col.appendChild(card);
      elById.set(node.id, card);
    });
    colsWrap.appendChild(col);
  });

  requestAnimationFrame(() => {
    const box = document.getElementById('graph-wrap').getBoundingClientRect();
    subj.nodes.forEach(n => {
      (n.deps || []).forEach(depId => {
        const a = elById.get(depId);
        const b = elById.get(n.id);
        if (!a || !b) return;
        const r1 = a.getBoundingClientRect();
        const r2 = b.getBoundingClientRect();
        const x1 = r1.right - box.left;
        const y1 = r1.top + r1.height / 2 - box.top;
        const x2 = r2.left - box.left;
        const y2 = r2.top + r2.height / 2 - box.top;
        const mx = (x1 + x2) / 2;
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`);
        path.setAttribute('stroke', 'rgba(148,163,184,0.35)');
        path.setAttribute('stroke-width', '2');
        path.setAttribute('fill', 'none');
        svg.appendChild(path);
      });
    });
  });
}

// --- SCREEN 2: GUIDED STUDY FLOW ---
function setStudyStep(stepNum) {
  document.querySelectorAll('.step-pill').forEach(p => p.classList.toggle('active', Number(p.dataset.step) === stepNum));
  document.querySelectorAll('.step-panel').forEach(p => p.classList.remove('active'));
  document.getElementById(`step-${stepNum}`).classList.add('active');
}

function renderStudy(step = 1) {
  const node = getNode();
  if (!node) return showScreen('map');
  document.getElementById('study-node-id').textContent = node.id;
  document.getElementById('study-node-title').textContent = node.title;

  document.getElementById('step1-prompt').textContent =
    `Without looking at your notes, explain "${node.title}"—what is the core mechanism or argument, and why does it matter?`;
  document.getElementById('thinking-input').value = '';
  document.getElementById('step1-feedback').classList.add('hidden');

  renderVisualFlow(node);

  document.getElementById('step3-question').textContent =
    `Exam Check: Explain "${node.title}" in the context of ${getSubject().name}, linking cause to effect.`;
  document.getElementById('quiz-input').value = '';
  document.getElementById('step3-result').classList.add('hidden');

  setStudyStep(step);
}

function renderVisualFlow(node) {
  const steps = node.visual?.length ? node.visual : [node.notes || node.title];
  document.getElementById('visual-flow').innerHTML = steps
    .map((s, i) => `<div class="v-step">${s}</div>${i < steps.length - 1 ? '<div class="v-arrow">↓</div>' : ''}`)
    .join('');
}

async function askGemini(prompt) {
  if (!settings.apiKey) return null;
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(settings.apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
      }
    );
    const data = await res.json();
    return data?.candidates?.[0]?.content?.parts?.[0]?.text || null;
  } catch {
    return null;
  }
}

document.getElementById('btn-check-thinking').onclick = async () => {
  const node = getNode();
  const txt = document.getElementById('thinking-input').value.trim();
  if (!txt) return toast('Write your thoughts first.');
  const box = document.getElementById('step1-feedback');
  const body = document.getElementById('step1-feedback-body');
  box.classList.remove('hidden');
  body.textContent = 'Checking...';

  const ai = await askGemini(
    `Concise Socratic tutor for ${getSubject().name}. Concept: ${node.title}. Reference: ${node.notes}. Student wrote: ${txt}. Give 3 short lines: 1) What's right, 2) What's missing, 3) One sharp tip.`
  );
  body.textContent = ai || `Compare against your core notes:\n\n${node.notes}`;
  if (node.status === 'unstarted') node.status = 'learning';
  save();
};

document.getElementById('btn-regen-visual').onclick = async () => {
  const node = getNode();
  const ai = await askGemini(
    `Create a 4-step causal visual flow for "${node.title}" (${getSubject().name}) based on: ${node.notes}. Output ONLY 4 concise lines separated by newlines.`
  );
  if (ai) {
    node.visual = ai.split('\n').map(s => s.trim()).filter(Boolean);
    save();
    renderVisualFlow(node);
    toast('Visual model updated.');
  } else {
    toast('Add a Gemini API key in Settings to regenerate with AI.');
  }
};

document.getElementById('btn-grade-quiz').onclick = async () => {
  const node = getNode();
  const ans = document.getElementById('quiz-input').value.trim();
  if (!ans) return toast('Write a response first.');

  const box = document.getElementById('step3-result');
  const body = document.getElementById('step3-feedback-body');
  const pill = document.getElementById('score-pill');
  box.classList.remove('hidden');
  body.textContent = 'Grading...';

  const words = node.notes.toLowerCase().split(/\W+/).filter(w => w.length > 4);
  const hits = words.filter(w => ans.toLowerCase().includes(w)).length;
  let score = words.length ? Math.min(100, Math.round((hits / Math.max(1, words.length * 0.45)) * 100)) : 80;

  const ai = await askGemini(
    `Grade this short answer (0-100) for "${node.title}". Reference: ${node.notes}. Answer: ${ans}. Line 1 must be "SCORE: <number>", then 2 concise bullet points of feedback.`
  );
  if (ai) {
    const m = ai.match(/SCORE:\s*(\d+)/i);
    if (m) score = Math.min(100, Math.max(0, parseInt(m[1], 10)));
    body.textContent = ai;
  } else {
    body.textContent = `Offline check against your notes.\n\nReference:\n${node.notes}`;
  }

  pill.textContent = `${score}%`;
  pill.className = `score-pill ${score < 75 ? 'red' : score < 100 ? 'mid' : 'green'}`;
  node.status = score < 75 ? 'repair' : score === 100 ? 'mastered' : 'learning';
  save();
};

// --- SCREEN 3: FLASHCARDS ---
const getSubjCards = () => state.cards.filter(c => c.subjectId === state.activeSubjectId);

function renderFlashcards() {
  const cards = getSubjCards();
  document.getElementById('fc-progress').textContent = `${cards.length} card(s) in ${getSubject().name}`;

  const ext = document.getElementById('link-kazepoy');
  ext.classList.toggle('hidden', !settings.kazepoyUrl);
  if (settings.kazepoyUrl) ext.href = settings.kazepoyUrl;

  const back = document.getElementById('fc-back');
  const flip = document.getElementById('btn-flip');
  const rates = document.getElementById('fc-ratings');
  back.classList.add('hidden');
  rates.classList.add('hidden');
  flip.classList.remove('hidden');

  if (!cards.length) {
    document.getElementById('fc-tag').textContent = 'empty';
    document.getElementById('fc-front').textContent = 'No cards yet. Click "+ New Card" or add notes.';
    flip.classList.add('hidden');
    return;
  }

  cardIdx = cardIdx % cards.length;
  const c = cards[cardIdx];
  document.getElementById('fc-tag').textContent = c.conceptId || 'general';
  document.getElementById('fc-front').textContent = c.front;
  back.textContent = c.back;
}

function flipCard() {
  if (!getSubjCards().length) return;
  document.getElementById('fc-back').classList.remove('hidden');
  document.getElementById('btn-flip').classList.add('hidden');
  document.getElementById('fc-ratings').classList.remove('hidden');
}

function rateCard(rate) {
  const cards = getSubjCards();
  const c = cards[cardIdx];
  if (!c) return;
  const mult = rate === 1 ? 0.5 : rate === 2 ? 1.2 : rate === 3 ? 2.2 : 3.5;
  c.interval = Math.max(1, Math.round((c.interval || 1) * mult));
  c.due = Date.now() + (rate === 1 ? 0 : c.interval * 86400000);
  if (rate === 1 && c.conceptId) {
    const n = getSubject().nodes.find(x => x.id === c.conceptId);
    if (n) n.status = 'repair';
    toast('Flagged concept as Needs Repair on Map.');
  }
  cardIdx++;
  save();
  renderFlashcards();
}

document.getElementById('btn-flip').onclick = flipCard;
document.querySelectorAll('.rate-btn').forEach(b => (b.onclick = () => rateCard(Number(b.dataset.rate))));

document.addEventListener('keydown', e => {
  if (activeScreen !== 'flashcards' || ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
  if (e.code === 'Space') { e.preventDefault(); flipCard(); }
  if (['1', '2', '3', '4'].includes(e.key) && !document.getElementById('fc-ratings').classList.contains('hidden')) {
    rateCard(Number(e.key));
  }
});

document.getElementById('btn-repair-node').onclick = () => {
  const c = getSubjCards()[cardIdx];
  if (c?.conceptId) {
    activeNodeId = c.conceptId;
    showScreen('study');
  }
};

document.getElementById('btn-export-kazepoy').onclick = () => {
  const subj = getSubject();
  const data = {
    deck: subj.name,
    cards: getSubjCards().map(c => ({ id: c.id, tags: [subj.id, c.conceptId], front: c.front, back: c.back }))
  };
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
  a.download = `${subj.id}-kazepoy-deck.json`;
  a.click();
  toast('Exported deck JSON.');
};

// --- NOTES & PDF INGEST ---
const dropzone = document.getElementById('pdf-dropzone');
const pdfInput = document.getElementById('pdf-input');
dropzone.onclick = () => pdfInput.click();
dropzone.ondragover = e => { e.preventDefault(); dropzone.classList.add('drag'); };
dropzone.ondragleave = () => dropzone.classList.remove('drag');
dropzone.ondrop = e => {
  e.preventDefault();
  dropzone.classList.remove('drag');
  extractPDFs(Array.from(e.dataTransfer.files));
};
pdfInput.onchange = e => extractPDFs(Array.from(e.target.files));

async function extractPDFs(files) {
  const pdfs = files.filter(f => f.type === 'application/pdf');
  if (!pdfs.length) return;
  document.getElementById('pdf-label').textContent = `Extracting ${pdfs.length} PDF(s)...`;
  const ta = document.getElementById('ingest-text');
  let text = ta.value ? ta.value + '\n\n' : '';
  for (const f of pdfs) {
    const pdf = await pdfjsLib.getDocument({ data: await f.arrayBuffer() }).promise;
    for (let i = 1; i <= pdf.numPages; i++) {
      const content = await (await pdf.getPage(i)).getTextContent();
      text += content.items.map(x => x.str).join(' ') + '\n';
    }
  }
  ta.value = text.trim();
  document.getElementById('pdf-label').textContent = `Loaded ${pdfs.length} PDF(s).`;
}

document.getElementById('btn-run-ingest').onclick = () => {
  const raw = document.getElementById('ingest-text').value.trim();
  if (!raw) return toast('Paste notes or attach a PDF first.');
  const subj = getSubject();
  const makeCards = document.getElementById('chk-auto-cards').checked;
  const chunks = raw.split(/\n{2,}/).map(c => c.trim()).filter(c => c.length > 20).slice(0, 6);
  let prev = subj.nodes[subj.nodes.length - 1]?.id || null;

  chunks.forEach((chunk, i) => {
    const title = chunk.split('\n')[0].replace(/^[#*\-\d.\s]+/, '').slice(0, 48) || `Concept ${i + 1}`;
    const id = `${subj.id}-${Date.now().toString(36)}-${i}`;
    subj.nodes.push({
      id, title, summary: chunk.slice(0, 85) + '...',
      deps: prev ? [prev] : [], status: 'unstarted',
      notes: chunk, visual: chunk.split('. ').slice(0, 3)
    });
    if (makeCards) {
      state.cards.push({
        id: `c-${Date.now()}-${i}`, subjectId: subj.id, conceptId: id,
        front: `Explain: ${title}`, back: chunk.slice(0, 260), interval: 1, due: Date.now()
      });
    }
    prev = id;
  });

  save();
  document.getElementById('ingest-text').value = '';
  closeModal('modal-ingest');
  renderMap();
  toast(`Added ${chunks.length} concept(s) to ${subj.name}.`);
};

// --- PERFECT-FREEHAND SCRATCHPAD ---
const pad = document.getElementById('scratchpad');
const canvas = document.getElementById('pad-canvas');
const ctx = canvas.getContext('2d');
let strokes = [], activeStroke = null, ink = '#ffffff';

function resizePad() {
  const r = canvas.getBoundingClientRect();
  if (!r.width) return;
  canvas.width = r.width * devicePixelRatio;
  canvas.height = r.height * devicePixelRatio;
  ctx.scale(devicePixelRatio, devicePixelRatio);
  drawPad();
}
function toSvgPath(pts) {
  if (!pts.length) return '';
  const d = pts.reduce((a, [x0, y0], i, arr) => {
    const [x1, y1] = arr[(i + 1) % arr.length];
    a.push(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2);
    return a;
  }, ['M', ...pts[0], 'Q']);
  d.push('Z');
  return d.join(' ');
}
function drawPad() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  (activeStroke ? [...strokes, activeStroke] : strokes).forEach(s => {
    const outline = getStroke(s.pts, { size: 4, thinning: 0.55, smoothing: 0.5, streamline: 0.5 });
    ctx.fillStyle = s.color;
    ctx.fill(new Path2D(toSvgPath(outline)));
  });
}
canvas.addEventListener('pointerdown', e => {
  canvas.setPointerCapture(e.pointerId);
  const r = canvas.getBoundingClientRect();
  activeStroke = { color: ink, pts: [[e.clientX - r.left, e.clientY - r.top, e.pressure || 0.5]] };
  drawPad();
});
canvas.addEventListener('pointermove', e => {
  if (!activeStroke) return;
  const r = canvas.getBoundingClientRect();
  activeStroke.pts.push([e.clientX - r.left, e.clientY - r.top, e.pressure || 0.5]);
  drawPad();
});
canvas.addEventListener('pointerup', () => {
  if (activeStroke) { strokes.push(activeStroke); activeStroke = null; drawPad(); }
});
function togglePad(forceOpen) {
  pad.classList.toggle('hidden', forceOpen === true ? false : undefined);
  if (!pad.classList.contains('hidden')) requestAnimationFrame(resizePad);
}
document.getElementById('btn-toggle-scratchpad').onclick = () => togglePad();
document.getElementById('btn-open-pad-cta').onclick = () => togglePad(true);
document.getElementById('btn-pad-close').onclick = () => pad.classList.add('hidden');
document.getElementById('btn-pad-undo').onclick = () => { strokes.pop(); drawPad(); };
document.getElementById('btn-pad-clear').onclick = () => { strokes = []; drawPad(); };
document.querySelectorAll('.swatch').forEach(s => {
  s.onclick = () => {
    document.querySelectorAll('.swatch').forEach(x => x.classList.remove('active'));
    s.classList.add('active');
    ink = s.dataset.color;
  };
});

// --- MODALS & NAVIGATION WIRING ---
const openModal = id => document.getElementById(id).classList.remove('hidden');
const closeModal = id => document.getElementById(id).classList.add('hidden');
document.querySelectorAll('.close-modal').forEach(b => (b.onclick = () => closeModal(b.dataset.close)));

document.getElementById('btn-home').onclick = () => showScreen('map');
document.getElementById('btn-back-map').onclick = () => showScreen('map');
document.getElementById('btn-finish-study').onclick = () => showScreen('map');
document.getElementById('btn-fc-back').onclick = () => showScreen('map');
document.getElementById('btn-nav-flashcards').onclick = () => showScreen('flashcards');
document.getElementById('btn-start-review').onclick = () => showScreen('flashcards');
document.getElementById('btn-go-cards-after-quiz').onclick = () => showScreen('flashcards');

document.querySelectorAll('.step-pill').forEach(p => (p.onclick = () => setStudyStep(Number(p.dataset.step))));
document.getElementById('btn-step1-next').onclick = () => setStudyStep(2);
document.getElementById('btn-step2-next').onclick = () => setStudyStep(3);

document.getElementById('btn-open-ingest').onclick = () => openModal('modal-ingest');
document.getElementById('btn-open-new-node').onclick = () => openModal('modal-node');
document.getElementById('btn-add-subject').onclick = () => openModal('modal-subject');

function openCardModal(prefillFront = '', prefillBack = '') {
  document.getElementById('new-card-front').value = prefillFront;
  document.getElementById('new-card-back').value = prefillBack;
  openModal('modal-card');
}
document.getElementById('btn-open-new-card').onclick = () => openCardModal();
document.getElementById('btn-gap-card').onclick = () => {
  const n = getNode();
  openCardModal(`Explain the key mechanism in ${n.title}:`, n.notes);
};
document.getElementById('btn-quiz-gap-card').onclick = () => document.getElementById('btn-gap-card').click();

document.getElementById('btn-save-node').onclick = () => {
  const title = document.getElementById('new-node-title').value.trim();
  const notes = document.getElementById('new-node-notes').value.trim();
  if (!title) return toast('Enter a concept title.');
  const subj = getSubject();
  subj.nodes.push({
    id: `${subj.id}-${Date.now().toString(36)}`,
    title, summary: notes.slice(0, 80) || 'Click to study',
    deps: subj.nodes.length ? [subj.nodes[subj.nodes.length - 1].id] : [],
    status: 'unstarted', notes, visual: [notes || title]
  });
  document.getElementById('new-node-title').value = '';
  document.getElementById('new-node-notes').value = '';
  save(); closeModal('modal-node'); renderMap(); toast('Concept added.');
};

document.getElementById('btn-save-subject').onclick = () => {
  const name = document.getElementById('new-subject-name').value.trim();
  if (!name) return;
  const id = name.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 10) + Date.now().toString(36).slice(-2);
  state.subjects.push({ id, name, subtitle: 'Custom concept graph & flashcards', nodes: [] });
  state.activeSubjectId = id;
  document.getElementById('new-subject-name').value = '';
  save(); closeModal('modal-subject'); renderSubjectPills(); showScreen('map');
};

document.getElementById('btn-save-card').onclick = () => {
  const front = document.getElementById('new-card-front').value.trim();
  const back = document.getElementById('new-card-back').value.trim();
  if (!front || !back) return toast('Fill in both sides.');
  state.cards.push({
    id: `c-${Date.now()}`, subjectId: state.activeSubjectId,
    conceptId: getNode()?.id || 'general', front, back, interval: 1, due: Date.now()
  });
  save(); closeModal('modal-card');
  if (activeScreen === 'flashcards') renderFlashcards();
  toast('Flashcard saved.');
};

document.getElementById('btn-open-settings').onclick = () => {
  document.getElementById('set-api-key').value = settings.apiKey || '';
  document.getElementById('set-kazepoy-url').value = settings.kazepoyUrl || '';
  openModal('modal-settings');
};
document.getElementById('btn-save-settings').onclick = () => {
  settings.apiKey = document.getElementById('set-api-key').value.trim();
  settings.kazepoyUrl = document.getElementById('set-kazepoy-url').value.trim();
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  closeModal('modal-settings');
  toast('Settings saved.');
};
document.getElementById('btn-reset-all').onclick = () => {
  state = structuredClone(DEFAULT_DATA);
  save(); closeModal('modal-settings'); renderSubjectPills(); showScreen('map');
  toast('Reset to demo data.');
};

// Boot
renderSubjectPills();
updateDueBadge();
showScreen('map');
