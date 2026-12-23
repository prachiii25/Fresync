# AI Tutor

Open `index.html` in a browser or serve this directory with
`python3 -m http.server 8000` and visit `http://localhost:8000`.

The built-in Sound chapter runs offline. Try the four starter questions or ask
about the school bell, rubber band, vocal cords, ultrasound, or why sound needs
a medium. Answers link to PDF pages and include an inline diagram when relevant.
The diagram gallery opens full-size versions of the supplied illustrations.

## Connect a tutor backend

Serve this frontend and its `assets/` directory from the same origin as the
tutor API. With the handout’s FastAPI layout, copy this frontend into the
server’s `static/` directory and serve `static/index.html` at `/`.

- `POST /upload` accepts multipart form data with a PDF in `file`. It returns
  `{ "topicId": "...", "pages": 14 }`.
- `POST /chat` accepts JSON with `topicId` and `question`. It returns `answer`,
  optional `sources` with PDF page numbers, and an optional `image` with a
  same-origin `url` and `title`.

The included sample uses curated explanations. Custom PDF indexing and model
responses require the tutor API.
