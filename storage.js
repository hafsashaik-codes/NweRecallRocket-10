(() => {
  "use strict";

  const KEY = "recallrocket.memorymint.v2";

  const emptyState = () => ({
    version: 2,
    decks: [],
    reviewedTotal: 0,
    studyDates: [],
    currentUser: "You"
  });

  function validateState(data) {
    if (!data || !Array.isArray(data.decks)) {
      return emptyState();
    }

    const decks = data.decks
      .filter(d =>
        d &&
        typeof d.id === "string" &&
        typeof d.name === "string" &&
        Array.isArray(d.cards)
      )
      .map(d => ({
        id: d.id,
        name: d.name.trim().slice(0, 50),
        cards: d.cards
          .filter(c =>
            c &&
            typeof c.id === "string" &&
            typeof c.question === "string" &&
            typeof c.answer === "string"
          )
          .map(c => ({
            id: c.id,
            question: c.question.slice(0, 500),
            answer: c.answer.slice(0, 2000),
            repetitions: Math.max(0, Number(c.repetitions) || 0),
            interval: Math.max(0, Number(c.interval) || 0),
            easeFactor: Math.max(1.3, Number(c.easeFactor) || 2.5),
            dueDate: Number(c.dueDate) || Date.now(),
            lastReviewed: c.lastReviewed || null
          }))
      }));

    return {
      version: 2,
      decks,
      reviewedTotal: Math.max(0, Number(data.reviewedTotal) || 0),
      studyDates: Array.isArray(data.studyDates)
        ? data.studyDates.filter(x => typeof x === "string")
        : [],
      currentUser: "You"
    };
  }

  window.RecallStorage = {
    load() {
      try {
        const raw = localStorage.getItem(KEY);
        return validateState(raw ? JSON.parse(raw) : null);
      } catch (error) {
        console.error("Storage loading failed:", error);
        return emptyState();
      }
    },

    save(state) {
      try {
        localStorage.setItem(KEY, JSON.stringify(state));
        return true;
      } catch (error) {
        console.error("Storage saving failed:", error);
        return false;
      }
    },

    clear() {
      localStorage.removeItem(KEY);
    }
  };
})();