// checks all the values for 400 errors ::
    // Name contains characters other than lowercase letters, uppercase letters, spaces, hyphens, or apostrophes
    // Name is less than 2 characters or more than 20 characters
    // Description contains characters other than lowercase letters, uppercase letters, spaces, hyphens, or apostrophes
    // Description is less than 2 characters or more than 50 characters
    // maximumCrewWeight < 100 or > 1000
    // maximumPayloadWeight < 100 or > 1000
    // launchVehicleWeight < 1000 or > 100000
    // thrustCapacity < 100000 or > 10000000
    // maneuveringFuel < 10 or > 100

// checks for 401 errors::
    // controlUserSessionId is not valid or is empty

// Test Structure

// setup (beforeEach)
    //  use clearRequest to reset the dataStore  
    //  use adminAuthRegisterRequest to create a user
    //  use that controlUserSessionId to manage the rest of our tests

// additional functions
    //  use GET LaunchVehicleInfo to test if our datastore has been modified

// Success tests
    //  1. check valid output with valid input expect(launchVehicleId).toEqual(expect.any(Number))
    //  2. datastore modification check - use GET LaunchVehicleInfo to help with this

// Error tests
    // at least 1 for each of the conditions in the swagger
    // make sure to check for the appropriate status code in the error 
    // three types of tests:
        // strings:
            // 1. content is made of expected characters
            // 2. length of string is within expected length
        // numbers:
            // 1. numbers fall within expected boundaries

import { clearRequest, 
    adminAuthRegisterRequest,
    adminLaunchVehicleCreateRequest,
} from './requestHelpers';


import {
    sampleUser1,
    sampleUser2,
    sampleMission1,
    sampleMission2,
    sampleAstronaut1,
    sampleLaunchVehicle1
} from './sampleTestData';

