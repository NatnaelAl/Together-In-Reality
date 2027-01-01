// QuizManager.ts

/**
 * Manages the quiz logic: Hides all buttons on the correct answer and shows/hides
 * a "Try Again" message on incorrect/correct answers, respectively.
 */
@component
export class QuizManager extends BaseScriptComponent {

    // Array to hold ALL button Scene Objects (PinchButtonCapsules)
    @input("SceneObject[]")
    @hint("Drag all PinchButtonCapsule objects here.")
    allButtons: SceneObject[] = [];

    // The Scene Text object for the "Try Again" message
    @input
    @hint("The Screen Text object for the 'Are you sure?' message. Must be initially disabled.")
    messageTextObject: SceneObject | null = null;
    
    // The text content of the message
    @input("string", "Are you sure? Try again")
    @hint("The text content of the message.")
    messageText: string = "Are you sure? Try again";
    
    onAwake(): void {
        this.createEvent("OnStartEvent").bind(() => {
            if (this.messageTextObject && this.messageTextObject.getComponent("Text")) {
                // Set the initial text content and ensure the message is hidden
                this.messageTextObject.getComponent("Text").text = this.messageText;
                this.messageTextObject.enabled = false;
            }
        });
    }

    /**
     * Called by the CorrectButton script when the user selects the right option.
     * This function hides the "Try Again" message and all buttons.
     */
    public onCorrectAnswer(): void {
        print("Correct Answer Selected! Hiding message and all buttons.");
        
        // 1. Hide the "Try Again" message (Fix for initial wrong selection)
        this.hideMessage(); 

        // 2. Hide all buttons to complete the interaction
        for (const button of this.allButtons) {
            button.enabled = false;
        }

        // Add win/continue logic here
    }

    /**
     * Called by the IncorrectButton script when the user selects a wrong option.
     * This function only shows the "Try Again" message.
     */
    public onIncorrectAnswer(): void {
        print("Incorrect Answer Selected! Showing 'Try Again' message.");
        
        // Show the message if it's hidden
        if (this.messageTextObject) {
            this.messageTextObject.enabled = true;
        }
    }

    /**
     * Hides the message text object.
     */
    private hideMessage(): void {
        if (this.messageTextObject) {
            this.messageTextObject.enabled = false;
        }
    }
}