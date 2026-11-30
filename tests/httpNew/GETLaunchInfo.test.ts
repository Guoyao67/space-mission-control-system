// checks all the values for 400 errors ::
    // launchVehicleId is valid

// checks for 401 errors::
    // controlUserSessionId is not valid or is empty

// Test Structure

// setup (beforeEach)
    //  use clearRequest to reset the dataStore  
    //  use adminAuthRegisterRequest to create a user
    //  use that controlUserSessionId to manage the rest of our tests
    //  use adminLaunchVehicleCreate to create a launchVehicle

// additional functions
    // None

// Success tests
    //  1. check valid output with valid input
    //  2. No dataStore modification checks needed as we are doing a GET request

// Error tests
    // at least 1 for each of the conditions in the swagger
    // make sure to check for the appropriate status code in the error 
    // three types of tests:
        // strings:
            // 1. content is made of expected characters
            // 2. length of string is within expected length
        // numbers:
            // 1. numbers fall within expected boundaries


import { adminAstronautCreate } from '../../src/astronaut';
import {
    clearRequest,
    adminAuthRegisterRequest,
    adminMissionCreateRequest,
    adminLaunchVehicleCreateRequest,
    adminLaunchCreateRequest,
    adminLaunchInfoRequest,
    adminAstronautAssignAstronautRequest,
    adminAstronautCreateRequest,
} from './requestHelpers';
import { sampleData, invalidData} from './sampleTestData';

const sampleUser1 = sampleData.controlUsers[0];
const sampleUser2 = sampleData.controlUsers[1];
const sampleLaunch1 = sampleData.launches[0];
const sampleLaunchVehicle1 = sampleData.launchVehicles[0];
const sampleMission1 = sampleData.missions[0];
const sampleMission2 = sampleData.missions[1];
const sampleAstro = sampleData.astronauts[0];
    

let controlUserSessionId: string;
let missionId: number;
let launchVehicleId: number;
let launchId: number;

