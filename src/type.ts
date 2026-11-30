export enum missionLaunchState {
    READY_TO_LAUNCH = 'READY_TO_LAUNCH',
    LAUNCHING = 'LAUNCHING',
    MANEUVERING = 'MANEUVERING',
    COASTING = 'COASTING',
    MISSION_COMPLETE = 'MISSION_COMPLETE',
    REENTRY = 'RE_ENTRY',
    ON_EARTH = 'ON_EARTH'
}

export enum missionLaunchAction {
    LIFTOFF = 'LIFTOFF',
    CORRECTION = 'CORRECTION',
    FIRE_THRUSTERS = 'FIRE_THRUSTERS',
    DEPLOY_PAYLOAD = 'DEPLOY_PAYLOAD',
    GO_HOME = 'GO_HOME',
    FAULT = 'FAULT',
    RETURN = 'RETURN',
    STABLE_ORBIT = 'ORBIT_STABLE'
}

export interface User {
    controlUserId: number;
    email: string;
    passwordHash: string;
    oldPasswordHashList: string[];
    nameFirst: string;
    nameLast: string;
    numSuccessfulLogins: number;
    numFailedPasswordsSinceLastLogin: number;
    // All controlUserSessionIds for that user; could be used laterin login/out
    sessionIds: string[];
}

export interface Mission {
    missionId: number;
    ownerControlUserId: number;
    name: string;
    description: string;
    target: string;
    timeCreated: number;
    timeLastEdited: number;
    assignedAstronautId: number[];
}

export interface Astronaut {
    astronautId: number;
    controlUserId: number;
    nameFirst: string;
    nameLast: string;
    rank: string;
    age: number;
    weight: number;
    height: number;
    timeCreated: number;
    timeLastEdited: number;
    assignedMissionId: number | null;
}

export interface LaunchVehicle {
    launchVehicleId: number; // an id for this entity
    name: string; // a name for this launch vehicle
    description: string; // a description for this launch vehicle
    maxCrewWeight: number; // maximum weight (kg) of astronauts this launch vehicle can carry
    maxPayloadWeight: number; // maximum weight (kg) of payload this launch vehicle can carry
    launchVehicleWeight: number; // weight (kg) of this launch vehicle without payload or crew
    thrustCapacity: number; // amount of force this launch vehicle generates when it burns thrustFuel
    maneuveringFuel: number; // amount of maneuvering fuel (units) this launch vehicle has to start each launch
    timeAdded: number; // created time in seconds
    timeLastEdited: number; // last time a value was edited in seconds
    retired: boolean; // is this launch vehicle active or not
    // launches?: LaunchSummary // this is computed value so it does not need to be stored
}

export interface Payload {
    payloadId : number; // an id for this entity
    description : string; // a description for this payload
    weight : number; // a weight (kg) for this payload
    deployed : boolean; // has this payload been deployed or not?
    timeOfDeployment ?: number;
    // extra properties can be added to this payload to help with the bonus tasks
}

export interface PayloadInput {
    description: string,
    weight: number
}

export interface LaunchCalcParameters {
    targetDistance: number; // distance (m) to the target destination for this launch
    thrustFuel: number; // amount of fuel that is allocated to the launch vehicle for this launch
    fuelBurnRate: number; // rate at which the launch vehicle burns its `thrustFuel`
    activeGravityForce: number; // downward force of gravity acting against the thrust capacity of the launch vehicle
}

export interface Launch {
    launchId: number; // an id for this entity
    missionCopy: Mission; // copy of the mission that this launch is based on. Note - it must be deep copy so that if the original mission is changed, this copy remains unchanged
    timeCreated: number; // time in seconds that this launch was created
    timeLastEdited: number; // time in seconds that this launch was last editted
    state : missionLaunchState; // what is the current state of this launch, always begins at 'READY_TO_LAUNCH'
    assignedLaunchVehicleId: number; // launch vehicle assigned to this launch
    remainingLaunchVehicleManeuveringFuel: number // how much maneuvering fuel is left in the launch vehicle currently assigned to this launch
    payloadId: number; // payload assigned to this launch
    allocatedAstronauts: number[] // array of astronautId's that are allocated to this launch
    launchCalculationParameters: LaunchCalcParameters
}

export interface MessageLog {
    astronautId: number; // astronaut who sent / received this chat message
    messageId: number; // an id for this message entry
    chatbotResponse: boolean; // true if this entry was sent by the chatbot
    messageContent: string; // the content of the message
    timeSent: number; // unix timestamp in seconds for when this message was created
}

export interface LaunchMessageHistory {
    launchId: number; // the active launch these messages belong to
    messageLog: MessageLog[]; // all messages recorded for this launch
}

export interface LaunchInput {
    launchVehicleId: number,
    payload: PayloadInput,
    launchParameters: LaunchCalcParameters
}

export interface DataStore {
    controlUsers: User[];
    missions: Mission[];
    astronauts: Astronaut[];
    // not sure if it is going to be useful but I feel it can be faster
    sessionCheckList: {[controlUserSessionId: string]: number}; // whereas in this array key is controlUserSessionId and value is the controlUserId
    launchVehicles: LaunchVehicle[],
    payloads: Payload[],
    launches: Launch[],
    messageHistory?: LaunchMessageHistory[]
}

export interface AuthError {
    error: string;
    errorCategory: string;
}

export interface ListRes {
    missionId: number;
    name: string;
}

export interface astronautCreateReturn {
    astronautId: number;
}

export interface LoginResponse {
    controlUserSessionId: string;
}

export interface UserDetailsResponse {
    user: {
        controlUserId: number;
        name: string;
        email: string;
        numSuccessfulLogins: number;
        numFailedPasswordsSinceLastLogin: number;
    };
}

export interface MissionIdResponse {
    missionId: number;
}

export interface astronautInfo {
    astronautId: number;
    designation: string;
}

export interface MissionInfoResponse {
    missionId: number;
    name: string;
    description: string;
    target: string;
    timeCreated: number;
    timeLastEdited: number;
    assignedAstronauts: astronautInfo[] | null;
}

export interface MissionListResponse {
    missions: Array<{ missionId: number, name: string }>;
}
