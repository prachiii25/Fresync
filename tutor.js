const byId = id => document.getElementById(id);
const diagrams = [
  { title: "School bell", url: "assets/SchoolBellVibration.png" },
  { title: "Rubber band", url: "assets/VibrationOfRubberBand.png" },
  { title: "Vocal cords", url: "assets/VocalCordsDiagram.png" },
  { title: "Instruments", url: "assets/MusicalInstrumentsVibrationChart.png" },
  { title: "Sound waves", url: "assets/CompressionAndRefraction.png" },
  { title: "Sound reflection", url: "assets/ReflectionOfSound.png" },
];

// shortcut: the bundled chapter uses curated answers so it runs without a model; uploaded chapters use the API.
const sampleTopics = [
  [/reverberat|auditorium|draper/, "Reverberation is sound that persists because it reflects repeatedly off surfaces, such as the walls of a large hall. Sound-absorbing materials on the roof, walls and seats can reduce it.", 8],
  [/echo|reflect/, "An echo is a reflected sound that reaches your ears after the original sound. To hear it separately, the delay must be at least 0.1 seconds. At 22 °C in air, that means the reflecting surface must be about 17.2 metres away or farther.", 8, 5],
  [/vocal|voice|larynx/, "Air from the lungs passes between the vocal cords and makes them vibrate. Those vibrations produce your voice. The muscles attached to the vocal cords can make them tight or loose, changing the sound produced.", 2, 2],
  [/rubber band|pluck/, "A stretched rubber band moves rapidly back and forth when you pluck it. These vibrations make the nearby air vibrate too, producing sound you can hear.", 2, 1],
  [/sitar|flute|drum|instrument/, "Different parts vibrate in different instruments. A sitar uses vibrating strings, a flute uses a vibrating column of air, and a drum uses a vibrating membrane.", 2, 3],
  [/compress|rarefact|pressure.*wave|longitudinal/, "A compression is a region where air particles are crowded together, so pressure is higher. A rarefaction is a region where they are spread apart, so pressure is lower. These alternating regions carry the sound wave through the air.", 3, 4],
  [/pitch|loud|amplitude|frequency/, "Pitch depends on frequency. Faster vibrations make a higher-pitched sound. Loudness depends on amplitude. Larger vibrations at the same distance produce a louder sound.", 5],
  [/ultrasound|ultrasonic/, "Ultrasound is sound above 20,000 Hz. The chapter describes using it to clean hard-to-reach parts, detect flaws in metal and make images of internal organs.", 10],
  [/hear.*range|range.*hear|infrasound|infrasonic|audibl/, "Most humans hear frequencies from about 20 Hz to 20,000 Hz. Infrasound is below 20 Hz, and ultrasound is above 20,000 Hz.", 9],
  [/vacuum|space.*sound|sound.*space|sound.*(travel|propagat)|medium/, "A sound wave needs matter, such as air, water or a solid, to pass vibrations from particle to particle. A vacuum has no particles to carry those vibrations. The particles in a medium vibrate around their usual positions as the wave carries energy forward.", 4],
  [/bell|sound.*produc|produc.*sound|how.*vibrat|what is sound/, "Sound starts when an object vibrates. When a bell is struck, the bell moves back and forth rapidly. It sets the nearby air particles vibrating, and that disturbance travels outward as a sound wave.", 1, 0],
];

const sample = { title: "Sound", filename: "Sound.pdf", url: "assets/Sound.pdf", pages: 14 };
const messages = byId("messages");
const question = byId("question");
const sendButton = byId("send");
const uploadButton = byId("upload");
const dialog = byId("image-dialog");
let chapter = sample;
let busy = false;
let uploading = false;

function safeImage(url) {
  if (typeof url !== "string" || !url) return null;
  const target = new URL(url, location.href);
  return target.origin === location.origin &&
    (target.protocol === "http:" || target.protocol === "https:" || target.protocol === "file:") ? target.href : null;
}

