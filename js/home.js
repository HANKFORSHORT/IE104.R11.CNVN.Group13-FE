(function () {
  "use strict";

  const tableBody = document.getElementById("home-problems");
  if (!tableBody) return;

  function setCount(id, value) {
    const element = document.getElementById(id);
    if (element) element.textContent = Number(value).toLocaleString("en-US");
  }

  function topicsFor(problem) {
    let topics = problem.topics;
    if (typeof topics === "string") {
      try { topics = JSON.parse(topics); }
      catch { topics = []; }
    }
    return Array.isArray(topics) ? topics : [];
  }

  function showMessage(message) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 5;
    const status = document.createElement("span");
    status.setAttribute("role", "status");
    status.textContent = message;
    cell.appendChild(status);
    row.appendChild(cell);
    tableBody.replaceChildren(row);
  }

  function addCell(row, value) {
    const cell = document.createElement("td");
    cell.textContent = value;
    row.appendChild(cell);
    return cell;
  }

  function renderProblems(problems) {
    const recent = problems
      .filter(function (problem) { return problem.slug && (problem.name || problem.title); })
      .sort(function (left, right) {
        return Number(right.number || right.problem_id || 0) -
          Number(left.number || left.problem_id || 0);
      })
      .slice(0, 5);

    if (!recent.length) {
      showMessage("No public problems are available yet.");
      return;
    }

    const fragment = document.createDocumentFragment();
    recent.forEach(function (problem) {
      const row = document.createElement("tr");
      addCell(row, String(problem.number || problem.problem_id || "—"));

      const titleCell = document.createElement("td");
      const link = document.createElement("a");
      const query = new URLSearchParams({ slug: problem.slug });
      if (new URLSearchParams(location.search).get("local") === "1") {
        query.set("local", "1");
      }
      link.href = "problem-detail.html?" + query.toString();
      link.textContent = problem.name || problem.title;
      titleCell.appendChild(link);
      row.appendChild(titleCell);

      const topicCell = document.createElement("td");
      topicsFor(problem).slice(0, 3).forEach(function (topic) {
        const tag = document.createElement("span");
        tag.className = "home-tag";
        tag.textContent = topic.name || topic.slug || String(topic);
        topicCell.appendChild(tag);
      });
      if (!topicCell.childNodes.length) topicCell.textContent = "—";
      row.appendChild(topicCell);

      const difficultyCell = document.createElement("td");
      const difficulty = String(problem.difficulty || "unknown").toLowerCase();
      const badge = document.createElement("span");
      badge.className = "home-difficulty";
      if (["easy", "medium", "hard"].includes(difficulty)) {
        badge.classList.add("difficulty-" + difficulty);
      }
      badge.textContent = difficulty.charAt(0).toUpperCase() + difficulty.slice(1);
      difficultyCell.appendChild(badge);
      row.appendChild(difficultyCell);

      const rate = Number(problem.solve_rate);
      addCell(row, problem.solve_rate == null || !Number.isFinite(rate) ?
        "—" : rate.toFixed(1) + "%");
      fragment.appendChild(row);
    });
    tableBody.replaceChildren(fragment);
  }

  function renderCounts(problems) {
    const topicNames = new Set();
    const levels = new Set();
    const counts = { easy: 0, medium: 0, hard: 0 };
    problems.forEach(function (problem) {
      topicsFor(problem).forEach(function (topic) {
        const name = topic.slug || topic.name || String(topic);
        if (name) topicNames.add(name);
      });
      const difficulty = String(problem.difficulty || "").toLowerCase();
      if (difficulty) levels.add(difficulty);
      if (Object.prototype.hasOwnProperty.call(counts, difficulty)) counts[difficulty] += 1;
    });

    setCount("home-problem-count", problems.length);
    setCount("home-topic-count", topicNames.size);
    setCount("home-level-count", levels.size);
    setCount("home-catalog-count", problems.length);
    setCount("home-easy-count", counts.easy);
    setCount("home-medium-count", counts.medium);
    setCount("home-hard-count", counts.hard);
  }

  async function loadCatalog() {
    const controller = new AbortController();
    const timeout = setTimeout(function () { controller.abort(); }, window.CONFIG.REQUEST_TIMEOUT || 60000);
    try {
      const problems = await AstraAPI.request("/api/problems", { signal: controller.signal });
      if (!Array.isArray(problems)) throw new Error("Invalid problem list");
      renderCounts(problems);
      renderProblems(problems);
    } catch {
      showMessage("The problem catalog is temporarily unavailable. Try again later.");
    } finally {
      clearTimeout(timeout);
    }
  }

  loadCatalog();
})();
