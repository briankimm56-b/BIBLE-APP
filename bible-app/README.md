# bible-app

Simple single-page Bible reader that uses the public bible-api.com endpoint. This repository contains a minimal frontend that can fetch passages by reference (e.g. "John 3:16", "Psalm 23") and provides basic chapter navigation.

Project structure

bible-app/
├── index.html          # Main application interface
├── app.js              # Fetching Bible API, search, & chapter logic
├── style.css           # Custom styles
└── README.md           # This file

How it works

- Enter a passage in the input (examples: `John 3:16`, `Psalm 23`, `Romans 8`)
- The app GETs https://bible-api.com/{passage} and displays the returned verses.
- Prev / Next buttons attempt to navigate to the previous/next chapter by incrementing/decrementing the chapter number for the currently-displayed book.

Notes and limitations

- This is a small demo and relies on the public api at https://bible-api.com/. If you plan to use this in production, consider hosting your own Bible API or using an official/paid API with guaranteed SLA.
- The app does not yet handle chapter boundaries (e.g., trying to go beyond the final chapter of a book will show the API error). You can add a metadata endpoint to determine chapter counts if needed.

Development

- To run locally: just open `index.html` in a browser. No build step required.
- If you host the folder (e.g., GitHub Pages), use the `bible-app/` directory as the site root or move files to your repo root.

License

MIT