function diagramButton(diagram) {
  const url = safeImage(diagram.url);
  if (!url) return null;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "diagram-card";
  const image = document.createElement("img");
  image.src = url;
  image.alt = "";
  const label = document.createElement("span");
  label.textContent = diagram.title;
  button.append(image, label);
  button.addEventListener("click", () => {
    byId("image-title").textContent = diagram.title;
    byId("dialog-image").src = url;
    byId("dialog-image").alt = diagram.description || diagram.title;
    dialog.showModal();
  });
  return button;
}

function syncControls() {
  sendButton.disabled = busy || uploading || question.value.trim().length < 2;
  uploadButton.disabled = busy || uploading;
  byId("sample").disabled = busy || uploading;
  byId("new-chat").disabled = busy || uploading;
  for (const prompt of document.querySelectorAll(".prompt")) prompt.disabled = busy || uploading;
}

function selectChapter(next) {
  const previous = chapter;
  chapter = next;
  if (previous.id && previous !== next) URL.revokeObjectURL(previous.url);
  const isSample = next === sample;
  document.title = next.title + " · AI Tutor";
  byId("breadcrumb").textContent = next.title;
  byId("mode").textContent = isSample ? "Sample chapter" : "Uploaded chapter";
  byId("chapter-label").textContent = isSample ? "SCIENCE · CHAPTER 11" : "UPLOADED CHAPTER";
  const title = byId("welcome-title");
  title.textContent = isSample ? "Let’s talk about " : next.title;
  if (isSample) {
    const emphasis = document.createElement("em");
    emphasis.textContent = "sound.";
    title.append(emphasis);
  }
  byId("welcome-body").textContent = isSample
    ? "Ask about vibrations, sound waves, or echoes. Use the chapter and its diagrams to see how it all fits together."
    : "Ask a question about this chapter. Open a page citation to review the source.";
  byId("cover").hidden = !isSample;
  byId("diagram-section").hidden = !isSample;
  byId("sample").setAttribute("aria-current", String(isSample));
  byId("source-link").href = next.url;
  byId("source-name").textContent = next.filename;
  byId("source-info").textContent = next.pages ? next.pages + (next.pages === 1 ? " page · PDF" : " pages · PDF") : "PDF";
  byId("composer-source").textContent = next.filename;
  byId("composer-hint").textContent = isSample ? "Sample mode · Chapter-based answers to common questions" : "Enter to send · Shift + Enter for a new line";
  question.placeholder = isSample ? "Ask a question about sound…" : "Ask a question about this chapter…";
  resetChat();
}

function resetChat() {
  question.value = "";
  byId("welcome").hidden = false;
  byId("starters").hidden = chapter !== sample;
  byId("new-chat").hidden = true;
  messages.replaceChildren();
  messages.hidden = true;
  syncControls();
}

function addMessage(author, initialText) {
  const message = document.createElement("article");
  message.className = author === "You" ? "message user" : "message";
  const name = document.createElement("strong");
  name.textContent = author;
  const text = document.createElement("p");
  text.textContent = initialText;
  message.append(name, text);
  messages.append(message);
  return { message, text };
}

async function api(path, options) {
  let response;
  try {
    response = await fetch(path, options);
  } catch {
    throw new Error("Can’t reach the tutor server. Run the frontend with the tutor API to use uploaded PDFs.");
  }
  const payload = await response.json().catch(() => null);
  if (!payload) throw new Error("The tutor API is unavailable. The sample chapter is ready to use.");
  if (!response.ok) throw new Error(typeof payload.detail === "string" ? payload.detail : "The tutor server couldn’t complete this request.");
  return payload;
}

function sampleAnswer(text) {
  const match = sampleTopics.find(([pattern]) => pattern.test(text));
  if (!match) return { answer: "The sample chapter has prepared answers about vibrations, sound waves, pitch, echoes and ultrasound. Try asking how sound is produced or why it needs a medium.", sources: [] };
  const [, answer, page, diagram] = match;
  return { answer, image: diagrams[diagram], sources: [{ page }] };
}

