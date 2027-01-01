// @input SceneObject targetObject {"hint": "The object to unhide when code is found"}

const asrModule = require('LensStudio:AsrModule');

// CONFIGURATION
// We list all likely ways the ASR might transcribe "1783"
const ACCEPTED_VARIATIONS = [
    "1783", // Standard digit output
    "one seven eight three", // Spoken as digits
    "seventeen eighty three", // Spoken as a year
    "1 7 8 3", // Digits with pauses
    "17 83", // Mixed grouping
];

// --- EVENT HANDLERS ---

function onTranscriptionUpdate(eventArgs) {
    var rawText = eventArgs.text;
    var isFinal = eventArgs.isFinal;
    
    // Debug: Print what the glasses are hearing for troubleshooting
    print(`Hearing: ${rawText} (isFinal: ${isFinal})`);

    // Only check for the code if we have a final transcription.
    // This is optional, but helps reduce unnecessary checks on partial results.
    if (isFinal && checkTextForCode(rawText)) {
        unlockScreen();
    }
}

function onTranscriptionError(errorCode) {
    print("ASR Error: " + errorCode);
    // You might want to stop the session or inform the user here
    // stopSession();
}

// --- LOGIC FUNCTIONS ---

function checkTextForCode(inputString) {
    if (!inputString) return false;

    // 1. Convert to lowercase and remove non-word/non-space characters
    var cleanText = inputString.toLowerCase().replace(/[^\w\s]|_/g, "");

    // 2. Check our list of accepted phrases
    for (var i = 0; i < ACCEPTED_VARIATIONS.length; i++) {
        // We use .includes() for "fuzzy" matching
        if (cleanText.includes(ACCEPTED_VARIATIONS[i])) {
            return true; // Match found!
        }
    }

    return false; // No match
}

function unlockScreen() {
    print("SUCCESS: Code 1783 detected!");
    
    if (script.targetObject) {
        script.targetObject.enabled = true;
    }
    
    // Stop transcribing to save performance/battery once the puzzle is solved
    stopSession();
}

// --- SESSION CONTROL FUNCTIONS ---

function startSession() {
    var options = AsrModule.AsrTranscriptionOptions.create();
    
    // Keep the session alive briefly during silence to capture full numbers
    options.silenceUntilTerminationMs = 1500;
    
    // HighAccuracy is critical for numbers
    options.mode = AsrModule.AsrMode.HighAccuracy;
    
    // ** THE CRITICAL FIX IS HERE **
    // Ensure the function names passed to .add() exactly match the definitions above
    options.onTranscriptionUpdateEvent.add(onTranscriptionUpdate);
    options.onTranscriptionErrorEvent.add(onTranscriptionError);

    asrModule.startTranscribing(options);
    print("ASR Started: Listening for 1783...");
}

function stopSession() {
    asrModule.stopTranscribing().then(function () {
        print(`ASR Stopped successfully`);
    });
}


// --- MAIN EXECUTION ---

function onAwake() {
    // 1. Hide the object immediately on start
    if (script.targetObject) {
        script.targetObject.enabled = false;
    } else {
        print("Warning: No Target Object assigned in Inspector");
    }

    // 2. Begin the listening session
    startSession();
}

// Bind the awake event
script.createEvent("OnAwakeEvent").bind(onAwake);