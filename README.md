# AI Tutor

A local study interface that uses a chapter PDF to answer questions and show
one relevant diagram. The complete frontend lives in `index.html`.

## Demo video

[Watch the AI Tutor screen recording (52 seconds)](docs/ai-tutor-demo.mp4)

## Run the RAG tutor

Use Python 3.10+ and Ollama. Start Ollama, then install the two models:

```sh
ollama pull mxbai-embed-large
ollama pull llama3.2:3b
```

Install the Python dependencies and start the API from the repository root:

```sh
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python -m uvicorn server:app
```

Open <http://127.0.0.1:8000>. The first Sound question builds the local index.
You can upload another text-based PDF up to 20 MB and 100 pages. Its answers
use its own index. The six shipped diagrams belong to Sound. Opening
`index.html` directly gives an offline sample with prepared answers.

## Retrieval and citations

1. PyMuPDF extracts text blocks, orders the columns, and filters repeated
   lines and headers. Passages contain up to 125 words with 24-word overlap
   and keep their one-based PDF page number.
2. Ollama embeds the passages in batches. The API stores normalized vectors
   and passages in local JSON files under `data/`.
3. The tutor embeds the question and ranks passages by cosine similarity. It
   takes the top four and declines when the best score falls below `MIN_SIM`.
4. The system prompt in `rag.py` asks the model to use only the retrieved
   passages and report which passage IDs support its answer. The server
   validates those IDs and converts them to links to PDF pages.
5. For Sound, the server embeds the descriptions and keywords from
   `assets/diagrams.json`. It filters diagrams by the question's topic and
   compares the remaining vectors with the question. A relevant diagram appears
   with the answer. When its description scores substantially higher than the
   closest PDF passage, the tutor answers directly from the diagram.

Configure `OLLAMA_URL`, `EMBED_MODEL`, `CHAT_MODEL`, and `TUTOR_DATA_DIR` with
environment variables if needed. The relevance cutoff was checked with the
default embedding model on the Sound chapter. If you change models, rebuild
uploaded indexes and evaluate the cutoffs again. With the defaults, an existing
index is reused between restarts.

## API

- `POST /sample` loads or indexes the bundled Sound chapter.
- `POST /upload` accepts a multipart PDF in `file`.
- `POST /chat` accepts `topicId` and `question`, and returns `answer`, `sources`,
  and an optional `image`.
- `GET /images/{topicId}` lists the diagrams for a chapter.
- `/docs` provides interactive API documentation.
