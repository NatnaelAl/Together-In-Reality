// TextCycler.ts

// import { PinchButton } from "SpectaclesInteractionKit/Components/UI/PinchButton/PinchButton";
import { Interactable } from "SpectaclesInteractionKit.lspkg/Components/Interaction/Interactable/Interactable";

/**
 * Manages the visibility of a sequence of text objects, advancing to the next one
 * when the linked PinchButton is triggered.
 */
@component
export class TextCycler extends BaseScriptComponent {
    
    // The Interactable component on the PinchButtonCapsule. 
    // We use the Interactable's events for maximum compatibility.
    @input
    @hint("Link the Interactable component from your PinchButtonCapsule object.")
    pinchInteractable: Interactable | null = null;

    // Array of SceneObjects for the text elements (Text, Text1, Text2, etc.)
    @input("SceneObject[]")
    @hint("Drag your Text, Text1, Text2, etc. Scene Objects here in order.")
    textObjects: SceneObject[] = [];

    // Tracks which text object is currently visible
    private currentTextIndex: number = 0;

    onAwake(): void {
        this.createEvent("OnStartEvent").bind(() => {
            this.init();
        });
    }

    init(): void {
        // --- Validation ---
        if (!this.pinchInteractable) {
            print("Error: Pinch Interactable is not linked. Please link the Interactable component.");
            return;
        }
        if (this.textObjects.length === 0) {
            print("Error: No text objects linked in the array.");
            return;
        }

        // --- Initial State Setup ---
        this.resetTextVisibility();
        
        // Ensure the first text is shown, as per your requirement
        this.textObjects[this.currentTextIndex].enabled = true;

        // --- Event Binding ---
        // Bind the logic to the PinchButton's trigger end event
        this.pinchInteractable.onTriggerEnd.add(() => {
            this.showNextText();
        });
        
        print("TextCycler initialized. Pinch button ready.");
    }

    /**
     * Hides all text objects in the array.
     */
    private resetTextVisibility(): void {
        for (const textObject of this.textObjects) {
            textObject.enabled = false;
        }
    }

    /**
     * Hides the current text and shows the next one in the sequence.
     */
    showNextText(): void {
        // 1. Hide the currently visible text
        this.textObjects[this.currentTextIndex].enabled = false;

        // 2. Advance the index, and wrap around to 0 if it exceeds the array length
        this.currentTextIndex++;
        if (this.currentTextIndex >= this.textObjects.length) {
            // Optional: You can choose to loop back to the first text (index 0) 
            // or just stop here by setting the index back to the last element.
            this.currentTextIndex = 0; // Loop back to the first text
            // this.currentTextIndex = this.textObjects.length - 1; // Stop at the last text
        }

        // 3. Show the new current text
        this.textObjects[this.currentTextIndex].enabled = true;

        print("Advanced to text index: " + this.currentTextIndex);
    }
}