async function send(text) {
  if (busy || uploading || text.length < 2) return;
  busy = true;
  byId("welcome").hidden = true;
  byId("starters").hidden = true;
  byId("new-chat").hidden = false;
  messages.hidden = false;
  question.value = "";
  syncControls();
  addMessage("You", text);
  const reply = addMessage("AI Tutor", "Finding the relevant chapter material…");
  try {
    const result = chapter === sample ? sampleAnswer(text) : await api("/chat", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topicId: chapter.id, question: text }),
    });
    if (typeof result.answer !== "string" || !result.answer.trim()) throw new Error("The tutor returned an empty answer.");
    reply.text.textContent = result.answer;
    if (result.image) {
      const button = diagramButton(result.image);
      if (button) reply.message.append(button);
    }
    const pages = new Set((result.sources || []).map(source => source.page).filter(page => Number.isInteger(page) && page > 0));
    if (pages.size) {
      const citations = document.createElement("div");
      citations.className = "citations";
      for (const page of pages) {
        const link = document.createElement("a");
        link.href = chapter.url + "#page=" + page;
        link.target = "_blank";
        link.rel = "noopener";
        link.textContent = "PDF page " + page;
        citations.append(link);
      }
      reply.message.append(citations);
    }
  } catch (error) {
    reply.text.textContent = error.message;
    question.value ||= text;
  } finally {
    busy = false;
    syncControls();
    reply.message.scrollIntoView({ block: "nearest" });
  }
}

for (const diagram of diagrams) byId("diagrams").append(diagramButton(diagram));

byId("new-chat").addEventListener("click", () => {
  resetChat();
  question.focus({ preventScroll: true });
});
byId("sample").addEventListener("click", () => {
  if (chapter !== sample) {
    selectChapter(sample);
    byId("upload-status").textContent = "";
  }
});
uploadButton.addEventListener("click", () => byId("file").click());
byId("file").addEventListener("change", async event => {
  const [file] = event.target.files;
  event.target.value = "";
  if (!file || busy || uploading) return;
  const status = byId("upload-status");
  if (!/\.pdf$/i.test(file.name) || !file.size || file.size > 20 * 1024 * 1024) {
    status.textContent = "Choose a nonempty PDF up to 20 MB.";
    return;
  }
  uploading = true;
  syncControls();
  status.textContent = "Reading the chapter…";
  try {
    const body = new FormData();
    body.append("file", file);
    const result = await api("/upload", { method: "POST", body });
    if (typeof result.topicId !== "string" || !result.topicId) throw new Error("The tutor server didn’t return a chapter ID.");
    selectChapter({
      id: result.topicId, title: file.name.replace(/\.pdf$/i, ""),
      filename: file.name, url: URL.createObjectURL(file), pages: result.pages,
    });
    status.textContent = "Your chapter is ready.";
    question.focus({ preventScroll: true });
  } catch (error) {
    status.textContent = error.message;
  } finally {
    uploading = false;
    syncControls();
  }
});
question.addEventListener("input", syncControls);
question.addEventListener("keydown", event => {
  if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
    event.preventDefault();
    send(question.value.trim());
  }
});
byId("chat-form").addEventListener("submit", event => {
  event.preventDefault();
  send(question.value.trim());
});
for (const prompt of document.querySelectorAll(".prompt")) {
  prompt.addEventListener("click", () => {
    question.focus({ preventScroll: true });
    send(prompt.dataset.question);
  });
}

const wave = byId("wave").getContext("2d");
wave.lineWidth = 1.35;
for (let row = 0; row < 18; row++) {
  wave.strokeStyle = row % 3 === 0 ? "#ef9c85a6" : "#d889a26e";
  wave.beginPath();
  for (let x = 0; x <= 600; x += 3) {
    const envelope = Math.exp(-Math.pow((x - 420) / 220, 2));
    const y = 100 + row * 4 + 18 * Math.cos(x / 81) +
      envelope * (27 + row * 4.5) * Math.sin(x / 47 + row * .13);
    if (x === 0) wave.moveTo(x, y);
    else wave.lineTo(x, y);
  }
  wave.stroke();
}
