const APP_BASE_URL = "http://localhost:3000";
const CONTROL_TEXT = new Set([
  "SHUFFLE",
  "SUBMIT",
  "DESELECT ALL",
  "MISTAKES REMAINING",
  "CONNECTIONS",
  "PLAY",
  "NEW PUZZLE"
]);

const statusEl = document.getElementById("status");
const listEl = document.getElementById("word-list");
const openButton = document.getElementById("open-editor");

let detectedWords = [];

function updateList(words) {
  listEl.innerHTML = "";
  words.forEach((word) => {
    const li = document.createElement("li");
    li.textContent = word;
    listEl.appendChild(li);
  });
}

function setStatus(message) {
  statusEl.textContent = message;
}

function openEditor() {
  if (detectedWords.length !== 16) return;
  const params = new URLSearchParams({ words: detectedWords.join(",") });
  chrome.tabs.create({ url: `${APP_BASE_URL}/workshop/new?${params.toString()}` });
}

openButton.addEventListener("click", openEditor);

chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
  const tab = tabs[0];
  if (!tab || !tab.id) {
    setStatus("No active tab found.");
    return;
  }

  chrome.scripting.executeScript(
    {
      target: { tabId: tab.id },
      func: extractConnectionsWords,
      args: [Array.from(CONTROL_TEXT)]
    },
    (results) => {
      if (chrome.runtime.lastError) {
        setStatus("Unable to read this page. Open an NYT Connections board first.");
        return;
      }

      const words = results?.[0]?.result;
      if (!Array.isArray(words)) {
        setStatus("No puzzle words found.");
        return;
      }

      detectedWords = words;
      updateList(words);

      if (words.length === 16) {
        openButton.disabled = false;
        setStatus("Found 16 words.");
      } else {
        openButton.disabled = true;
        setStatus(`Found ${words.length} words. Need exactly 16 visible puzzle words.`);
      }
    }
  );
});

function extractConnectionsWords(controlWords) {
  const stopWords = new Set(controlWords);

  const selectors = [
    '[data-testid="card-label"]',
    'button[data-testid*="card"] span',
    'button[class*="Card"] span',
    'button[class*="card"] span',
    'main button span',
    'main button'
  ];

  const candidates = [];
  selectors.forEach((selector) => {
    document.querySelectorAll(selector).forEach((node) => {
      const text = (node.textContent || "").trim().replace(/\s+/g, " ");
      if (!text) return;

      const upper = text.toUpperCase();
      if (stopWords.has(upper)) return;
      if (upper.length < 2 || upper.length > 22) return;
      if (!/^[A-Z][A-Z\-\s']*[A-Z]$/.test(upper) && !/^[A-Z]$/.test(upper)) return;

      const element = node instanceof HTMLElement ? node : node.parentElement;
      if (!element) return;
      const rect = element.getBoundingClientRect();
      if (rect.width < 20 || rect.height < 20) return;

      candidates.push({ text: upper, top: rect.top, left: rect.left });
    });
  });

  const sorted = candidates
    .sort((a, b) => (a.top === b.top ? a.left - b.left : a.top - b.top))
    .map((item) => item.text);

  const unique = [];
  for (const word of sorted) {
    if (!unique.includes(word)) unique.push(word);
  }

  return unique.slice(0, 16);
}
