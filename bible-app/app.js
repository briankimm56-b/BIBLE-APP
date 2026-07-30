// app.js — fetch passages from https://bible-api.com/
// Basic features: search by passage, display verses, prev/next chapter navigation

const form = document.getElementById('search-form');
const queryInput = document.getElementById('query');
const resultEl = document.getElementById('result');
const prevBtn = document.getElementById('prev-chapter');
const nextBtn = document.getElementById('next-chapter');
const exampleButtons = document.querySelectorAll('.example');

let current = { book: null, chapter: null };

exampleButtons.forEach(btn => btn.addEventListener('click', () => {
  queryInput.value = btn.textContent.trim();
  form.requestSubmit();
}));

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const raw = queryInput.value.trim();
  if (!raw) return showHint('Please enter a passage like "John 3:16" or "Psalm 23".');
  await loadPassage(raw);
});

prevBtn.addEventListener('click', () => navigateChapter(-1));
nextBtn.addEventListener('click', () => navigateChapter(1));

async function loadPassage(passage) {
  setLoading(true);
  clearResult();
  try {
    const encoded = encodeURIComponent(passage);
    const res = await fetch(`https://bible-api.com/${encoded}`);
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`API error: ${res.status} ${res.statusText} — ${text}`);
    }
    const data = await res.json();
    renderPassage(data);
    deriveCurrentFromData(data);
  } catch (err) {
    showError(err.message || 'Failed to fetch passage.');
  } finally {
    setLoading(false);
  }
}

function renderPassage(data) {
  if (!data || !data.verses || data.verses.length === 0) {
    return showHint('No verses returned for that passage.');
  }

  const header = document.createElement('header');
  header.className = 'passage-header';
  header.innerHTML = `<h2>${escapeHtml(data.reference)}</h2><p class="meta">${escapeHtml(data.translation_name || data.translation_id || '')}</p>`;

  const verses = document.createElement('ol');
  verses.className = 'verses';
  // Group verses by chapter if the API returns multiple chapters — but bible-api usually returns one chapter or a verse range
  data.verses.forEach(v => {
    const li = document.createElement('li');
    li.className = 'verse';
    li.setAttribute('data-chapter', v.chapter);
    li.innerHTML = `<span class="vnum">${v.verse}</span> <span class="vtext">${escapeHtml(v.text)}</span>`;
    verses.appendChild(li);
  });

  resultEl.appendChild(header);
  resultEl.appendChild(verses);
}

function deriveCurrentFromData(data) {
  // Use first verse to set current book & chapter for navigation
  if (data && data.verses && data.verses.length) {
    const v = data.verses[0];
    current.book = v.book_name;
    current.chapter = v.chapter;
  }
}

function navigateChapter(delta) {
  if (!current.book || !current.chapter) return showHint('Search a passage first to enable chapter navigation.');
  const nextChapter = current.chapter + delta;
  if (nextChapter < 1) return showHint('No earlier chapter.');
  // Build a passage string like "John 4" and try to load it
  const passage = `${current.book} ${nextChapter}`;
  queryInput.value = passage;
  loadPassage(passage);
}

function setLoading(isLoading) {
  if (isLoading) {
    resultEl.innerHTML = `<p class="loading">Loading…</p>`;
  }
}

function clearResult() {
  resultEl.innerHTML = '';
}

function showHint(text) {
  resultEl.innerHTML = `<p class="hint">${escapeHtml(text)}</p>`;
}

function showError(text) {
  resultEl.innerHTML = `<p class="error">${escapeHtml(text)}</p>`;
}

// Very small sanitizer for inserting API text into the DOM
function escapeHtml(str) {
  if (!str) return '';
  return String(str).replace(/[&<>"']/g, function (s) {
    return ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    })[s];
  });
}

function init() {
  // If URL contains a hash like #John%203:16 apply it
  const hash = decodeURIComponent(location.hash.replace(/^#/, ''));
  if (hash) {
    queryInput.value = hash;
    loadPassage(hash);
  }
}

init();
