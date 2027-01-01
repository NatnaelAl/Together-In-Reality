// CorrectButton.ts

import { Interactable } from "SpectaclesInteractionKit.lspkg/Components/Interaction/Interactable/Interactable";
import { QuizManager } from "./QuizManager"; // Reference the central script

/**
 * Triggers the correct answer logic in the central QuizManager script.
 */
@component
export class CorrectButton extends BaseScriptComponent {

    @input
    @hint("The Interactable component on this button.")
    interactable: Interactable | null = null;

    @input
    @hint("The QuizManager script component.")
    quizManager: QuizManager | null = null;

    onAwake(): void {
        this.createEvent("OnStartEvent").bind(() => {
            if (this.interactable && this.quizManager) {
                // Call the central manager's function when the button is triggered
                this.interactable.onTriggerEnd.add(() => {
                    this.quizManager?.onCorrectAnswer();
                });
            } else {
                print("Error: Interactable or QuizManager not linked for CorrectButton.");
            }
        });
    }
}
