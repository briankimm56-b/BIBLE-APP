const BIBLE_BOOKS = [
  "Genesis", "Exodus", "Leviticus", "Numbers", "Deuteronomy", "Joshua", "Judges", "Ruth",
  "1 Samuel", "2 Samuel", "1 Kings", "2 Kings", "1 Chronicles", "2 Chronicles", "Ezra",
  "Nehemiah", "Esther", "Job", "Psalms", "Proverbs", "Ecclesiastes", "Song of Solomon",
  "Isaiah", "Jeremiah", "Lamentations", "Ezekiel", "Daniel", "Hosea", "Joel", "Amos",
  "Obadiah", "Jonah", "Micah", "Nahum", "Habakkuk", "Zephaniah", "Haggai", "Zechariah",
  "Malachi", "Matthew", "Mark", "Luke", "John", "Acts", "Romans", "1 Corinthians",
  "2 Corinthians", "Galatians", "Ephesians", "Philippians", "Colossians", "1 Thessalonians",
  "2 Thessalonians", "1 Timothy", "2 Timothy", "Titus", "Philemon", "Hebrews", "James",
  "1 Peter", "2 Peter", "1 John", "2 John", "3 John", "Jude", "Revelation"
];

const bookSelect = document.getElementById('bookSelect');
const chapterSelect = document.getElementById('chapterSelect');
const fetchBtn = document.getElementById('fetchBtn');
const passageTitle = document.getElementById('passageTitle');
const bibleContent = document.getElementById('bibleContent');

// LocalStorage key for saved bookmarks
const SAVED_VERSES_KEY = 'bible_app_bookmarks';

// Track last loaded book/chapter and data
let lastLoaded = { book: null, chapter: null, data: null };

// Populate Books Dropdown
BIBLE_BOOKS.forEach(book => {
  const option = document.createElement('option');
  option.value = book;
  option.textContent = book;
  bookSelect.appendChild(option);
});

// Update Chapters Dropdown (1 to 150 dynamically)
function updateChapters() {
  chapterSelect.innerHTML = '';
  const count = bookSelect.value === "Psalms" ? 150 : 66; // General upper bound fallback
  for (let i = 1; i <= count; i++) {
    const opt = document.createElement('option');
    opt.value = i;
    opt.textContent = `Chapter ${i}`;
    chapterSelect.appendChild(opt);
  }
}

bookSelect.addEventListener('change', updateChapters);
updateChapters();

// Bookmarks helpers
function getBookmarks() {
  try {
    return JSON.parse(localStorage.getItem(SAVED_VERSES_KEY)) || [];
  } catch (e) {
    return [];
  }
}

function toggleBookmark(passage, verseNum, text) {
  let bookmarks = getBookmarks();
  const id = `${passage}:${verseNum}`;
  const index = bookmarks.findIndex(b => b.id === id);

  if (index > -1) {
    // Remove bookmark if already saved
    bookmarks.splice(index, 1);
  } else {
    // Add bookmark
    bookmarks.push({ id, passage, verseNum, text, timestamp: Date.now() });
  }

  localStorage.setItem(SAVED_VERSES_KEY, JSON.stringify(bookmarks));
  return index === -1; // returns true if now bookmarked
}

// Render a single verse element (returns DOM node)
function renderVerse(v, book, chapter) {
  const verseEl = document.createElement('p');
  const verseId = `${book} ${chapter}:${v.verse}`;
  const bookmarks = getBookmarks();
  const isBookmarked = bookmarks.some(b => b.id === verseId);

  verseEl.className = `p-2 rounded cursor-pointer transition flex items-start gap-2 ${
    isBookmarked ? 'bg-amber-950/50 border-l-4 border-amber-400' : 'hover:bg-gray-800/50'
  }`;

  // Build inner content using safe text insertion for the verse text
  const sup = document.createElement('sup');
  sup.className = 'text-amber-400 font-sans font-bold select-none';
  sup.textContent = v.verse;

  const span = document.createElement('span');
  span.className = 'flex-1';
  span.textContent = v.text.trim();

  const btn = document.createElement('button');
  btn.className = 'text-xs text-gray-500 hover:text-amber-400 bookmark-btn';
  btn.setAttribute('aria-label', isBookmarked ? 'Remove bookmark' : 'Add bookmark');
  btn.textContent = isBookmarked ? '★' : '☆';

  // Append children
  verseEl.appendChild(sup);
  verseEl.appendChild(span);
  verseEl.appendChild(btn);

  // Click handler to toggle highlight/bookmark (only when clicking the button)
  btn.addEventListener('click', (ev) => {
    ev.stopPropagation();
    const nowBookmarked = toggleBookmark(`${book} ${chapter}`, v.verse, v.text);
    renderPassageUI(); // re-render to reflect new state
  });

  // Optional: clicking the verse could also toggle bookmark
  verseEl.addEventListener('click', () => {
    const nowBookmarked = toggleBookmark(`${book} ${chapter}`, v.verse, v.text);
    renderPassageUI();
  });

  return verseEl;
}

