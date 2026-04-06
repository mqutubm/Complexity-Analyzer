'use strict';

const $ = (id) => document.getElementById(id);

const analyzeBtn = $('analyzeBtn');
const analyzeSpinner = $('analyzeSpinner');
const themeToggle = $('themeToggle');
const clearBtn = $('clearBtn');
const langSelect = $('langSelect');
const sampleButtons = $('sampleButtons');
const copyResultsBtn = $('copyResultsBtn');

const emptyState = $('emptyState');
const loadingState = $('loadingState');
const errorState = $('errorState');
const resultState = $('resultState');
const errorText = $('errorText');

const timeComplexity = $('timeComplexity');
const spaceComplexity = $('spaceComplexity');
const explanationText = $('explanationText');
const detectedLanguage = $('detectedLanguage');
const codeEditor = $('codeEditor');

const THEME_KEY = 'complexity-theme';

const LANG_MODES = {
  auto: 'python',
  python: 'python',
  cpp: 'text/x-c++src',
  c: 'text/x-csrc',
  java: 'text/x-java',
  javascript: 'javascript',
  pseudocode: 'text/plain',
};

const SAMPLE_CODE = [
  {
    name: 'Binary Search',
    language: 'python',
    code: `def binary_search(arr, x):
    left, right = 0, len(arr) - 1
    while left <= right:
        mid = (left + right) // 2
        if arr[mid] == x:
            return mid
        if arr[mid] < x:
            left = mid + 1
        else:
            right = mid - 1
    return -1`,
  },
  {
    name: 'Bubble Sort',
    language: 'cpp',
    code: `void bubbleSort(vector<int>& a) {
    int n = a.size();
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n - i - 1; j++) {
            if (a[j] > a[j + 1]) swap(a[j], a[j + 1]);
        }
    }
}`,
  },
  {
    name: 'DFS',
    language: 'java',
    code: `void dfs(int node, List<List<Integer>> g, boolean[] vis) {
    vis[node] = true;
    for (int nxt : g.get(node)) {
        if (!vis[nxt]) dfs(nxt, g, vis);
    }
}`,
  },
];

const editor = window.CodeMirror
  ? CodeMirror.fromTextArea(codeEditor, {
      mode: LANG_MODES.auto,
      theme: 'material-darker',
      lineNumbers: true,
      tabSize: 4,
      indentUnit: 4,
      lineWrapping: false,
      viewportMargin: Infinity,
      extraKeys: {
        'Ctrl-Enter': runAnalysis,
        'Cmd-Enter': runAnalysis,
      },
    })
  : null;

if (editor) {
  editor.setSize('100%', '100%');
}

function getEditorValue() {
  return editor ? editor.getValue() : codeEditor.value;
}

function setEditorValue(value) {
  if (editor) {
    editor.setValue(value);
    return;
  }
  codeEditor.value = value;
}

function setEditorMode(mode) {
  if (editor) {
    editor.setOption('mode', mode);
  }
}

function focusEditor() {
  if (editor) {
    editor.focus();
    return;
  }
  codeEditor.focus();
}

function setState(state) {
  emptyState.classList.add('hidden');
  loadingState.classList.add('hidden');
  errorState.classList.add('hidden');
  resultState.classList.add('hidden');

  if (state === 'empty') emptyState.classList.remove('hidden');
  if (state === 'loading') loadingState.classList.remove('hidden');
  if (state === 'error') errorState.classList.remove('hidden');
  if (state === 'result') resultState.classList.remove('hidden');
}

function setLoading(isLoading) {
  analyzeBtn.disabled = isLoading;
  analyzeSpinner.classList.toggle('hidden', !isLoading);
}

function getCompactExplanation(data) {
  const parts = [];
  if (data.description) parts.push(data.description);

  if (Array.isArray(data.observations) && data.observations.length) {
    const first = String(data.observations[0]).replace(/\[[^\]]+\]/g, '').trim();
    if (first) parts.push(first);
  }

  return parts.join(' ');
}

