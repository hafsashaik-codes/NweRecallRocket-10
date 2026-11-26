(() => {
  "use strict";

  function parseCSV(text) {

    if (typeof text !== "string" || !text.trim()) {
      throw new Error("CSV file is empty.");
    }

    const rows = [];
    let row = [];
    let field = "";
    let quoted = false;

    for (let i = 0; i < text.length; i++) {

      const ch = text[i];
      const next = text[i + 1];

      if (quoted) {
        if (ch === '"' && next === '"') {
          field += '"';
          i++;
        } else if (ch === '"') {
          quoted = false;
        } else {
          field += ch;
        }
      }

      else if (ch === '"' && field.length === 0) {
        quoted = true;
      }

      else if (ch === ",") {
        row.push(field);
        field = "";
      }

      else if (ch === "\n") {
        row.push(field);
        rows.push(row);
        row = [];
        field = "";
      }

      else if (ch !== "\r") {
        field += ch;
      }
    }

    if (quoted) {
      throw new Error(
        "CSV contains an unclosed quotation mark."
      );
    }

    row.push(field);

    if (row.some(v => v.trim() !== "")) {
      rows.push(row);
    }

    if (rows.length < 2) {
      throw new Error(
        "CSV needs a header and at least one data row."
      );
    }

    const headers = rows.shift().map(
      h => h.trim().toLowerCase()
    );

    const required = ["deck", "question", "answer"];

    required.forEach(name => {
      if (!headers.includes(name)) {
        throw new Error(
          `Missing required column: ${name}`
        );
      }
    });

    const indexes = {
      deck: headers.indexOf("deck"),
      question: headers.indexOf("question"),
      answer: headers.indexOf("answer")
    };

    const cards = [];
    const errors = [];

    rows.forEach((r, i) => {

      if (r.length !== headers.length) {
        errors.push(
          `Row ${i + 2}: incorrect number of columns.`
        );
        return;
      }

      const deck = (r[indexes.deck] || "").trim();
      const question = (r[indexes.question] || "").trim();
      const answer = (r[indexes.answer] || "").trim();

      if (!deck || !question || !answer) {
        errors.push(
          `Row ${i + 2}: missing required information.`
        );
        return;
      }

      if (
        deck.length > 50 ||
        question.length > 500 ||
        answer.length > 2000
      ) {
        errors.push(
          `Row ${i + 2}: field length exceeded.`
        );
        return;
      }

      cards.push({
        deck,
        question,
        answer
      });
    });

    return { cards, errors };
  }

  function escapeCSV(value) {
    const text = String(value ?? "");

    if (/[",\r\n]/.test(text)) {
      return `"${text.replace(/"/g, '""')}"`;
    }

    return text;
  }

  window.RecallCSV = {
    parseCSV,
    escapeCSV
  };
})();