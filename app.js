import { getStroke } from 'https://cdn.jsdelivr.net/npm/perfect-freehand@1.2.0/+esm';
import * as pdfjsLib from 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.0.269/build/pdf.min.mjs';

pdfjsLib.GlobalWorkerOptions.workerSrc =
  'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.0.269/build/pdf.worker.min.mjs';

const STORAGE_KEY = 'nexus_study_state_v1';
const SETTINGS_KEY = 'nexus_study_settings_v1';

// --- Starter Data (HSC-aligned, fully editable) ---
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
          stage: 'measure',
          notes: 'Demand-pull occurs when AD exceeds productive capacity near full employment. Cost-push occurs when rising input costs (wages, oil) shift AS left, causing stagflation.',
          visual: ['1. Identify Shock → AD shifts right (Demand-Pull) OR AS shifts left (Cost-Push)', '2. Price Level → Rises in both cases', '3. Real GDP → Rises in Demand-Pull, Falls in Cost-Push (Stagflation)']
        },
        {
          id: 'econ-rba-transmission',
          title: 'RBA Monetary Policy Transmission',
          summary: 'How cash rate changes flow through savings, investment, and AUD.',
          deps: ['econ-inflation'],
          status: 'unstarted',
          stage: 'measure',
          notes: 'Higher cash rate raises borrowing costs, lowers C and I, and attracts foreign capital, appreciating the AUD and reducing net exports (X-M).',
          visual: ['Cash Rate ↑', 'Borrowing Costs ↑ & Savings Incentive ↑ → C & I ↓', 'Capital Inflow ↑ → AUD Appreciates → (X - M) ↓', 'Aggregate Demand ↓ → Inflationary Pressure Eases']
        },
        {
          id: 'econ-adas-multiplier',
          title: 'AD/AS & Simple Multiplier',
          summary: 'Link fiscal/monetary shifts to final equilibrium GDP via k = 1/(1-MPC).',
          deps: ['econ-rba-transmission'],
          status: 'unstarted',
          stage: 'measure',
          notes: 'An initial injection multiplies through circular flow of income. Steep AS near full employment means AD shifts cause more inflation than real output growth.',
          visual: ['Initial Injection (ΔG or ΔI)', 'Multiplier k = 1 / (1 - MPC)', 'Final ΔY = k × Initial Injection (constrained by AS capacity)']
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
          summary: 'Actus reus, mens rea, strict liability, and chain of causation.',
          deps: [],
          status: 'unstarted',
          stage: 'measure',
          notes: 'Prosecution must prove actus reus (guilty act), mens rea (guilty mind: intention, recklessness, criminal negligence), and causation beyond reasonable doubt.',
          visual: ['Actus Reus (Physical Act)', '+ Mens Rea (Mental State)', '+ Causation (Direct Link)', '= Criminal Liability (unless Strict Liability applies)']
        },
        {
          id: 'legal-young-offenders',
          title: 'Young Offenders & Doli Incapax',
          summary: 'Age of criminal responsibility and rehabilitation focus.',
          deps: ['legal-elements'],
          status: 'unstarted',
          stage: 'measure',
          notes: 'Children under 10 are conclusively presumed incapable of crime (doli incapax). Ages 10–13 carry a rebuttable presumption; prosecution must prove they knew the act was seriously wrong.',
          visual: ['Under 10 → Conclusive Doli Incapax', '10–13 → Rebuttable Presumption (Prosecution bears burden)', '14–17 → Criminally responsible, Children’s Court & Young Offenders Act 1997']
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
          stage: 'measure',
          notes: 'Vulnerability increases with specialised location, small extent, low biodiversity, and simple food-web linkages. Resilience is the ability to recover after stress.',
          visual: ['4 Factors: Location | Extent | Biodiversity | Linkages', 'Elasticity (Rate of recovery) vs Malleability (Difference from pre-stress state)']
        },
        {
          id: 'geo-urban-places',
          title: 'Urban Dynamics & Place Character',
          summary: 'Suburbanisation, urban consolidation, and renewal.',
          deps: [],
          status: 'unstarted',
          stage: 'measure',
          notes: 'Urban consolidation increases density near transport hubs to curb sprawl; urban renewal repurposes former industrial precincts.',
          visual: ['Driver (Population / Economic Shift)', 'Urban Dynamic (Consolidation / Renewal / Gentrification)', 'Spatial & Social Outcomes (Density, Affordability, Infrastructure)']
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
          stage: 'measure',
          notes: 'A strong thesis directly answers the question with a conceptual claim about human experience or context, then unpacks how form and language construct that meaning.',
          visual: ['Question Keywords → Conceptual Claim (Why it matters)', 'Topic Sentence → Specific facet of thesis', 'Analysis → Quote + Technique + Effect on Responder']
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
      back: 'Under 10 is a conclusive presumption; 10–13 is a rebuttable presumption where the prosecution must prove the child knew the act was seriously wrong.',
      interval: 1,
      due: Date.now()
    }
  ]
};