function normalizeResult(data) {
  return {
    time:
      data?.time_complexity ||
      data?.complexity?.worst?.notation ||
      'N/A',
    space:
      data?.space_complexity ||
      data?.complexity?.space?.notation ||
      'N/A',
    explanation:
      data?.explanation ||
      getCompactExplanation(data) ||
      'Complexity extracted from loop/recursion structure.',
    language:
      data?.detected_language ||
      data?.language ||
      langSelect.value ||
      'Unknown',
  };
}

function renderResult(data) {
  const normalized = normalizeResult(data);

  timeComplexity.textContent = normalized.time;
  spaceComplexity.textContent = normalized.space;
  explanationText.textContent = normalized.explanation;
  detectedLanguage.textContent = normalized.language;

  setState('result');
}

async function postAnalyze(endpoint, code) {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code }),
  });
  const isJson = (response.headers.get('content-type') || '').includes('application/json');
  const payload = isJson ? await response.json() : {};
  return { response, payload };
}

async function runAnalysis() {
  const code = getEditorValue().trim();
  if (!code) {
    setState('empty');
    return;
  }

  setLoading(true);
  setState('loading');

  try {
    let { response, payload } = await postAnalyze('/analyze', code);
    if (response.status === 404) {
      ({ response, payload } = await postAnalyze('/api/analyze', code));
    }

    if (!response.ok || payload.error) {
      throw new Error(payload.error || 'Failed to analyze snippet.');
    }

    renderResult(payload);
  } catch (error) {
    errorText.textContent = error.message || 'Unexpected error while analyzing.';
    setState('error');
  } finally {
    setLoading(false);
  }
}

function setupSamples() {
  SAMPLE_CODE.forEach((sample) => {
    const btn = document.createElement('button');
    btn.className = 'sample-btn';
    btn.type = 'button';
    btn.textContent = sample.name;
    btn.addEventListener('click', () => {
      setEditorValue(sample.code);
      langSelect.value = sample.language;
      setEditorMode(LANG_MODES[sample.language] || 'python');
      setState('empty');
    });
    sampleButtons.appendChild(btn);
  });
}

function copyResult() {
  const text = [
    `Time Complexity: ${timeComplexity.textContent}`,
    `Space Complexity: ${spaceComplexity.textContent}`,
    `Language: ${detectedLanguage.textContent}`,
    `Explanation: ${explanationText.textContent}`,
  ].join('\n');

  navigator.clipboard.writeText(text).then(() => {
    const original = copyResultsBtn.textContent;
    copyResultsBtn.textContent = 'Copied';
    setTimeout(() => {
      copyResultsBtn.textContent = original;
    }, 900);
  }).catch(() => {
    copyResultsBtn.textContent = 'Copy failed';
    setTimeout(() => {
      copyResultsBtn.textContent = 'Copy';
    }, 900);
  });
}

function applyTheme(theme) {
  const isLight = theme === 'light';
  document.body.classList.toggle('light', isLight);
  if (editor) {
    editor.setOption('theme', isLight ? 'default' : 'material-darker');
  }
}

function initTheme() {
  const stored = localStorage.getItem(THEME_KEY) || 'dark';
  applyTheme(stored);
}

function initializeMotion() {
  const nodes = document.querySelectorAll('[data-motion]');
  nodes.forEach((node, index) => {
    if (!node.style.getPropertyValue('--motion-delay')) {
      node.style.setProperty('--motion-delay', `${index * 70}ms`);
    }
  });
}

themeToggle.addEventListener('click', () => {
  const next = document.body.classList.contains('light') ? 'dark' : 'light';
  localStorage.setItem(THEME_KEY, next);
  applyTheme(next);
});

langSelect.addEventListener('change', () => {
  setEditorMode(LANG_MODES[langSelect.value] || 'python');
});

clearBtn.addEventListener('click', () => {
  setEditorValue('');
  setState('empty');
  focusEditor();
});

analyzeBtn.addEventListener('click', runAnalysis);
copyResultsBtn.addEventListener('click', copyResult);

setupSamples();
initTheme();
initializeMotion();
setState('empty');
