// A reference to the VoiceML Module
const voiceMLModule = require('LensStudio:VoiceMLModule');

// 1. **UPDATED INPUT:** This now takes a reference to the SceneObject that 
// contains the Text Component. This is more reliable for enabling/disabling 
// the entire visual element.
//@input SceneObject youWinObject

// The keyword we are listening for
const WIN_KEYWORD = "win_code";
const CODE_PHRASE = "1783";

// --- Setup VoiceML Options ---

// Create listening options
let options = VoiceML.ListeningOptions.create();

// Set up default speech recognizer and language
options.speechRecognizer = VoiceMLModule.SpeechRecognizer.Default;
// Assuming US English
options.languageCode = 'en_US'; 

// Enable Keyword detection
options.shouldReturnNlpKeywords = true;

// Add the code phrase to Speech Context for better recognition accuracy
let codePhrases = [CODE_PHRASE];
let boostValue = 10; // Max boost value for high accuracy
options.addSpeechContext(codePhrases, boostValue);


// --- Setup Keyword Model ---

// Define the NLP Keyword Model
let nlpKeywordModel = VoiceML.NlpKeywordModelOptions.create();

// Add the keyword group:
// WIN_KEYWORD is the internal name, [CODE_PHRASE] is the phrase/alias
nlpKeywordModel.addKeywordGroup(WIN_KEYWORD, [CODE_PHRASE]);

// Add the keyword model to the listening options
options.nlpModels = [nlpKeywordModel];


// --- VoiceML Event Handlers ---

// Utility function to handle keyword responses
let parseKeywordResponses = function (keywordResponses) {
    let keywords = [];
    for (let kIterator = 0; kIterator < keywordResponses.length; kIterator++) {
        let keywordResponse = keywordResponses[kIterator];
        if (keywordResponse.status.code === 0) { // Status OK
            for (let keywordsIterator = 0; keywordsIterator < keywordResponse.keywords.length; keywordsIterator++) {
                let keyword = keywordResponse.keywords[keywordsIterator];
                if (!keyword.includes('#SNAP_ERROR')) {
                    keywords.push(keyword);
                }
            }
        }
    }
    return keywords;
};

// This handler is called when a final transcription is received (after user finishes speaking)
let onUpdateListeningEventHandler = function (eventArgs) {
    if (!eventArgs.isFinalTranscription) {
        return; // Only process final results
    }

    // Get keyword results
    let keywordResponses = eventArgs.getKeywordResponses();
    let keywords = parseKeywordResponses(keywordResponses);

    if (keywords.length > 0) {
        for (let kIterator = 0; kIterator < keywords.length; kIterator++) {
            let detectedKeyword = keywords[kIterator];
            print("Detected Keyword: " + detectedKeyword);

            // 2. Check if the winning keyword was detected
            if (detectedKeyword === WIN_KEYWORD) {
                
                // Code to run when the code phrase is correctly recognized!
                // Check if the SceneObject is linked and is currently disabled/hidden
                if (script.youWinObject && script.youWinObject.enabled === false) {
                    script.youWinObject.enabled = true; // Set the SceneObject to enabled (visible)
                    print("!!! You Win Text Enabled !!!");
                    
                    // Stop listening after the win
                    voiceMLModule.stopListening(); 
                }
            }
        }
    }
};

// Called when the microphone input is enabled (Lens start or after a user tap)
let onListeningEnabledHandler = function () {
    print("Listening Enabled, starting recognition...");
    voiceMLModule.startListening(options);
};

// Called when the microphone input is disabled (e.g., user tap to turn off)
let onListeningDisabledHandler = function () {
    print("Listening Disabled, stopping recognition...");
    voiceMLModule.stopListening();
};

let onListeningErrorHandler = function (eventErrorArgs) {
    print('VoiceML Error: ' + eventErrorArgs.error + ' desc: ' + eventErrorArgs.description);
};


// --- Add Callbacks and Initialize ---

// Add all the event listeners
voiceMLModule.onListeningUpdate.add(onUpdateListeningEventHandler);
voiceMLModule.onListeningError.add(onListeningErrorHandler);
voiceMLModule.onListeningEnabled.add(onListeningEnabledHandler);
voiceMLModule.onListeningDisabled.add(onListeningDisabledHandler);