// Render the currently-loaded passage into the UI
function renderPassageUI() {
  const book = lastLoaded.book;
  const chapter = lastLoaded.chapter;
  const data = lastLoaded.data;

  if (!data || !data.verses) {
    bibleContent.innerHTML = `<p class="text-gray-400 italic">Select a book and chapter to start reading...</p>`;
    return;
  }

  passageTitle.textContent = `${book} ${chapter}`;
  bibleContent.innerHTML = '';
  data.verses.forEach(v => {
    const verseNode = renderVerse(v, book, chapter);
    bibleContent.appendChild(verseNode);
  });
}

// Fetch Bible Text from Free API
async function loadPassage() {
  const book = bookSelect.value;
  const chapter = chapterSelect.value;
  lastLoaded.book = book;
  lastLoaded.chapter = chapter;

  passageTitle.textContent = `${book} ${chapter}`;
  bibleContent.innerHTML = `<p class="text-amber-400 animate-pulse">Loading scripture...</p>`;

  try {
    const encoded = encodeURIComponent(`${book} ${chapter}`);
    const response = await fetch(`https://bible-api.com/${encoded}`);
    if (!response.ok) {
      // Try to parse API error if JSON
      let bodyText = await response.text();
      try { bodyText = JSON.parse(bodyText); } catch(e){}
      throw new Error(bodyText?.error || response.statusText || 'Passage not found');
    }

    const data = await response.json();
    lastLoaded.data = data;
    renderPassageUI();
  } catch (err) {
    bibleContent.innerHTML = `<p class="text-red-400">Failed to load passage. ${err.message || ''}</p>`;
  }
}

fetchBtn.addEventListener('click', loadPassage);
// Load Genesis 1 on start
// Ensure selects default to Genesis and chapter 1
bookSelect.value = 'Genesis';
updateChapters();
chapterSelect.value = '1';
loadPassage();

// --- Search query handling (global/simple search using bible-api.com) ---
const searchInput = document.getElementById('searchInput');

async function searchBible(query) {
  if (!query || !query.trim()) return;
  const q = query.trim();
  passageTitle.textContent = `Search results for "${q}"`;
  bibleContent.innerHTML = `<p class="text-amber-400 animate-pulse">Searching scriptures...</p>`;

  try {
    // bible-api.com search endpoint (using the passage endpoint; returns verses for matching references or text)
    const response = await fetch(`https://bible-api.com/${encodeURIComponent(q)}`);
    const data = await response.json();

    if (!data.verses || data.verses.length === 0) {
      bibleContent.innerHTML = `<p class="text-gray-400">No verses found matching "${escapeHtml(q)}".</p>`;
      return;
    }

    bibleContent.innerHTML = '';
    data.verses.forEach(v => {
      const card = document.createElement('div');
      card.className = 'p-3 bg-gray-800/60 rounded border border-gray-700 space-y-1';
      const title = document.createElement('span');
      title.className = 'text-xs font-bold text-amber-400';
      title.textContent = `${v.book_name} ${v.chapter}:${v.verse}`;
      const para = document.createElement('p');
      para.className = 'text-sm text-gray-200';
      para.textContent = v.text.trim();
      card.appendChild(title);
      card.appendChild(para);
      bibleContent.appendChild(card);
    });
  } catch (err) {
    bibleContent.innerHTML = `<p class="text-red-400">Search failed. Check connection or query.</p>`;
  }
}

// Trigger search on Enter key
if (searchInput) {
  searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      searchBible(searchInput.value);
    }
  });
}

// Show bookmarks view
function showBookmarksView() {
  const bookmarks = getBookmarks();
  passageTitle.textContent = 'Saved Bookmarks & Highlights';
  bibleContent.innerHTML = '';

  if (bookmarks.length === 0) {
    bibleContent.innerHTML = `<p class="text-gray-400">No saved bookmarks yet. Tap any verse while reading to bookmark it.</p>`;
    return;
  }

  bookmarks.forEach(b => {
    const item = document.createElement('div');
    item.className = 'p-3 bg-gray-800 rounded border border-amber-500/30 flex justify-between items-start gap-4';

    const left = document.createElement('div');
    const ref = document.createElement('span');
    ref.className = 'text-xs font-bold text-amber-400';
    ref.textContent = `${b.passage}:${b.verseNum}`;
    const p = document.createElement('p');
    p.className = 'text-sm text-gray-200';
    p.textContent = b.text;

    left.appendChild(ref);
    left.appendChild(p);

    const btn = document.createElement('button');
    btn.className = 'text-red-400 hover:text-red-300 text-xs px-2 py-1 bg-gray-700 rounded';
    btn.textContent = 'Remove';
    btn.addEventListener('click', () => {
      toggleBookmark(b.passage, b.verseNum, b.text);
      showBookmarksView(); // re-render
    });

    item.appendChild(left);
    item.appendChild(btn);

    bibleContent.appendChild(item);
  });
}

const bookmarksBtn = document.getElementById('bookmarksBtn');
if (bookmarksBtn) bookmarksBtn.addEventListener('click', showBookmarksView);
