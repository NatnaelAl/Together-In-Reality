# Together In Reality

A two-player, co-located AR escape room for Snap Spectacles, built in Lens Studio with Spectacles Sync Kit.

Two players in the same room join one shared session. Each player is given a role, **Riddler** or **Solver**, and sees only their half of the puzzle. To escape, they have to talk to each other: the Riddler reads out clues, the Solver works through multiple-choice puzzles, and together they uncover a four-digit code. The room unlocks when a player says the code out loud.

## How it works

- **Role assignment:** The session host sorts connected players by connection ID and assigns alternating roles. It syncs the role map to every device through a Sync Kit `StorageProperty`.
- **Role-specific views:** Each device turns on only the scene objects for its own role, so the two players see different content in the same shared space.
- **Clues:** Players pinch a button to page through riddle text one step at a time.
- **Puzzles:** Pinchable answer buttons check each choice. A wrong answer shows a "try again" prompt, and a correct answer clears the question.
- **Voice unlock:** Speech recognition (VoiceML / ASR) listens for the final code, accepting both spoken and digit forms, then shows the win state.

## Key scripts (`Assets/`)

| Script | Purpose |
|---|---|
| `RoleSyncManager.ts` | Host-side role assignment, synced across devices |
| `ExpRouter.ts` | Enables the Riddler or Solver experience for the local player |
| `RoleVisibility.ts` | Shows or hides an object based on the local player's role |
| `TextCycler.ts` | Pinch-to-advance clue text |
| `QuizManager.ts`, `CorrectButton.ts`, `IncorrectButton.ts` | Multiple-choice puzzle logic |
| `VoicePasswordJS.js`, `VoicePasswordCorrect.js` | Voice-activated code unlock |

## Requirements

- Lens Studio 5.15.1+
- Spectacles OS 5.64+ (two devices for the full co-located experience)

## Running it

Open `Roles.esproj` in Lens Studio. To test multiplayer in the editor, open two Preview panels; each one simulates a player. On device, push the Lens to two pairs of Spectacles and use the Connected Lenses co-located join flow.

Built on Snap's Spectacles Sync Kit and Spectacles Interaction Kit templates.
