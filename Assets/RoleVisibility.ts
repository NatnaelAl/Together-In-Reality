//
// RoleVisibility.ts
//

import { SessionController } from "SpectaclesSyncKit.lspkg/Core/SessionController";
import { RoleSyncManager } from "./RoleSyncManager"; // Make sure this path is correct

@component
export class RoleVisibility extends BaseScriptComponent {

    // This is the role required to see this object.
    // You will type "Riddler" for one and "Solver" for the other.
    @input public requiredRole: string = "Riddler";

    // You will drag your `[RoleManager]` object here in the Inspector
    @input public roleManager: RoleSyncManager;

    private myUserId: string;

    onAwake(): void {
        // Start hidden by default
        this.getSceneObject().enabled = false;

        if (!this.roleManager) {
            print(`RoleVisibility: ERROR! Role Manager is not linked for ${this.requiredRole}.`);
            return;
        }

        // 1. Wait for the SessionController to be ready (to get our UserID)
        const sessionController = SessionController.getInstance();
        sessionController.notifyOnReady(() => {
            this.myUserId = sessionController.getLocalUserId();
            
            // 2. Subscribe to role changes from the RoleManager
            this.roleManager.roleMapJson.onAnyChange.add(this.onRoleMapChanged.bind(this));
            
            // 3. Run an initial check, as the value might already exist
            this.onRoleMapChanged(this.roleManager.roleMapJson.currentOrPendingValue);
        });
    }

    /**
     * This function is called *any time* the roleMapJson string changes.
     */
    private onRoleMapChanged(newJsonMap: string): void {
        if (!this.myUserId || !newJsonMap) {
            return; // Not ready or no data
        }

        try {
            // Parse the JSON string back into an object
            const roleMap: {[key: string]: string} = JSON.parse(newJsonMap);

            // Look up our own role in the map
            const myRole = roleMap[this.myUserId];

            // Check if our role matches what this object requires
            if (myRole === this.requiredRole) {
                this.getSceneObject().enabled = true; // Match! Show the object.
            } else {
                this.getSceneObject().enabled = false; // No match. Hide the object.
            }
        } catch (e) {
            print(`RoleVisibility: Failed to parse role map JSON. ${e}`);
        }
    }
}