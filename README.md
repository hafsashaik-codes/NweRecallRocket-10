# RecallRocket - MemoryMint Marathon

## Project Description

RecallRocket is a flashcard-based learning
application that helps students improve memory
and learning through spaced repetition.

## Features

1. Create and manage subject-wise decks.
2. Add questions and answers.
3. Interactive 3D flashcard flipping.
4. SM-2 spaced repetition algorithm.
5. Daily review system.
6. Study streak tracking.
7. Progress dashboard.
8. Memory retention curve.
9. Leaderboard demonstration.
10. CSV import and export.
11. Input validation and error handling.
12. LocalStorage data persistence.
13. Automated unit tests.

## Technologies Used

- HTML
- CSS
- JavaScript
- Browser LocalStorage
- CSV
- Node.js for testing

## How to Run

1. Open the project folder in VS Code.
2. Open index.html using Live Server.
3. Create a deck.
4. Add flashcards.
5. Navigate to Review.
6. Flip cards and rate your memory.

## Testing

Install Node.js.

Open the VS Code terminal and execute:

node tests/tests.js

Expected output:

All RecallRocket unit tests passed.

## CSV Format

The CSV file must contain:

deck,question,answer

Example:

Algorithms,What is Big-O?,Algorithm growth notation

## Storage

The application stores study data in
the browser's LocalStorage.

Data is stored locally and does not
automatically synchronize between devices.

## Future Enhancements

- Real user authentication.
- Cloud database integration.
- AI-based flashcard generation.
- Real-time multiplayer leaderboard.
- Advanced learning analytics.