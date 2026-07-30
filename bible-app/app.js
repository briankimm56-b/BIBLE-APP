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

// Fetch Bible Text from Free API
async function loadPassage() {
  const book = bookSelect.value;
  const chapter = chapterSelect.value;
  
  passageTitle.textContent = `${book} ${chapter}`;
  bibleContent.innerHTML = `<p class="text-amber-400 animate-pulse">Loading scripture...</p>`;

  try {
    const response = await fetch(`https://bible-api.com/${encodeURIComponent(book)}+${chapter}`);
    if (!response.ok) throw new Error("Passage not found");

    const data = await response.json();
    
    bibleContent.innerHTML = '';
    data.verses.forEach(v => {
      const verseEl = document.createElement('p');
      verseEl.className = 'hover:bg-gray-800/50 p-1 rounded transition';
      verseEl.innerHTML = `<sup class="text-amber-400 font-sans mr-1 font-bold">${v.verse}</sup> ${v.text.trim()}`;
      bibleContent.appendChild(verseEl);
    });
  } catch (err) {
    bibleContent.innerHTML = `<p class="text-red-400">Failed to load passage. Please check your network or selection.</p>`;
  }
}

fetchBtn.addEventListener('click', loadPassage);
// Load Genesis 1 on start
loadPassage();
