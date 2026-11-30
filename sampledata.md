# Data Model

## Example Data Store State

```javascript
let data: DataStore = {
  controlUsers: [
    {
      controlUserId: 1,
      email: "user1@test.com",
      nameFirst: "fnameOne",
      nameLast: "lnameOne",
      passwordHash: "d3a8342b09b501a6e966446bbfeaf054add9ba5722176790246f8a306743560d",
      numSuccessfulLogins: 1,
      numFailedPasswordsSinceLastLogin: 0,
      oldPasswordHashList: [],
      sessionIds: [
        "b2a70337-6864-4dfc-afec-b4d0f16bc4bd"
      ]
    }
  ],
  missions: [
    {
      missionId: 1,
      ownerControlUserId: 1,
      name: "Mission1Name",
      description: "Mission1Desc",
      target: "Mission1Target",
      timeCreated: 1775460583,
      timeLastEdited: 1775460583,
      assignedAstronautId: [
        1
      ]
    }
  ],
  astronauts: [
    {
      astronautId: 1,
      controlUserId: 1,
      nameFirst: "James",
      nameLast: "Kirk",
      rank: "Captain",
      age: 35,
      weight: 70,
      height: 178,
      timeCreated: 1775460583,
      timeLastEdited: 1775460583,
      assignedMissionId: 1
    }
  ],
  sessionCheckList: {
    "b2a70337-6864-4dfc-afec-b4d0f16bc4bd": 1 // Note: This key requires quotes because of the hyphens
  },
  launchVehicles: [
    {
      launchVehicleId: 1,
      name: "Saturn V",
      description: "Multi-stage Booster Rocket",
      maxCrewWeight: 500,
      maxPayloadWeight: 1000,
      launchVehicleWeight: 4000,
      thrustCapacity: 1000000,
      maneuveringFuel: 10,
      timeAdded: 1775460583,
      timeLastEdited: 1775460583,
      retired: false
    }
  ],
  payloads: [
    {
      payloadId: 1,
      description: "UNSW Cubesat",
      weight: 400,
      deployed: false
    }
  ],
  launches: [
    {
      launchId: 1,
      missionCopy: {
        missionId: 1,
        ownerControlUserId: 1,
        name: "Mission1Name",
        description: "Mission1Desc",
        target: "Mission1Target",
        timeCreated: 1775460583,
        timeLastEdited: 1775460583,
        assignedAstronautId: []
      },
      timeCreated: 1775460583,
      timeLastEdited: 1775460583,
      state: "READY_TO_LAUNCH",
      assignedLaunchVehicleId: 1,
      remainingLaunchVehicleManeuveringFuel: 10,
      payloadId: 1,
      allocatedAstronauts: [
        1
      ],
      launchCalculationParameters: {
        targetDistance: 12000,
        fuelBurnRate: 20,
        thrustFuel: 1000,
        activeGravityForce: 9.8
      }
    }
  ],
  messageHistory: [
    {
      launchId: 1,
      messageLog: [
        {
          astronautId: 1,
          messageId: 1,
          chatbotResponse: false,
          messageContent: "Give one safety checklist item before liftoff.",
          timeSent: 1775460586
        },
        {
          astronautId: 1,
          messageId: 2,
          chatbotResponse: true,
          messageContent: "Okay! Here's one crucial safety checklist item before liftoff:\n\n**Verify all emergency systems are functioning correctly and are readily accessible.** This includes oxygen tanks, life support, emergency power, and communication systems. A prompt response to any emergency is critical during ascent. \n\nIs there anything else you'd like to know about spacecraft safety protocols? I can provide more detail on specific checks or related procedures.",
          timeSent: 1775460586
        }
      ]
    }
  ]
};
```

## Example User Data

```typescript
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
```

## Short description of the Data Model

Here is a description of what each property of data model object does. Properties include _both_ `mission control users` and `space missions`. Properties that can only be seen from the sample outputs are included!

| Property | Type | Description |
|----------|------|-------------|
| **controlUserId** | number | Unique ID for each Mission Control user. |
| **nameFirst** | string | First name of user or astronaut. |
| **nameLast** | string | Last name of user or astronaut. |
| **email** | string | User's email address for authentication. |
| **numSuccessfulLogins** | number | Count of total successful login events. |
| **numFailedPasswordsSinceLastLogin** | number | Security counter for failed attempts since the last successful entry. |
| **passwordHash** | string | The SHA-256 (or similar) encrypted password string. |
| **oldPasswordHashList** | array (string) | History of previous password hashes to prevent reuse. |
| **sessionIds** | array (string) | List of active session tokens/IDs associated with a user. |
| **missionId** | number | Unique ID for a mission. |
| **ownerControlUserId** | number | ID of the control user who created/manages the mission. |
| **name** | string | Name of the mission or launch vehicle. |
| **description** | string | Detailed description of the mission, vehicle, or payload. |
| **target** | string | The specific objective or destination of the task. |
| **timeCreated** | number | Unix timestamp (seconds) when the entity was created. |
| **timeLastEdited** | number | Unix timestamp (seconds) of the most recent update. |
| **rank** | string | The professional rank/title of an astronaut (e.g., "Captain"). |
| **astronautId** | number | Unique ID for each astronaut. |
| **age** | number | Age of the astronaut in years. |
| **weight** | number | Weight in kg (used for launch mass calculations). |
| **height** | number | Height of the astronaut in cm. |
| **assignedMissionId** | number \| null | The ID of the mission the astronaut is currently assigned to. |
| **assignedAstronautId** | array (number) | List of astronaut IDs assigned to a specific mission. |
| **launchVehicleId** | number | Unique ID for a launch vehicle entity. |
| **maxCrewWeight** | number | Maximum capacity (kg) for astronauts. |
| **maxPayloadWeight** | number | Maximum capacity (kg) for cargo/payload. |
| **launchVehicleWeight** | number | Empty weight (kg) of the craft (dry mass). |
| **thrustCapacity** | number | Total force generated by burning thrust fuel. |
| **maneuveringFuel** | number | Starting units of fuel available for orbital adjustments. |
| **retired** | boolean | Flag indicating if a vehicle is no longer in service. |
| **payloadId** | number | Unique ID for a payload entity. |
| **deployed** | boolean | Status indicating if the payload has been released. |
| **timeOfDeployment** | number | Unix timestamp when payload was released. |
| **targetDistance** | number | Distance in meters to the launch destination. |
| **thrustFuel** | number | Units of fuel allocated specifically for the launch phase. |
| **fuelBurnRate** | number | The rate at which thrust fuel is consumed. |
| **activeGravityForce** | number | Downward gravitational force (<span dir="">9.8 m/s^2</span> by default). |
| **launchId** | number | Unique ID for a specific launch event. |
| **missionCopy** | object | A deep copy (snapshot) of the mission at the time of launch. |
| **state** | string | Current status (e.g., `READY_TO_LAUNCH`). |
| **remainingLaunchVehicleManeuveringFuel** | number | Current fuel level remaining after maneuvers. |
| **allocatedAstronauts** | array (number) | IDs of astronauts physically on board for a launch. |
| **sessionCheckList** | object | Map where key is `sessionId` and value is `controlUserId`. |