// --- State ---
let state = loadState();
let settings = loadSettings();
let activeNodeId = null;
let currentCardIndex = 0;

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : structuredClone(DEFAULT_DATA);
  } catch {
    return structuredClone(DEFAULT_DATA);
  }
}
function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  updateDueBadge();
}
function loadSettings() {
  try {
    return JSON.parse(localStorage.getItem(SETTINGS_KEY)) || { apiKey: '', kazepoyUrl: '' };
  } catch {
    return { apiKey: '', kazepoyUrl: '' };
  }
}

function getActiveSubject() {
  return state.subjects.find(s => s.id === state.activeSubjectId) || state.subjects[0];
}
function getActiveNode() {
  const subj = getActiveSubject();
  return subj.nodes.find(n => n.id === activeNodeId) || subj.nodes[0] || null;
}

// --- Navigation & Rendering ---
function switchView(viewName) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.getElementById(`view-${viewName}`).classList.add('active');
  document.querySelectorAll('.nav-item[data-view]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.view === viewName);
  });
  if (viewName === 'graph') renderGraph();
  if (viewName === 'tutor') renderTutor();
  if (viewName === 'flashcards') renderFlashcards();
}

function renderSubjects() {
  const list = document.getElementById('subject-list');
  list.innerHTML = '';
  state.subjects.forEach(subj => {
    const btn = document.createElement('button');
    btn.className = `nav-item ${subj.id === state.activeSubjectId ? 'active' : ''}`;
    btn.innerHTML = `<span>${subj.name}</span><span class="badge">${subj.nodes.length}</span>`;
    btn.onclick = () => {
      state.activeSubjectId = subj.id;
      activeNodeId = subj.nodes[0]?.id || null;
      saveState();
      renderAll();
    };
    list.appendChild(btn);
  });
  const active = getActiveSubject();
  document.getElementById('active-subject-title').textContent = active.name;
  document.getElementById('active-subject-subtitle').textContent = active.subtitle;
}

// --- KnowGraph Topological Layout ---
function computeLayers(nodes) {
  const map = new Map(nodes.map(n => [n.id, n]));
  const depthCache = new Map();

  function getDepth(id, seen = new Set()) {
    if (depthCache.has(id)) return depthCache.get(id);
    if (seen.has(id)) return 0;
    seen.add(id);
    const node = map.get(id);
    if (!node || !node.deps?.length) return 0;
    const d = 1 + Math.max(...node.deps.map(depId => (map.has(depId) ? getDepth(depId, seen) : 0)));
    depthCache.set(id, d);
    return d;
  }

  const layers = [];
  nodes.forEach(n => {
    const d = getDepth(n.id);
    if (!layers[d]) layers[d] = [];
    layers[d].push(n);
  });
  return layers;
}

