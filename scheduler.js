(() => {
  "use strict";

  function schedule(card, quality, now = Date.now()) {

    if (
      !Number.isInteger(quality) ||
      quality < 0 ||
      quality > 5
    ) {
      throw new RangeError(
        "Rating must be between 0 and 5."
      );
    }

    const next = { ...card };

    let repetitions = Math.max(
      0,
      Number(next.repetitions) || 0
    );

    let interval = Math.max(
      0,
      Number(next.interval) || 0
    );

    let ease = Number(next.easeFactor) || 2.5;

    if (quality < 3) {
      repetitions = 0;
      interval = 1;
    } else {
      if (repetitions === 0) {
        interval = 1;
      } else if (repetitions === 1) {
        interval = 6;
      } else {
        interval = Math.max(
          1,
          Math.round(interval * ease)
        );
      }

      repetitions++;
    }

    ease = Math.max(
      1.3,
      ease + (
        0.1 -
        (5 - quality) *
        (0.08 + (5 - quality) * 0.02)
      )
    );

    const due = new Date(now);
    due.setDate(due.getDate() + interval);

    next.repetitions = repetitions;
    next.interval = interval;
    next.easeFactor = Number(ease.toFixed(2));
    next.lastReviewed = now;
    next.dueDate = due.getTime();

    return next;
  }

  window.RecallScheduler = {
    schedule
  };
})();