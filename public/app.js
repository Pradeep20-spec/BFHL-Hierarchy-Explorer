const apiBaseInput = document.getElementById("apiBase");
const nodeInput = document.getElementById("nodeInput");
const submitBtn = document.getElementById("submitBtn");
const errorBox = document.getElementById("errorBox");
const resultRoot = document.getElementById("resultRoot");
const statusChip = document.getElementById("statusChip");

const sampleData = [
  "A->B", "A->C", "B->D", "C->E", "E->F",
  "X->Y", "Y->Z", "Z->X",
  "P->Q", "Q->R",
  "G->H", "G->H", "G->I",
  "hello", "1->2", "A->"
];

apiBaseInput.value = window.location.origin;
nodeInput.value = JSON.stringify(sampleData, null, 2);

function setStatus(text) {
  statusChip.textContent = text;
}

function showError(message) {
  errorBox.hidden = false;
  errorBox.textContent = message;
}

function clearError() {
  errorBox.hidden = true;
  errorBox.textContent = "";
}

function parseInputData(raw) {
  const trimmed = raw.trim();
  if (!trimmed) {
    return [];
  }

  if (trimmed.startsWith("[")) {
    const parsed = JSON.parse(trimmed);
    if (!Array.isArray(parsed)) {
      throw new Error("JSON input must be an array.");
    }
    return parsed.map((item) => String(item));
  }

  return trimmed
    .split(/\r?\n|,/)
    .map((token) => token.trim())
    .filter((token) => token.length > 0);
}

function card(title, html) {
  const el = document.createElement("article");
  el.className = "card";
  el.innerHTML = `<div class="card-title">${title}</div>${html}`;
  return el;
}

function renderResponse(data) {
  resultRoot.innerHTML = "";

  const identityHtml = `
    <div class="badge-row">
      <span class="badge">user_id: ${data.user_id}</span>
      <span class="badge">email_id: ${data.email_id}</span>
      <span class="badge">roll: ${data.college_roll_number}</span>
    </div>
  `;
  resultRoot.appendChild(card("Identity", identityHtml));

  const summaryHtml = `
    <div class="badge-row">
      <span class="badge">total_trees: ${data.summary.total_trees}</span>
      <span class="badge">total_cycles: ${data.summary.total_cycles}</span>
      <span class="badge">largest_tree_root: ${data.summary.largest_tree_root || "-"}</span>
    </div>
  `;
  resultRoot.appendChild(card("Summary", summaryHtml));

  const invalidHtml = `<pre>${JSON.stringify(data.invalid_entries, null, 2)}</pre>`;
  resultRoot.appendChild(card("Invalid Entries", invalidHtml));

  const duplicateHtml = `<pre>${JSON.stringify(data.duplicate_edges, null, 2)}</pre>`;
  resultRoot.appendChild(card("Duplicate Edges", duplicateHtml));

  const list = document.createElement("div");
  list.className = "result-root";

  data.hierarchies.forEach((item, idx) => {
    const cycleBadge = item.has_cycle ? '<span class="badge cycle">cycle detected</span>' : "";
    const depthBadge = typeof item.depth === "number" ? `<span class="badge">depth: ${item.depth}</span>` : "";
    const html = `
      <div class="badge-row">
        <span class="badge">root: ${item.root}</span>
        ${depthBadge}
        ${cycleBadge}
      </div>
      <pre>${JSON.stringify(item.tree, null, 2)}</pre>
    `;
    list.appendChild(card(`Hierarchy ${idx + 1}`, html));
  });

  resultRoot.appendChild(list);
}

submitBtn.addEventListener("click", async () => {
  clearError();
  setStatus("loading");

  try {
    const apiBase = (apiBaseInput.value || window.location.origin).trim().replace(/\/$/, "");
    const data = parseInputData(nodeInput.value || "");

    const response = await fetch(`${apiBase}/bfhl`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ data })
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`API request failed (${response.status}): ${text}`);
    }

    const body = await response.json();
    renderResponse(body);
    setStatus("success");
  } catch (error) {
    showError(error.message || "Unexpected error while calling API.");
    setStatus("error");
  }
});