function renderGraph() {
  const subj = getActiveSubject();
  const nodesWrap = document.getElementById('graph-nodes');
  const svg = document.getElementById('graph-edges');
  nodesWrap.innerHTML = '';
  svg.innerHTML = '';

  const layers = computeLayers(subj.nodes);
  const elById = new Map();

  layers.forEach(colNodes => {
    const col = document.createElement('div');
    col.className = 'graph-col';
    colNodes.forEach(node => {
      const card = document.createElement('div');
      card.className = `node-card status-${node.status}`;
      card.innerHTML = `
        <span class="code-tag">${node.id}</span>
        <h4>${node.title}</h4>
        <p>${node.summary}</p>
      `;
      card.onclick = () => {
        activeNodeId = node.id;
        switchView('tutor');
      };
      col.appendChild(card);
      elById.set(node.id, card);
    });
    nodesWrap.appendChild(col);
  });

  // Draw SVG dependency edges after layout
  requestAnimationFrame(() => {
    const wrapRect = document.getElementById('graph-canvas-wrap').getBoundingClientRect();
    subj.nodes.forEach(node => {
      (node.deps || []).forEach(depId => {
        const fromEl = elById.get(depId);
        const toEl = elById.get(node.id);
        if (!fromEl || !toEl) return;
        const r1 = fromEl.getBoundingClientRect();
        const r2 = toEl.getBoundingClientRect();
        const x1 = r1.right - wrapRect.left;
        const y1 = r1.top + r1.height / 2 - wrapRect.top;
        const x2 = r2.left - wrapRect.left;
        const y2 = r2.top + r2.height / 2 - wrapRect.top;
        const midX = (x1 + x2) / 2;

        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', `M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}`);
        path.setAttribute('stroke', '#334155');
        path.setAttribute('stroke-width', '2');
        path.setAttribute('fill', 'none');
        svg.appendChild(path);
      });
    });
  });
}

// --- LearnHarness Tutor (skills/teach, skills/visualize, Quiz) ---
const STAGES = ['measure', 'plan', 'teach', 'practice'];

function getStagePrompt(node) {
  const s = node.stage || 'measure';
  if (s === 'measure') return `[MEASURE] Before reviewing notes, what do you already know about "${node.title}"? Predict the core mechanism or principle in 2–3 sentences.`;
  if (s === 'plan') return `[PLAN] Based on your notes, break "${node.title}" into 2–3 essential sub-points or causal steps you must be able to explain under exam conditions.`;
  if (s === 'teach') return `[TEACH] Explain "${node.title}" in your own words as if teaching a peer—include one concrete example or case/statistic.`;
  return `[PRACTICE] Apply "${node.title}" to a realistic exam scenario or evaluate its impact/effectiveness.`;
}

function renderTutor() {
  const node = getActiveNode();
  if (!node) return;
  document.getElementById('tutor-node-id').textContent = node.id;
  document.getElementById('tutor-node-title').textContent = node.title;

  document.querySelectorAll('.stage').forEach(el => {
    el.classList.toggle('active', el.dataset.stage === (node.stage || 'measure'));
  });
  document.getElementById('teach-prompt-text').textContent = getStagePrompt(node);
  document.getElementById('teach-feedback').classList.add('hidden');
  document.getElementById('thinking-input').value = '';

  // Render Visual tab
  const vis = document.getElementById('visual-output');
  vis.innerHTML = (node.visual || [node.notes]).map(step => `<div class="visual-step">${step}</div>`).join('');

  // Render Quiz tab
  document.getElementById('quiz-question').textContent =
    `Short-Answer Check (${node.id}): Explain the core mechanism of "${node.title}" and why it matters in ${getActiveSubject().name}.`;
  document.getElementById('quiz-answer').value = '';
  document.getElementById('quiz-result').classList.add('hidden');
}

async function callGemini(prompt) {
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
  } catch (err) {
    console.error('Gemini API error:', err);
    return null;
  }
}

