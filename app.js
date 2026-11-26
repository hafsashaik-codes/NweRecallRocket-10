(() => {
  "use strict";

  const $ = id => document.getElementById(id);

  const uid = () =>
    window.crypto?.randomUUID?.() ||
    `id-${Date.now()}-${Math.random()}`;

  const todayKey = (time = Date.now()) => {
    const d = new Date(time);
    return `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`;
  };

  let state = window.RecallStorage.load();
  let activeCard = null;
  let deleteTarget = null;

  const allCards = () =>
    state.decks.flatMap(deck =>
      deck.cards.map(card => ({
        ...card,
        deckId: deck.id,
        deckName: deck.name
      }))
    );

  const dueCards = () =>
    allCards().filter(card => card.dueDate <= Date.now());

  function persist() {
    if (!window.RecallStorage.save(state)) {
      alert("Could not save data. Please export a backup.");
    }
  }

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);
  }

  function streak() {
    const dates = new Set(state.studyDates);
    let count = 0;
    const date = new Date();

    if (!dates.has(todayKey())) {
      date.setDate(date.getDate() - 1);
    }

    while (dates.has(todayKey(date.getTime()))) {
      count++;
      date.setDate(date.getDate() - 1);
    }

    return count;
  }

  function renderStats() {
    $("dueCount").textContent = dueCards().length;
    $("streakCount").textContent = `${streak()} 🔥`;
    $("reviewedCount").textContent = state.reviewedTotal;
    $("deckCount").textContent = state.decks.length;
  }

  function renderDecks() {

    $("deckList").innerHTML = state.decks.length
      ? state.decks.map(deck => `
        <article class="deck-card">
          <h3>${escapeHTML(deck.name)}</h3>

          <p>
            ${deck.cards.length} flashcards
          </p>

          <button class="btn"
                  data-review="${deck.id}">
            Review deck
          </button>

          <button class="btn"
                  data-delete="${deck.id}">
            Delete
          </button>
        </article>
      `).join("")
      : "<p>No decks yet. Create your first deck!</p>";

    $("cardDeck").innerHTML = state.decks.map(deck => `
      <option value="${deck.id}">
        ${escapeHTML(deck.name)}
      </option>
    `).join("");

    $("cardForm").querySelector(
      'button[type="submit"]'
    ).disabled = state.decks.length === 0;
  }

  function renderLeaderboard() {

    const learners = [
      {
        name: "You",
        count: state.reviewedTotal
      },
      {
        name: "Student A (sample)",
        count: 42
      },
      {
        name: "Student B (sample)",
        count: 31
      }
    ];

    learners.sort((a, b) => b.count - a.count);

    $("leaderboard").innerHTML = learners.map(
      learner => `
        <li>
          <strong>${escapeHTML(learner.name)}</strong>
          - ${learner.count} cards
        </li>
      `
    ).join("");
  }

  function render() {
    renderStats();
    renderDecks();
    renderLeaderboard();
    drawCurve();
  }

  function showView(name) {

    document.querySelectorAll(".view")
      .forEach(view => view.classList.add("hidden"));

    $(`${name}View`).classList.remove("hidden");

    document.querySelectorAll(".tab")
      .forEach(tab => {
        tab.classList.toggle(
          "active",
          tab.dataset.view === name
        );
      });

    if (name === "review") {
      prepareReview();
    }
  }

  function prepareReview() {

    const due = dueCards();

    $("reviewProgress").textContent =
      `${due.length} cards due`;

    $("reviewEmpty").classList.toggle(
      "hidden",
      due.length > 0
    );

    $("reviewArea").classList.toggle(
      "hidden",
      due.length === 0
    );

    if (!due.length) {
      activeCard = null;
      return;
    }

    activeCard = due[0];

    $("reviewDeckName").textContent =
      activeCard.deckName;

    $("flashQuestion").textContent =
      activeCard.question;

    $("flashAnswer").textContent =
      activeCard.answer;

    $("flashcard").classList.remove("flipped");

    $("ratingControls").classList.add("hidden");

    $("reviewMessage").textContent = "";
  }

  function flipCard() {

    if (!activeCard) return;

    $("flashcard").classList.toggle("flipped");

    $("ratingControls").classList.toggle(
      "hidden",
      !$("flashcard").classList.contains("flipped")
    );
  }

  function rateCard(quality) {

    if (!activeCard) return;

    const deck = state.decks.find(
      d => d.id === activeCard.deckId
    );

    const card = deck?.cards.find(
      c => c.id === activeCard.id
    );

    if (!card) return;

    Object.assign(
      card,
      window.RecallScheduler.schedule(card, quality)
    );

    state.reviewedTotal++;

    const today = todayKey();

    if (!state.studyDates.includes(today)) {
      state.studyDates.push(today);
    }

    persist();
    render();
    prepareReview();

    $("reviewMessage").textContent =
      dueCards().length
        ? "Saved! Next card loaded."
        : "Great work! You completed today's review.";
  }

  // Create deck

  $("newDeckBtn").addEventListener("click", () => {
    $("deckForm").classList.remove("hidden");
    $("deckName").focus();
  });

  $("cancelDeckBtn").addEventListener("click", () => {
    $("deckForm").reset();
    $("deckForm").classList.add("hidden");
  });

  $("deckForm").addEventListener("submit", event => {

    event.preventDefault();

    const name = $("deckName").value.trim();

    if (!name || name.length > 50) return;

    const exists = state.decks.some(
      deck => deck.name.toLowerCase() === name.toLowerCase()
    );

    if (exists) {
      alert("This deck already exists.");
      return;
    }

    state.decks.push({
      id: uid(),
      name,
      cards: []
    });

    persist();

    $("deckForm").reset();
    $("deckForm").classList.add("hidden");

    render();
  });

  // Add flashcard

  $("cardForm").addEventListener("submit", event => {

    event.preventDefault();

    const deck = state.decks.find(
      d => d.id === $("cardDeck").value
    );

    const question = $("questionInput").value.trim();
    const answer = $("answerInput").value.trim();

    if (!deck || !question || !answer) {
      $("cardMessage").textContent =
        "Enter all required details.";
      return;
    }

    deck.cards.push({
      id: uid(),
      question,
      answer,
      repetitions: 0,
      interval: 0,
      easeFactor: 2.5,
      dueDate: Date.now(),
      lastReviewed: null
    });

    persist();

    $("cardForm").reset();

    $("cardMessage").textContent =
      "Flashcard added successfully!";

    render();
  });

  // Deck actions

  $("deckList").addEventListener("click", event => {

    const review = event.target.closest("[data-review]");

    if (review) {
      const deck = state.decks.find(
        d => d.id === review.dataset.review
      );

      if (deck && deck.cards.some(
        card => card.dueDate <= Date.now()
      )) {
        showView("review");
      } else {
        alert("No cards are due in this deck.");
      }
    }

    const del = event.target.closest("[data-delete]");

    if (del) {

      deleteTarget = del.dataset.delete;

      const deck = state.decks.find(
        d => d.id === deleteTarget
      );

      $("dialogText").textContent =
        `Delete ${deck?.name} and all its cards?`;

      $("deckDialog").showModal();
    }
  });

  $("deckDialog").addEventListener("close", () => {

    if (
      $("deckDialog").returnValue === "confirm" &&
      deleteTarget
    ) {
      state.decks = state.decks.filter(
        d => d.id !== deleteTarget
      );

      persist();
      render();
    }

    deleteTarget = null;
  });

  // Flashcard interaction

  $("flashcard").addEventListener("click", flipCard);

  $("flashcard").addEventListener("keydown", event => {

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      flipCard();
    }
  });

  $("ratingControls").addEventListener("click", event => {

    const button = event.target.closest("[data-rating]");

    if (button) {
      rateCard(Number(button.dataset.rating));
    }
  });

  // Navigation

  document.querySelectorAll(".tab").forEach(tab => {

    tab.addEventListener("click", () => {
      showView(tab.dataset.view);
    });

  });

  // CSV import

  $("csvFile").addEventListener("change", async event => {

    const file = event.target.files?.[0];

    if (!file) return;

    $("importMessage").textContent = "";

    if (file.size > 2 * 1024 * 1024) {
      $("importMessage").textContent =
        "File too large. Maximum size is 2 MB.";
      event.target.value = "";
      return;
    }

    try {

      const result = window.RecallCSV.parseCSV(
        await file.text()
      );

      let added = 0;

      for (const item of result.cards) {

        let deck = state.decks.find(
          d => d.name.toLowerCase() === item.deck.toLowerCase()
        );

        if (!deck) {
          deck = {
            id: uid(),
            name: item.deck,
            cards: []
          };

          state.decks.push(deck);
        }

        deck.cards.push({
          id: uid(),
          question: item.question,
          answer: item.answer,
          repetitions: 0,
          interval: 0,
          easeFactor: 2.5,
          dueDate: Date.now(),
          lastReviewed: null
        });

        added++;
      }

      persist();
      render();

      $("importMessage").textContent =
        `Imported ${added} cards. ` +
        `${result.errors.length} invalid rows skipped.`;

    } catch (error) {

      $("importMessage").textContent =
        error.message || "CSV import failed.";

    } finally {

      event.target.value = "";
    }
  });

  // CSV export

  $("exportBtn").addEventListener("click", () => {

    const rows = [
      ["deck", "question", "answer"]
    ];

    state.decks.forEach(deck => {
      deck.cards.forEach(card => {
        rows.push([
          deck.name,
          card.question,
          card.answer
        ]);
      });
    });

    const csv = rows.map(row =>
      row.map(window.RecallCSV.escapeCSV).join(",")
    ).join("\r\n");

    const blob = new Blob(
      [csv],
      { type: "text/csv;charset=utf-8" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "recallrocket-flashcards.csv";
    link.click();

    URL.revokeObjectURL(url);
  });

  // Retention graph

  function drawCurve() {

    const canvas = $("retentionCanvas");
    const ctx = canvas.getContext("2d");

    const width = canvas.width;
    const height = canvas.height;

    ctx.clearRect(0, 0, width, height);

    ctx.strokeStyle = "#dfe3ee";
    ctx.lineWidth = 1;

    for (let i = 1; i < 5; i++) {
      const y = 25 + i * 45;

      ctx.beginPath();
      ctx.moveTo(45, y);
      ctx.lineTo(width - 15, y);
      ctx.stroke();
    }

    ctx.strokeStyle = "#6654d9";
    ctx.lineWidth = 4;

    ctx.beginPath();

    for (let x = 0; x <= width - 70; x += 4) {

      const y =
        20 + 190 * (1 - Math.exp(-x / 155));

      if (x === 0) {
        ctx.moveTo(45 + x, y);
      } else {
        ctx.lineTo(45 + x, y);
      }
    }

    ctx.stroke();

    ctx.fillStyle = "#69738b";
    ctx.font = "12px Arial";

    ctx.fillText("Retention", 8, 18);
    ctx.fillText(
      "Time since review",
      width - 150,
      height - 8
    );
  }

  render();

})();