describe('GET LaunchInfo', () => {
beforeEach(() => {
    clearRequest();

    const regRes = adminAuthRegisterRequest(
    sampleUser1.email,
    sampleUser1.password,
    sampleUser1.nameFirst,
    sampleUser1.nameLast
    );
    expect(regRes.statusCode).toBe(200);
    controlUserSessionId = JSON.parse(regRes.body.toString()).controlUserSessionId;

    const missionRes = adminMissionCreateRequest(
    controlUserSessionId,
    sampleMission1.name,
    sampleMission1.description,
    sampleMission1.target
    );
    expect(missionRes.statusCode).toBe(200);
    missionId = JSON.parse(missionRes.body.toString()).missionId;

    const lvRes = adminLaunchVehicleCreateRequest(
    controlUserSessionId,
    sampleLaunchVehicle1.name,
    sampleLaunchVehicle1.description,
    sampleLaunchVehicle1.maxCrewWeight,
    sampleLaunchVehicle1.maxPayloadWeight,
    sampleLaunchVehicle1.launchVehicleWeight,
    sampleLaunchVehicle1.thrustCapacity,
    sampleLaunchVehicle1.maneuveringFuel
    );
    expect(lvRes.statusCode).toBe(200);
    launchVehicleId = JSON.parse(lvRes.body.toString()).launchVehicleId;

    const astroCreateRes = adminAstronautCreateRequest(controlUserSessionId, sampleAstro.nameFirst, sampleAstro.nameLast, sampleAstro.rank, sampleAstro.age, sampleAstro.weight, sampleAstro.height);
    expect(astroCreateRes.statusCode).toBe(200);
    const astroId = JSON.parse(astroCreateRes.body.toString()).astronautId;
    const assAstroRes = adminAstronautAssignAstronautRequest(controlUserSessionId, missionId, astroId);

    expect(assAstroRes.statusCode).toBe(200);

    const launchRes = adminLaunchCreateRequest(
        controlUserSessionId,
        missionId,
        {
            launchVehicleId: launchVehicleId,
            payload: {
                description: sampleLaunch1.payloadDescription,
                weight: sampleLaunch1.payloadWeight,
            },
            launchParameters: {
                targetDistance: sampleLaunch1.targetDistance,
                fuelBurnRate: sampleLaunch1.fuelBurnRate,
                thrustFuel: sampleLaunch1.thrustFuel,
                activeGravityForce: sampleLaunch1.activeGravityForce,
            }
        }
    );
    expect(launchRes.statusCode).toBe(200);
    launchId = JSON.parse(launchRes.body.toString()).launchId;
});

describe('Success Tests', () => {
    test('Correct output', () => {
        const res = adminLaunchInfoRequest(controlUserSessionId, missionId, launchId);
        expect(res.statusCode).toBe(200);

        const body = JSON.parse(res.body.toString());

        // toplevel
        expect(body.launchId).toBe(launchId);
        expect(body.state).toBe('READY_TO_LAUNCH');
        expect(typeof body.timeCreated).toBe('number');

        // missionCopy
        expect(body.missionCopy.missionId).toBe(missionId);
        expect(body.missionCopy.name).toBe(sampleMission1.name);
        expect(body.missionCopy.description).toBe(sampleMission1.description);
        expect(body.missionCopy.target).toBe(sampleMission1.target);
        expect(body.missionCopy.assignedAstronauts).toHaveProperty('[0].astronautId');
        expect(body.missionCopy.assignedAstronauts).toHaveProperty('[0].astronautId');
        expect(typeof body.missionCopy.timeCreated).toBe('number');
        expect(typeof body.missionCopy.timeLastEdited).toBe('number');

        // launchVehicle sub-object
        expect(body.launchVehicle.launchVehicleId).toBe(launchVehicleId);
        expect(body.launchVehicle.name).toBe(sampleLaunchVehicle1.name);
        expect(body.launchVehicle.maneuveringFuelRemaining).toBe(sampleLaunchVehicle1.maneuveringFuel);

        // payload sub-object
        expect(typeof body.payload.payloadId).toBe('number');
        expect(body.payload.description).toBe(sampleLaunch1.payloadDescription);
        expect(body.payload.weight).toBe(sampleLaunch1.payloadWeight);
        expect(body.payload.deployed).toBe(false);

        // launchCalculationParameters
        expect(body.launchCalculationParameters.targetDistance).toBe(sampleLaunch1.targetDistance);
        expect(body.launchCalculationParameters.fuelBurnRate).toBe(sampleLaunch1.fuelBurnRate);
        expect(body.launchCalculationParameters.thrustFuel).toBe(sampleLaunch1.thrustFuel);
        expect(body.launchCalculationParameters.activeGravityForce).toBe(sampleLaunch1.activeGravityForce);

        // no astronauts allocated yet
        expect(body.allocatedAstronauts).toEqual([]);
    });
});


describe('Expected Error Tests', () => {
    test('401: controlUserSessionId is empty string', () => {
    const res = adminLaunchInfoRequest(invalidData.emptyString, missionId, launchId);
    expect(res.statusCode).toBe(401);
    expect(JSON.parse(res.body.toString())).toEqual({ error: expect.any(String) });
    });

    test('401: controlUserSessionId is invalid', () => {
    const res = adminLaunchInfoRequest(invalidData.invalidSessionId, missionId, launchId);
    expect(res.statusCode).toBe(401);
    expect(JSON.parse(res.body.toString())).toEqual({ error: expect.any(String) });
    });

    test('403: missionId does not exist', () => {
    const res = adminLaunchInfoRequest(controlUserSessionId, invalidData.invalidId, launchId);
    expect(res.statusCode).toBe(403);
    expect(JSON.parse(res.body.toString())).toEqual({ error: expect.any(String) });
    });

    test('403: missionId belongs to a different user', () => {
    const regB = adminAuthRegisterRequest(
        sampleUser2.email,
        sampleUser2.password,
        sampleUser2.nameFirst,
        sampleUser2.nameLast
    );
    expect(regB.statusCode).toBe(200);
    const sessionB = JSON.parse(regB.body.toString()).controlUserSessionId;

    const res = adminLaunchInfoRequest(sessionB, missionId, launchId);
    expect(res.statusCode).toBe(403);
    expect(JSON.parse(res.body.toString())).toEqual({ error: expect.any(String) });
    });

    test('400: launchId does not exist', () => {
    const res = adminLaunchInfoRequest(controlUserSessionId, missionId, invalidData.invalidId);
    expect(res.statusCode).toBe(400);
    expect(JSON.parse(res.body.toString())).toEqual({ error: expect.any(String) });
    });

    test('400: launchId belongs to a different mission', () => {
    // create a second mission with its own launch so the launchId is real but wrong mission
    const mission2Res = adminMissionCreateRequest(
        controlUserSessionId,
        sampleMission2.name,
        sampleMission2.description,
        sampleMission2.target
    );
    expect(mission2Res.statusCode).toBe(200);
    const missionId2 = JSON.parse(mission2Res.body.toString()).missionId;

    // need a fresh launch vehicle (vehicles can only be in one active launch)
    const lv2Res = adminLaunchVehicleCreateRequest(
        controlUserSessionId,
        sampleLaunchVehicle1.name + ' B',
        sampleLaunchVehicle1.description,
        sampleLaunchVehicle1.maxCrewWeight,
        sampleLaunchVehicle1.maxPayloadWeight,
        sampleLaunchVehicle1.launchVehicleWeight,
        sampleLaunchVehicle1.thrustCapacity,
        sampleLaunchVehicle1.maneuveringFuel
    );
    expect(lv2Res.statusCode).toBe(200);
    const launchVehicleId2 = JSON.parse(lv2Res.body.toString()).launchVehicleId;
    const launch2Res = adminLaunchCreateRequest(
        controlUserSessionId,
        missionId2,
        {
            launchVehicleId: launchVehicleId2,
            payload: {
                description: sampleLaunch1.payloadDescription,
                weight: sampleLaunch1.payloadWeight,
            },
            launchParameters: {
                targetDistance: sampleLaunch1.targetDistance,
                fuelBurnRate: sampleLaunch1.fuelBurnRate,
                thrustFuel: sampleLaunch1.thrustFuel,
                activeGravityForce: sampleLaunch1.activeGravityForce,
            }
        }
    );
    expect(launch2Res.statusCode).toBe(200);
    const launchId2 = JSON.parse(launch2Res.body.toString()).launchId;

    // launchId2 is real but belongs to missionId2, not missionId -> 400
    const res = adminLaunchInfoRequest(controlUserSessionId, missionId, launchId2);
    expect(res.statusCode).toBe(400);
    expect(JSON.parse(res.body.toString())).toEqual({ error: expect.any(String) });
    });

});
});