document.getElementById('btn-submit-thinking').onclick = async () => {
  const node = getActiveNode();
  const userText = document.getElementById('thinking-input').value.trim();
  if (!node || !userText) return;

  const fbBox = document.getElementById('teach-feedback');
  const fbText = document.getElementById('teach-feedback-text');
  fbBox.classList.remove('hidden');
  fbText.textContent = 'Evaluating reasoning...';

  const aiReply = await callGemini(
    `You are a concise Socratic tutor using the Measure->Plan->Teach->Practice loop.
Concept: ${node.title} (${getActiveSubject().name})
Reference Notes: ${node.notes}
Current Stage: ${node.stage}
Student's Thinking Field: ${userText}
Give crisp feedback: 1) What they got right, 2) Any missing link/premise, 3) One sharp follow-up nudge.`
  );

  fbText.textContent =
    aiReply ||
    `Reference Check (Offline Mode):\n\nCompare your reasoning against your core notes:\n"${node.notes}"\n\nIf you missed a key causal link, click "Turn Gap into Flashcard" before advancing.`;

  const idx = STAGES.indexOf(node.stage || 'measure');
  node.stage = STAGES[(idx + 1) % STAGES.length];
  if (node.status === 'unstarted') node.status = 'learning';
  saveState();
  document.querySelectorAll('.stage').forEach(el => {
    el.classList.toggle('active', el.dataset.stage === node.stage);
  });
};

document.getElementById('btn-send-gap-card').onclick = () => {
  const node = getActiveNode();
  if (!node) return;
  const front = prompt('Flashcard Front (Question / Cloze):', `Explain the key mechanism in ${node.title}:`);
  if (!front) return;
  const back = prompt('Flashcard Back (Concise Answer):', node.notes);
  if (!back) return;
  state.cards.push({
    id: `c-${Date.now()}`,
    subjectId: state.activeSubjectId,
    conceptId: node.id,
    front,
    back,
    interval: 1,
    due: Date.now()
  });
  saveState();
  alert('Added to Flashcards deck.');
};

document.getElementById('btn-gen-visual').onclick = async () => {
  const node = getActiveNode();
  if (!node) return;
  const vis = document.getElementById('visual-output');
  vis.innerHTML = '<div class="visual-step">Generating visual mental model...</div>';
  const aiVis = await callGemini(
    `Create a 4-step causal/structural visual mental model for "${node.title}" (${getActiveSubject().name}) based on: ${node.notes}. Output ONLY 4 concise lines separated by newlines, no markdown bullets.`
  );
  if (aiVis) {
    node.visual = aiVis.split('\n').map(l => l.trim()).filter(Boolean);
    saveState();
  }
  vis.innerHTML = (node.visual || [node.notes]).map(step => `<div class="visual-step">${step}</div>`).join('');
};

document.getElementById('btn-grade-quiz').onclick = async () => {
  const node = getActiveNode();
  const ans = document.getElementById('quiz-answer').value.trim();
  if (!node || !ans) return;

  const resBox = document.getElementById('quiz-result');
  const pill = document.getElementById('quiz-score-pill');
  const fb = document.getElementById('quiz-feedback-text');
  resBox.classList.remove('hidden');
  fb.textContent = 'Grading...';

  // Simple keyword overlap fallback if offline
  const noteWords = node.notes.toLowerCase().split(/\W+/).filter(w => w.length > 4);
  const ansLower = ans.toLowerCase();
  const hits = noteWords.filter(w => ansLower.includes(w)).length;
  let score = noteWords.length ? Math.min(100, Math.round((hits / Math.max(1, noteWords.length * 0.5)) * 100)) : 80;

  const aiGrade = await callGemini(
    `Grade this short answer (0-100) for "${node.title}".
Reference: ${node.notes}
Student Answer: ${ans}
Start your response with "SCORE: <number>" on line 1, then 2-3 bullet points of concise feedback.`
  );

  if (aiGrade) {
    const m = aiGrade.match(/SCORE:\s*(\d+)/i);
    if (m) score = Math.min(100, Math.max(0, parseInt(m[1], 10)));
    fb.textContent = aiGrade;
  } else {
    fb.textContent = `Offline keyword match against your notes.\n\nModel Reference:\n${node.notes}`;
  }

  pill.textContent = `${score}%`;
  pill.className = `score-pill ${score < 75 ? 'red' : score < 100 ? 'mid' : 'green'}`;
  node.status = score < 75 ? 'repair' : score === 100 ? 'mastered' : 'learning';
  saveState();
};

