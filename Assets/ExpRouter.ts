//
// ExperienceRouter.ts
//
import { SessionController } from "SpectaclesSyncKit.lspkg/Core/SessionController";
import { RoleSyncManager } from "./RoleSyncManager"; // Make sure path is correct

@component
export class ExperienceRouter extends BaseScriptComponent {

    // --- Inputs to link in the Inspector ---

    // 1. Drag the [RoleManager] object (itself) here
    @input public roleManager: RoleSyncManager;

    // 2. Drag the [Riddler_EXP] object here
    @input public riddlerExperienceObject: SceneObject;

    // 3. Drag the [Solver_EXP] object here
    @input public solverExperienceObject: SceneObject;

    // --- KEY CHANGE ---
    // We'll store our 'connectionId' instead of 'userId'
    private myConnectionId: string;

    onAwake(): void {
        if (!this.roleManager || !this.riddlerExperienceObject || !this.solverExperienceObject) {
            print("ExperienceRouter: ERROR! All 3 inputs must be linked in the Inspector.");
            return;
        }

        this.riddlerExperienceObject.enabled = false;
        this.solverExperienceObject.enabled = false;

        const sessionController = SessionController.getInstance();
        sessionController.notifyOnReady(() => {
            
            // --- KEY CHANGE ---
            // Get our local connection ID
            this.myConnectionId = sessionController.getLocalConnectionId();
            print(`ExperienceRouter: Session ready. My Connection ID is ${this.myConnectionId}`);
            
            this.roleManager.roleMapJson.onAnyChange.add(this.onRoleMapChanged.bind(this));
            this.onRoleMapChanged(this.roleManager.roleMapJson.currentOrPendingValue);
        });
    }

    private onRoleMapChanged(newJsonMap: string): void {
        // --- KEY CHANGE ---
        // Check for 'myConnectionId'
        if (!this.myConnectionId || !newJsonMap) {
            return;
        }

        try {
            const roleMap: {[key: string]: string} = JSON.parse(newJsonMap);

            // --- KEY CHANGE ---
            // Look up our role using our 'connectionId'
            const myRole = roleMap[this.myConnectionId];

            // (This logic is the same)
            if (myRole === "Riddler") {
                this.riddlerExperienceObject.enabled = true;
                this.solverExperienceObject.enabled = false;
            } else if (myRole === "Solver") {
                this.riddlerExperienceObject.enabled = false;
                this.solverExperienceObject.enabled = true;
            } else {
                this.riddlerExperienceObject.enabled = false;
                this.solverExperienceObject.enabled = false;
            }

        } catch (e) {
            print(`ExperienceRouter: Failed to parse role map JSON. ${e}`);
        }
    }
}