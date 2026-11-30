import { LaunchInput } from '../../src/type';

export const sampleData = {
    controlUsers: [
        {
        nameFirst: 'Jone',
        nameLast: 'Smith',
        email: 'hello@email.com',
        password: 'thisispassworD123!'
        },
        {
        nameFirst: 'Hello',
        nameLast: 'World',
        email: 'sample@email.com',
        password: 'somepassWord123!'
        }
    ],
    missions: [
        {
        name: 'Mission Name',
        description: 'mission_of_spmething',
        target: 'target_of_mission some freedom',
        },
        {
        name: 'Mission Name 2',
        description: 'mission random stuff',
        target: 'Do we have a target?',
        }
    ],
    astronauts: [
        {
        nameFirst: 'Armstrong',
        nameLast: 'Smith',
        rank: 'Captain',
        age: 31,
        weight: 80,
        height: 178,
        },
        {
        nameFirst: 'Adam',
        nameLast: 'Sam',
        rank: 'Expert',
        age: 40,
        weight: 78,
        height: 175,
        }
    ],
    launchVehicles: [
        {
        name: 'Saturn V',
        description: 'Multi stage rocket',
        maxCrewWeight: 500,
        maxPayloadWeight: 700,
        launchVehicleWeight: 4000,
        thrustCapacity: 1000000,
        maneuveringFuel: 10,
        },
        {
        name: 'Falcon Nine',
        description: 'Reusable booster',
        maxCrewWeight: 400,
        maxPayloadWeight: 600,
        launchVehicleWeight: 3000,
        thrustCapacity: 800000,
        maneuveringFuel: 12,
        },
        {
        name: 'Falcon Heavy',
        description: 'Heavy lift rocket',
        maxCrewWeight: 600,
        maxPayloadWeight: 900,
        launchVehicleWeight: 5000,
        thrustCapacity: 2000000,
        maneuveringFuel: 15,
        },
    ],
    launches: [
        {
        payloadDescription: 'UNSW Cubesat',
        payloadWeight: 400,
        targetDistance: 12000,
        fuelBurnRate: 20,
        thrustFuel: 1000,
        activeGravityForce: 9.8,
        },
        {
        payloadDescription: 'GPS Satellite',
        payloadWeight: 300,
        targetDistance: 20000,
        fuelBurnRate: 25,
        thrustFuel: 1200,
        activeGravityForce: 9.8,
        },
    ],
    repeat: {
        newDes: 'This is a new Description',
        newDes2: 'This is a second new Description',
        newDes3: 'This is a FINAL new Description!!',
        newMis: 'Updated Mission Name',
        newTar: 'This is a new target',
        newTar2: 'This is a second new target',
        newTar3: 'This is a FINAL new target!!',
    }
};

export const invalidData = {
    invalidId: -19378,
    invalidSessionId: 'invalidId',
    nameLong: 'Jone'.repeat(6),
    nameNumber: 'name123',
    nameShort: 'S',
    nameDup: 'Duplicate',
    nameDup2: 'Name',
    emailInvalid: 'hellojdemail.com',
    emailWrong: 'wrong@email.com',
    passwordShort: 'thi12',
    passwordInvalid: '732835633',
    passwordWrong: 'wrongpass123!',
    emptyString: '',
    passwordLetter: 'iujhewsicdd',
    rankShort: 'Cap',
    rankLong: 'C'.repeat(51),
    rankInvalid: 'Captain123',
    missionInvalid: 'missionname!@!',
    missionNameLong: 'long'.repeat(8),
    missionNameShort: 'na',
    missionDesLong: 'long'.repeat(101),
    missionTargetLong: 'long'.repeat(26),
    ageLow: 19,
    ageHigh: 61,
    weightHigh: 101,
    heighLow: 149,
    heightHigh: 201,

    lvNameTooShort: 'X',          
    lvNameTooLong: 'A'.repeat(21),    
    lvNameInvalidChar: 'Falcon9',
    lvDescTooShort: 'X',   
    lvDescTooLong: 'A'.repeat(51),    
    lvDescInvalidChar: 'Stage Two v2', 
    maxCrewWeightLow: 99,           
    maxCrewWeightHigh: 1001,  
    maxPayloadWeightLow: 99,       
    maxPayloadWeightHigh: 1001, 
    lvWeightLow: 999, 
    lvWeightHigh: 100001, 
    thrustCapacityLow: 99999, 
    thrustCapacityHigh: 10000001, 
    maneuveringFuelLow: 9,
    maneuveringFuelHigh: 101, 
  };


// below are provided sample from iter 3
export const sampleUser1 = {
    nameFirst: 'fnameOne',
    nameLast: 'lnameOne',
    email: 'user1@test.com',
    password: 'user1password'
    };

export const sampleUser2 = {
    nameFirst: 'fnameTwo',
    nameLast: 'lnameTwo',
    email: 'user2@test.com',
    password: 'user2password'
}
export const sampleMission1 = {
    name : "Mission1Name",
    description : "Mission1Desc",
    target : "Mission1Target"
};

export const sampleMission2 = {
    name : "Mission2Name",
    description : "Mission2Desc",
    target : "Mission2Target"
};

export const sampleAstronaut1 = {
    nameFirst: "James",
    nameLast: "Kirk",
    rank: "Captain",
    age: 35,
    height: 178,
    weight: 70
  };
  
export const sampleLaunchVehicle1 = {
    name: "Saturn V",
    description: "Multi-stage Booster Rocket",
    maxCrewWeight: 500,
    maxPayloadWeight: 1000,
    launchVehicleWeight: 4000,
    thrustCapacity: 1000000,
    maneuveringFuel: 10
};



export const sampleLaunch1: LaunchInput = {
    launchVehicleId : -1,
    payload: {
        description: "UNSW Cubesat",
        weight: 400
    },
    launchParameters: {
        targetDistance: 12000,
        fuelBurnRate: 20,
        thrustFuel: 1000,
        activeGravityForce: 9.8
    }
};

    