document.getElementById('btn-quiz-to-cards').onclick = () => {
  document.getElementById('btn-send-gap-card').click();
};

// --- Flashcards & kazepoy/flashcard Bridge ---
function getSubjectCards() {
  return state.cards.filter(c => c.subjectId === state.activeSubjectId);
}

function updateDueBadge() {
  const due = getSubjectCards().filter(c => c.due <= Date.now()).length;
  document.getElementById('due-badge').textContent = due;
}

function renderFlashcards() {
  const cards = getSubjectCards();
  document.getElementById('fc-counter').textContent = `${cards.length} card(s) in ${getActiveSubject().name}`;

  const extLink = document.getElementById('link-external-kazepoy');
  if (settings.kazepoyUrl) {
    extLink.href = settings.kazepoyUrl;
    extLink.classList.remove('hidden');
  } else {
    extLink.classList.add('hidden');
  }

  const front = document.getElementById('fc-front');
  const back = document.getElementById('fc-back');
  const tag = document.getElementById('fc-concept-tag');
  const showBtn = document.getElementById('btn-show-answer');
  const rateBar = document.getElementById('fc-rating-bar');

  back.classList.add('hidden');
  rateBar.classList.add('hidden');
  showBtn.classList.remove('hidden');

  if (!cards.length) {
    tag.textContent = 'empty';
    front.textContent = 'No cards in this subject yet. Ingest notes or click "+ Add Card".';
    showBtn.classList.add('hidden');
    return;
  }

  currentCardIndex = currentCardIndex % cards.length;
  const card = cards[currentCardIndex];
  tag.textContent = card.conceptId || 'general';
  front.textContent = card.front;
  back.textContent = card.back;
}

document.getElementById('btn-show-answer').onclick = () => {
  document.getElementById('fc-back').classList.remove('hidden');
  document.getElementById('btn-show-answer').classList.add('hidden');
  document.getElementById('fc-rating-bar').classList.remove('hidden');
};

document.querySelectorAll('.rate-btn').forEach(btn => {
  btn.onclick = () => {
    const cards = getSubjectCards();
    const card = cards[currentCardIndex];
    if (!card) return;
    const rate = parseInt(btn.dataset.rate, 10);
    const mult = rate === 1 ? 0.5 : rate === 2 ? 1.2 : rate === 3 ? 2.2 : 3.5;
    card.interval = Math.max(1, Math.round((card.interval || 1) * mult));
    card.due = Date.now() + (rate === 1 ? 0 : card.interval * 86400000);

    // If failed ("Again"), flag the linked concept node for repair
    if (rate === 1 && card.conceptId) {
      const node = getActiveSubject().nodes.find(n => n.id === card.conceptId);
      if (node) node.status = 'repair';
    }
    currentCardIndex++;
    saveState();
    renderFlashcards();
  };
});

document.getElementById('btn-repair-in-tutor').onclick = () => {
  const card = getSubjectCards()[currentCardIndex];
  if (card?.conceptId) {
    activeNodeId = card.conceptId;
    switchView('tutor');
  }
};

document.getElementById('btn-new-card').onclick = () => {
  const front = prompt('Card Front:');
  if (!front) return;
  const back = prompt('Card Back:');
  if (!back) return;
  state.cards.push({
    id: `c-${Date.now()}`,
    subjectId: state.activeSubjectId,
    conceptId: getActiveNode()?.id || 'general',
    front,
    back,
    interval: 1,
    due: Date.now()
  });
  saveState();
  renderFlashcards();
};

