import { DataStore, LaunchInput, missionLaunchState } from "../../src/type";

export const testData: DataStore = {
  controlUsers: [
    {
      controlUserId: 111,
      nameFirst: 'James',
      nameLast: 'Candy',
      email: 'james.Candy@unsw.edu.au',
      numSuccessfulLogins: 3,
      numFailedPasswordsSinceLastLogin: 1,
      passwordHash: 'Password123!',
      oldPasswordHashList: ['OldPassword'],
      sessionIds: ['jjksshdbsnsgtdx'],
    },
    {
      controlUserId: 333,
      nameFirst: 'Jone',
      nameLast: 'Smith',
      email: 'j.smith@unsw.edu.au',
      numSuccessfulLogins: 3,
      numFailedPasswordsSinceLastLogin: 1,
      passwordHash: 'Password321!',
      oldPasswordHashList: ['OldPassword'],
      sessionIds: ['hjdudcdikdxkjhb'],
    },
  ],

  missions: [
    {
      missionId: 1,
      ownerControlUserId: 111,
      name: 'Mercury',
      description: '...',
      target: 'Earth',
      timeCreated: 1,
      timeLastEdited: 1,
      assignedAstronautId: [987],
    },
    {
      missionId: 123,
      ownerControlUserId: 333,
      name: 'Jupiter',
      description: '...',
      target: 'Earth',
      timeCreated: 333,
      timeLastEdited: 632,
      assignedAstronautId: [888],
    },
  ],

  astronauts: [
    {
      astronautId: 888,
      controlUserId: 111,
      nameFirst: 'Jogn',
      nameLast: 'Smith',
      rank: 'Expert',
      age: 31,
      weight: 70,
      height: 178,
      timeCreated: 1234,
      timeLastEdited: 5678,
      assignedMissionId: 123,
    },
    {
      astronautId: 987,
      controlUserId: 333,
      nameFirst: 'Hello',
      nameLast: 'Space',
      rank: 'Robot-1',
      age: 20,
      weight: 80,
      height: 150,
      timeCreated: 1234,
      timeLastEdited: 5678,
      assignedMissionId: 1,
    },
  ],

  launchVehicles: [
  {
    launchVehicleId: 1,
    name: 'Saturn V',
    description: 'Multi stage rocket',
    timeAdded: 1,
    timeLastEdited: 1,
    maxCrewWeight: 500,
    maxPayloadWeight: 700,
    launchVehicleWeight: 4000,
    thrustCapacity: 1000000,
    maneuveringFuel: 10,
    retired: false,
  },
  {
    launchVehicleId: 2,
    name: 'Falcon Nine',
    description: 'Reusable booster',
    timeAdded: 2,
    timeLastEdited: 2,
    maxCrewWeight: 400,
    maxPayloadWeight: 600,
    launchVehicleWeight: 3000,
    thrustCapacity: 800000,
    maneuveringFuel: 12,
    retired: false,
  },
  {
    launchVehicleId: 3,
    name: 'Falcon Heavy',
    description: 'Heavy lift rocket',
    timeAdded: 3,
    timeLastEdited: 3,
    maxCrewWeight: 600,
    maxPayloadWeight: 900,
    launchVehicleWeight: 5000,
    thrustCapacity: 2000000,
    maneuveringFuel: 15,
    retired: false,
  },
],

launches: [
  {
    launchId: 1,
    missionCopy: {
      missionId: 1,
      ownerControlUserId: 111,
      name: 'Mercury',
      description: '...',
      target: 'Earth',
      timeCreated: 1,
      timeLastEdited: 1,
      assignedAstronautId: [987],
    },
    timeCreated: 1,
    timeLastEdited: 1,
    state: missionLaunchState.READY_TO_LAUNCH,
    assignedLaunchVehicleId: 1,
    remainingLaunchVehicleManeuveringFuel: 10,
    payloadId: 1,
    allocatedAstronauts: [987],
    launchCalculationParameters: {
      targetDistance: 12000,
      fuelBurnRate: 20,
      thrustFuel: 1000,
      activeGravityForce: 9.8,
    },
  },
],

payloads: [
  {
    payloadId: 1,
    description: "UNSW Cubesat",
    weight: 400,
    deployed: false,
  },
  {
    payloadId: 2,
    description: "GPS Satellite",
    weight: 300,
    deployed: false,
  },
],

  sessionCheckList: {
    jjksshdbsnsgtdx: 111,
    hjdudcdikdxkjhb: 333,
  },
};

export const sampleUser1 = {
  nameFirst: 'fnameOne',
  nameLast: 'lnameOne',
  email: 'user1@test.com',
  password: 'user1password',
};

export const sampleUser2 = {
  nameFirst: 'fnameTwo',
  nameLast: 'lnameTwo',
  email: 'user2@test.com',
  password: 'user2password',
};

export const sampleMission1 = {
  name: "Mission1Name",
  description: "Mission1Desc",
  target: "Mission1Target",
};

export const sampleMission2 = {
  name: "Mission2Name",
  description: "Mission2Desc",
  target: "Mission2Target",
};

export const sampleAstronaut1 = {
  nameFirst: "James",
  nameLast: "Kirk",
  rank: "Captain",
  age: 35,
  height: 178,
  weight: 70,
};

export const sampleLaunchVehicle1 = {
  name: "Saturn V",
  description: "Multi-stage Booster Rocket",
  maxCrewWeight: 500,
  maxPayloadWeight: 1000,
  launchVehicleWeight: 4000,
  thrustCapacity: 1000000,
  maneuveringFuel: 10,
};

export const sampleLaunch1: LaunchInput = {
  launchVehicleId: -1,
  payload: {
    description: "UNSW Cubesat",
    weight: 400,
  },
  launchParameters: {
    targetDistance: 12000,
    fuelBurnRate: 20,
    thrustFuel: 1000,
    activeGravityForce: 9.8,
  },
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
};