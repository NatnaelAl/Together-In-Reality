//
// RoleSyncManager.ts
//
import { SyncEntity } from "SpectaclesSyncKit.lspkg/Core/SyncEntity";
import { StorageProperty } from "SpectaclesSyncKit.lspkg/Core/StorageProperty";
import { SessionController } from "SpectaclesSyncKit.lspkg/Core/SessionController";

@component
export class RoleSyncManager extends BaseScriptComponent { 
    
    public roleMapJson: StorageProperty<string>;
    private syncEntity: SyncEntity;
    private sessionController: SessionController;
    
    // --- THIS IS THE NEW LOGIC ---
    // A simple flag to track if we are the host
    private isHost: boolean = false;
    private lastKnownUserCount: number = 0;
    
    onAwake(): void {
        // Request ownership on creation
        this.syncEntity = new SyncEntity(this as any, null, true);
        
        this.roleMapJson = StorageProperty.manualString("roleMap", "{}");
        this.syncEntity.addStorageProperty(this.roleMapJson);

        this.syncEntity.notifyOnReady(() => {
            this.onEntityReady();
        });
    }

    private onEntityReady(): void {
        print("RoleSyncManager: SyncEntity is ready.");
        this.sessionController = SessionController.getInstance();
        
        // Listen for ownership changes
        this.syncEntity.onOwnerUpdated.add(() => {
            this.onOwnershipChanged();
        });
        
        // Run the check immediately
        this.onOwnershipChanged();
        
        // --- THIS IS THE NEW LOGIC ---
        // Start the update loop for *everyone*.
        // The loop itself will check the 'isHost' flag.
        this.createEvent("UpdateEvent").bind(this.onUpdate.bind(this));
    }

    /**
     * This function is called any time the owner changes.
     */
    private onOwnershipChanged(): void {
        if (this.syncEntity.doIOwnStore()) {
            // We are the new owner (the Host)!
            print("RoleSyncManager: I am now the Host.");
            this.isHost = true;
            
            // Run an immediate role assignment
            this.assignRoles(); 
        } else {
            // We are not the owner (or we just lost ownership)
            print("RoleSyncManager: I am no longer the Host.");
            this.isHost = false;
            
            // Reset user count so the *new* host will re-assign
            this.lastKnownUserCount = 0; 
        }
    }

    /**
     * This is the update loop, runs every frame for everyone.
     */
    private onUpdate(): void {
        // --- THIS IS THE GUARD CLAUSE ---
        // Only the Host will execute the code below.
        if (!this.isHost) {
            return;
        }

        const userCount = this.sessionController.getUsers().length;
        
        // If the user count hasn't changed, do nothing.
        if (userCount === this.lastKnownUserCount) {
            return;
        }

        // A user joined or left! Re-assign all roles.
        this.assignRoles();
    }
    
    /**
     * Host-only function to read the user list and assign roles.
     */
    private assignRoles(): void {
        if (!this.isHost) {
            return;
        }
        
        print("RoleSyncManager: User count changed. Re-assigning roles using Connection ID.");
        
        // This 'users' array contains UserInfo objects
        const users = this.sessionController.getUsers();
        this.lastKnownUserCount = users.length;

        // --- KEY CHANGE ---
        // Sort by 'connectionId' instead of 'userId'
        const sortedUsers = users.sort((a, b) => a.connectionId.localeCompare(b.connectionId));
        
        let roleMap: {[key: string]: string} = {};
        
        sortedUsers.forEach((user, index) => {
            const role = (index % 2 === 0) ? "Riddler" : "Solver";

            // --- KEY CHANGE ---
            // Use 'user.connectionId' as the key in the map
            roleMap[user.connectionId] = role;
        });

        const jsonString = JSON.stringify(roleMap);
        this.roleMapJson.pendingValue = jsonString;
        print(`RoleSyncManager: Roles reassigned: ${jsonString}`);
    }
}