// Export clean JSON deck for kazepoy/flashcard
document.getElementById('btn-export-kazepoy').onclick = () => {
  const subj = getActiveSubject();
  const cards = getSubjectCards();
  const payload = {
    deck: subj.name,
    exportedAt: new Date().toISOString(),
    cards: cards.map(c => ({
      id: c.id,
      tags: [subj.id, c.conceptId],
      front: c.front,
      back: c.back
    }))
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `${subj.id}-kazepoy-deck.json`;
  a.click();
};

// --- Notes & PDF Ingestion (pdfjs-dist) ---
document.getElementById('pdf-upload').onchange = async e => {
  const files = Array.from(e.target.files || []);
  if (!files.length) return;
  const status = document.getElementById('pdf-status');
  const textarea = document.getElementById('ingest-notes-text');
  status.textContent = `Extracting text from ${files.length} PDF(s)...`;

  let combined = textarea.value ? textarea.value + '\n\n' : '';
  for (const file of files) {
    const buffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      combined += content.items.map(item => item.str).join(' ') + '\n';
    }
  }
  textarea.value = combined.trim();
  status.textContent = `Extracted ${files.length} PDF(s) successfully.`;
};

document.getElementById('btn-process-ingest').onclick = async () => {
  const text = document.getElementById('ingest-notes-text').value.trim();
  if (!text) return;
  const makeCards = document.getElementById('chk-make-cards').checked;
  const subj = getActiveSubject();

  // Split by headings/paragraphs locally
  const chunks = text.split(/\n{2,}/).map(c => c.trim()).filter(c => c.length > 25).slice(0, 6);
  let prevId = subj.nodes[subj.nodes.length - 1]?.id || null;

  chunks.forEach((chunk, i) => {
    const firstLine = chunk.split('\n')[0].replace(/^[#*\-\d.\s]+/, '').slice(0, 48);
    const id = `${subj.id}-${Date.now().toString(36)}-${i}`;
    subj.nodes.push({
      id,
      title: firstLine || `Concept ${i + 1}`,
      summary: chunk.slice(0, 90) + '...',
      deps: prevId ? [prevId] : [],
      status: 'unstarted',
      stage: 'measure',
      notes: chunk,
      visual: chunk.split('. ').slice(0, 3)
    });
    if (makeCards) {
      state.cards.push({
        id: `c-${Date.now()}-${i}`,
        subjectId: subj.id,
        conceptId: id,
        front: `Explain the key concept: ${firstLine}`,
        back: chunk.slice(0, 260),
        interval: 1,
        due: Date.now()
      });
    }
    prevId = id;
  });

  saveState();
  document.getElementById('ingest-notes-text').value = '';
  document.getElementById('modal-ingest').classList.add('hidden');
  renderAll();
};

// --- perfect-freehand Scratchpad ---
const canvas = document.getElementById('freehand-canvas');
const ctx = canvas.getContext('2d');
let strokes = [];
let currentStroke = null;
let inkColor = '#ffffff';

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  canvas.width = rect.width * devicePixelRatio;
  canvas.height = rect.height * devicePixelRatio;
  ctx.scale(devicePixelRatio, devicePixelRatio);
  redrawCanvas();
}

function getSvgPathFromStroke(points) {
  if (!points.length) return '';
  const d = points.reduce(
    (acc, [x0, y0], i, arr) => {
      const [x1, y1] = arr[(i + 1) % arr.length];
      acc.push(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2);
      return acc;
    },
    ['M', ...points[0], 'Q']
  );
  d.push('Z');
  return d.join(' ');
}

function redrawCanvas() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const all = currentStroke ? [...strokes, currentStroke] : strokes;
  all.forEach(s => {
    const outline = getStroke(s.points, { size: 4, thinning: 0.55, smoothing: 0.5, streamline: 0.5 });
    const path = new Path2D(getSvgPathFromStroke(outline));
    ctx.fillStyle = s.color;
    ctx.fill(path);
  });
}