describe(`POST LVCreate`, () => {
    let controlUserSessionId: string;

    beforeEach( () => {
        clearRequest();

        const registerRes = adminAuthRegisterRequest(
            sampleUser1.email,
            sampleUser1.password,
            sampleUser1.nameFirst,
            sampleUser1.nameLast
        );
        expect(registerRes.statusCode).toBe(200);
        controlUserSessionId = JSON.parse(registerRes.body.toString()).controlUserSessionId;
    });

    describe(`Success Tests`, () => {
        test(`Correct output`, () => {
            const res = adminLaunchVehicleCreateRequest(
                controlUserSessionId,
                sampleLaunchVehicle1.name,
                sampleLaunchVehicle1.description,
                sampleLaunchVehicle1.maxCrewWeight,
                sampleLaunchVehicle1.maxPayloadWeight,
                sampleLaunchVehicle1.launchVehicleWeight,
                sampleLaunchVehicle1.thrustCapacity,
                sampleLaunchVehicle1.maneuveringFuel
            );

            expect(res.statusCode).toBe(200);
            const body = JSON.parse(res.body.toString());
            expect(body.launchVehicleId).toEqual(expect.any(Number));
        });
        
        test(`Correct datastore update`, () => {
            const createRes1 = adminLaunchVehicleCreateRequest(
                controlUserSessionId,
                sampleLaunchVehicle1.name,
                sampleLaunchVehicle1.description,
                sampleLaunchVehicle1.maxCrewWeight,
                sampleLaunchVehicle1.maxPayloadWeight,
                sampleLaunchVehicle1.launchVehicleWeight,
                sampleLaunchVehicle1.thrustCapacity,
                sampleLaunchVehicle1.maneuveringFuel
            );

            expect(createRes1.statusCode).toBe(200);
            const createBody1 = JSON.parse(createRes1.body.toString());

            const createRes2 = adminLaunchVehicleCreateRequest(
                controlUserSessionId,
                `${sampleLaunchVehicle1.name} II`,
                sampleLaunchVehicle1.description,
                sampleLaunchVehicle1.maxCrewWeight,
                sampleLaunchVehicle1.maxPayloadWeight,
                sampleLaunchVehicle1.launchVehicleWeight,
                sampleLaunchVehicle1.thrustCapacity,
                sampleLaunchVehicle1.maneuveringFuel
            );

            expect(createRes2.statusCode).toBe(200);
            const createBody2 = JSON.parse(createRes2.body.toString());
            expect(createBody1.launchVehicleId).toEqual(expect.any(Number));
            expect(createBody2.launchVehicleId).toEqual(expect.any(Number));
        });
    });

    describe(`Expected Error Tests`, () => {
        test(`Valid ControlUserSessionId`, () => {
            const res = adminLaunchVehicleCreateRequest(
                'invalid-session-id',
                sampleLaunchVehicle1.name,
                sampleLaunchVehicle1.description,
                sampleLaunchVehicle1.maxCrewWeight,
                sampleLaunchVehicle1.maxPayloadWeight,
                sampleLaunchVehicle1.launchVehicleWeight,
                sampleLaunchVehicle1.thrustCapacity,
                sampleLaunchVehicle1.maneuveringFuel
            );

            expect(res.statusCode).toBe(401);
            expect(JSON.parse(res.body.toString())).toHaveProperty('error');
        });

        test(`Valid name content test`, () => {
            const res = adminLaunchVehicleCreateRequest(
                controlUserSessionId,
                'Saturn@V',
                sampleLaunchVehicle1.description,
                sampleLaunchVehicle1.maxCrewWeight,
                sampleLaunchVehicle1.maxPayloadWeight,
                sampleLaunchVehicle1.launchVehicleWeight,
                sampleLaunchVehicle1.thrustCapacity,
                sampleLaunchVehicle1.maneuveringFuel
            );

            expect(res.statusCode).toBe(400);
            expect(JSON.parse(res.body.toString())).toHaveProperty('error');
        });

        test(`Valid name length test`, () => {
            const res = adminLaunchVehicleCreateRequest(
                controlUserSessionId,
                'A',
                sampleLaunchVehicle1.description,
                sampleLaunchVehicle1.maxCrewWeight,
                sampleLaunchVehicle1.maxPayloadWeight,
                sampleLaunchVehicle1.launchVehicleWeight,
                sampleLaunchVehicle1.thrustCapacity,
                sampleLaunchVehicle1.maneuveringFuel
            );

            expect(res.statusCode).toBe(400);
            expect(JSON.parse(res.body.toString())).toHaveProperty('error');
        });

        test(`Valid description content test`, () => {
            const res = adminLaunchVehicleCreateRequest(
                controlUserSessionId,
                sampleLaunchVehicle1.name,
                'Bad_Description_#',
                sampleLaunchVehicle1.maxCrewWeight,
                sampleLaunchVehicle1.maxPayloadWeight,
                sampleLaunchVehicle1.launchVehicleWeight,
                sampleLaunchVehicle1.thrustCapacity,
                sampleLaunchVehicle1.maneuveringFuel
            );

            expect(res.statusCode).toBe(400);
            expect(JSON.parse(res.body.toString())).toHaveProperty('error');
        });

        test(`Valid description length test`, () => {
            const res = adminLaunchVehicleCreateRequest(
                controlUserSessionId,
                sampleLaunchVehicle1.name,
                ''.padStart(51, 'a'),
                sampleLaunchVehicle1.maxCrewWeight,
                sampleLaunchVehicle1.maxPayloadWeight,
                sampleLaunchVehicle1.launchVehicleWeight,
                sampleLaunchVehicle1.thrustCapacity,
                sampleLaunchVehicle1.maneuveringFuel
            );

            expect(res.statusCode).toBe(400);
            expect(JSON.parse(res.body.toString())).toHaveProperty('error');
        });

        test(`Crew weight boundary tests`, () => {
            const res = adminLaunchVehicleCreateRequest(
                controlUserSessionId,
                sampleLaunchVehicle1.name,
                sampleLaunchVehicle1.description,
                99,
                sampleLaunchVehicle1.maxPayloadWeight,
                sampleLaunchVehicle1.launchVehicleWeight,
                sampleLaunchVehicle1.thrustCapacity,
                sampleLaunchVehicle1.maneuveringFuel
            );

            expect(res.statusCode).toBe(400);
            expect(JSON.parse(res.body.toString())).toHaveProperty('error');
        });

        test(`Payload weight boundary tests`, () => {
            const res = adminLaunchVehicleCreateRequest(
                controlUserSessionId,
                sampleLaunchVehicle1.name,
                sampleLaunchVehicle1.description,
                sampleLaunchVehicle1.maxCrewWeight,
                99,
                sampleLaunchVehicle1.launchVehicleWeight,
                sampleLaunchVehicle1.thrustCapacity,
                sampleLaunchVehicle1.maneuveringFuel
            );

            expect(res.statusCode).toBe(400);
            expect(JSON.parse(res.body.toString())).toHaveProperty('error');
        });

        test(`launch vehicle weight boundary tests`, () => {
            const res = adminLaunchVehicleCreateRequest(
                controlUserSessionId,
                sampleLaunchVehicle1.name,
                sampleLaunchVehicle1.description,
                sampleLaunchVehicle1.maxCrewWeight,
                sampleLaunchVehicle1.maxPayloadWeight,
                999,
                sampleLaunchVehicle1.thrustCapacity,
                sampleLaunchVehicle1.maneuveringFuel
            );

            expect(res.statusCode).toBe(400);
            expect(JSON.parse(res.body.toString())).toHaveProperty('error');
        });

        test(`Thrust capacity boundary tests`, () => {
            const res = adminLaunchVehicleCreateRequest(
                controlUserSessionId,
                sampleLaunchVehicle1.name,
                sampleLaunchVehicle1.description,
                sampleLaunchVehicle1.maxCrewWeight,
                sampleLaunchVehicle1.maxPayloadWeight,
                sampleLaunchVehicle1.launchVehicleWeight,
                99999,
                sampleLaunchVehicle1.maneuveringFuel
            );

            expect(res.statusCode).toBe(400);
            expect(JSON.parse(res.body.toString())).toHaveProperty('error');
        });

        test(`Maneuvering fuel boundary tests`, () => {
            const res = adminLaunchVehicleCreateRequest(
                controlUserSessionId,
                sampleLaunchVehicle1.name,
                sampleLaunchVehicle1.description,
                sampleLaunchVehicle1.maxCrewWeight,
                sampleLaunchVehicle1.maxPayloadWeight,
                sampleLaunchVehicle1.launchVehicleWeight,
                sampleLaunchVehicle1.thrustCapacity,
                9
            );

            expect(res.statusCode).toBe(400);
            expect(JSON.parse(res.body.toString())).toHaveProperty('error');
        });
    });
});