canvas.addEventListener('pointerdown', e => {
  canvas.setPointerCapture(e.pointerId);
  const r = canvas.getBoundingClientRect();
  currentStroke = { color: inkColor, points: [[e.clientX - r.left, e.clientY - r.top, e.pressure || 0.5]] };
  redrawCanvas();
});
canvas.addEventListener('pointermove', e => {
  if (!currentStroke) return;
  const r = canvas.getBoundingClientRect();
  currentStroke.points.push([e.clientX - r.left, e.clientY - r.top, e.pressure || 0.5]);
  redrawCanvas();
});
canvas.addEventListener('pointerup', () => {
  if (currentStroke) {
    strokes.push(currentStroke);
    currentStroke = null;
    redrawCanvas();
  }
});

document.querySelectorAll('.color-dot').forEach(dot => {
  dot.onclick = () => {
    document.querySelectorAll('.color-dot').forEach(d => d.classList.remove('active'));
    dot.classList.add('active');
    inkColor = dot.dataset.color;
  };
});
document.getElementById('btn-undo-stroke').onclick = () => { strokes.pop(); redrawCanvas(); };
document.getElementById('btn-clear-canvas').onclick = () => { strokes = []; redrawCanvas(); };

document.getElementById('btn-toggle-scratchpad').onclick = () => {
  const drawer = document.getElementById('scratchpad-drawer');
  drawer.classList.toggle('hidden');
  if (!drawer.classList.contains('hidden')) requestAnimationFrame(resizeCanvas);
};

// --- Wiring Modals, Tabs & Subject/Node Creation ---
document.querySelectorAll('.nav-item[data-view]').forEach(btn => {
  btn.onclick = () => switchView(btn.dataset.view);
});

document.querySelectorAll('.seg-btn').forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll('.seg-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tutor-tab').forEach(t => t.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(`tab-${btn.dataset.tab}`).classList.add('active');
  };
});

document.getElementById('btn-add-subject').onclick = () => {
  const name = prompt('New subject name:');
  if (!name) return;
  const id = name.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 10) + Date.now().toString(36).slice(-2);
  state.subjects.push({ id, name, subtitle: 'Custom concept graph & flashcards', nodes: [] });
  state.activeSubjectId = id;
  saveState();
  renderAll();
};

document.getElementById('btn-add-node').onclick = () => {
  const title = prompt('Concept title:');
  if (!title) return;
  const notes = prompt('Core notes / mechanism:') || '';
  const subj = getActiveSubject();
  const id = `${subj.id}-${Date.now().toString(36)}`;
  subj.nodes.push({
    id, title, summary: notes.slice(0, 80) || 'Click to study',
    deps: subj.nodes.length ? [subj.nodes[subj.nodes.length - 1].id] : [],
    status: 'unstarted', stage: 'measure', notes, visual: [notes || title]
  });
  saveState();
  renderGraph();
};

document.getElementById('btn-open-ingest').onclick = () => document.getElementById('modal-ingest').classList.remove('hidden');
document.getElementById('btn-open-settings').onclick = () => {
  document.getElementById('setting-api-key').value = settings.apiKey || '';
  document.getElementById('setting-kazepoy-url').value = settings.kazepoyUrl || '';
  document.getElementById('modal-settings').classList.remove('hidden');
};
document.querySelectorAll('.close-modal').forEach(btn => {
  btn.onclick = () => document.getElementById(btn.dataset.close).classList.add('hidden');
});

document.getElementById('btn-save-settings').onclick = () => {
  settings.apiKey = document.getElementById('setting-api-key').value.trim();
  settings.kazepoyUrl = document.getElementById('setting-kazepoy-url').value.trim();
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  document.getElementById('modal-settings').classList.add('hidden');
  renderFlashcards();
};

document.getElementById('btn-reset-data').onclick = () => {
  if (confirm('Reset all demo subjects, nodes, and flashcards?')) {
    state = structuredClone(DEFAULT_DATA);
    saveState();
    renderAll();
    document.getElementById('modal-settings').classList.add('hidden');
  }
};

function renderAll() {
  renderSubjects();
  renderGraph();
  renderTutor();
  renderFlashcards();
  updateDueBadge();
}

renderAll();
