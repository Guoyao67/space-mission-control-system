import {
clearRequest,
adminAuthRegisterRequest,
adminMissionCreateRequest,
adminLaunchVehicleCreateRequest,
adminLaunchCreateRequest,
adminLaunchVehicleRetireRequest,
adminLaunchVehicleUpdateRequest,
} from './requestHelpers';
import { sampleData, invalidData } from './sampleTestData';


const sampleUser1    = sampleData.controlUsers[0];
const sampleUser2    = sampleData.controlUsers[1];
const sampleVehicle1 = sampleData.launchVehicles[0]; // Saturn V    — created in beforeEach
const sampleVehicle2 = sampleData.launchVehicles[1]; // Falcon Nine — used as update target
const sampleVehicle3 = sampleData.launchVehicles[2]; // Falcon Heavy — alternate update target
const sampleMission1 = sampleData.missions[0];
const sampleLaunch1  = sampleData.launches[0];


let sessionId1: string;
let sessionId2: string;
let launchVehicleId: number; // sampleVehicle1, recreated each test

describe('PUTLaunchVehicleUpdate', () => {

    beforeEach(() => {
        clearRequest();

        const reg1 = adminAuthRegisterRequest(
            sampleUser1.email,
            sampleUser1.password,
            sampleUser1.nameFirst,
            sampleUser1.nameLast
        );
        expect(reg1.statusCode).toBe(200);
        sessionId1 = JSON.parse(reg1.body.toString()).controlUserSessionId;

        const reg2 = adminAuthRegisterRequest(
            sampleUser2.email,
            sampleUser2.password,
            sampleUser2.nameFirst,
            sampleUser2.nameLast
        );
        expect(reg2.statusCode).toBe(200);
        sessionId2 = JSON.parse(reg2.body.toString()).controlUserSessionId;

        const lv = adminLaunchVehicleCreateRequest(
            sessionId1,
            sampleVehicle1.name,
            sampleVehicle1.description,
            sampleVehicle1.maxCrewWeight,
            sampleVehicle1.maxPayloadWeight,
            sampleVehicle1.launchVehicleWeight,
            sampleVehicle1.thrustCapacity,
            sampleVehicle1.maneuveringFuel
        );
        expect(lv.statusCode).toBe(200);
        launchVehicleId = JSON.parse(lv.body.toString()).launchVehicleId;
    });

    // helper function that creates a mission then a launch that ties `vehicleId` into READY_TO_LAUNCH, which is an active state (not ON_EARTH).
    function putVehicleInActiveLaunch(sessionId: string, vehicleId: number): void {
        const mRes = adminMissionCreateRequest(
            sessionId,
            sampleMission1.name,
            sampleMission1.description,
            sampleMission1.target
        );
        expect(mRes.statusCode).toBe(200);
        const missionId = JSON.parse(mRes.body.toString()).missionId;

        const launchRes = adminLaunchCreateRequest(
            sessionId,
            missionId,
            {
                launchVehicleId: vehicleId,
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
    }


    describe('200 success cases', () => {
        test('returns empty object when updating with sampleVehicle2 (Falcon Nine) data', () => {
            const res = adminLaunchVehicleUpdateRequest(
                sessionId1,
                launchVehicleId,
                sampleVehicle2.name,
                sampleVehicle2.description,
                sampleVehicle2.maxCrewWeight,
                sampleVehicle2.maxPayloadWeight,
                sampleVehicle2.launchVehicleWeight,
                sampleVehicle2.thrustCapacity,
                sampleVehicle2.maneuveringFuel
            );

            expect(res.statusCode).toBe(200);
            expect(JSON.parse(res.body.toString())).toStrictEqual({});
        });

        test('returns empty object when updating with sampleVehicle3 (Falcon Heavy) data', () => {
            const res = adminLaunchVehicleUpdateRequest(
                sessionId1,
                launchVehicleId,
                sampleVehicle3.name,
                sampleVehicle3.description,
                sampleVehicle3.maxCrewWeight,
                sampleVehicle3.maxPayloadWeight,
                sampleVehicle3.launchVehicleWeight,
                sampleVehicle3.thrustCapacity,
                sampleVehicle3.maneuveringFuel
            );

            expect(res.statusCode).toBe(200);
            expect(JSON.parse(res.body.toString())).toStrictEqual({});
        });

        test('updating with the same data as current values succeeds (idempotent)', () => {
            const res = adminLaunchVehicleUpdateRequest(
                sessionId1,
                launchVehicleId,
                sampleVehicle1.name,
                sampleVehicle1.description,
                sampleVehicle1.maxCrewWeight,
                sampleVehicle1.maxPayloadWeight,
                sampleVehicle1.launchVehicleWeight,
                sampleVehicle1.thrustCapacity,
                sampleVehicle1.maneuveringFuel
            );

            expect(res.statusCode).toBe(200);
            expect(JSON.parse(res.body.toString())).toStrictEqual({});
        });

        test('any authenticated user can update a vehicle — vehicles are not user-owned', () => {
            // sessionId2 is a completely different user
            const res = adminLaunchVehicleUpdateRequest(
                sessionId2,
                launchVehicleId,
                sampleVehicle2.name,
                sampleVehicle2.description,
                sampleVehicle2.maxCrewWeight,
                sampleVehicle2.maxPayloadWeight,
                sampleVehicle2.launchVehicleWeight,
                sampleVehicle2.thrustCapacity,
                sampleVehicle2.maneuveringFuel
            );

            expect(res.statusCode).toBe(200);
            expect(JSON.parse(res.body.toString())).toStrictEqual({});
        });
    });

    describe('401 errors — invalid session', () => {
        test('returns 401 when controlUserSessionId is a random invalid string', () => {
            const res = adminLaunchVehicleUpdateRequest(
                invalidData.invalidSessionId,
                launchVehicleId,
                sampleVehicle2.name,
                sampleVehicle2.description,
                sampleVehicle2.maxCrewWeight,
                sampleVehicle2.maxPayloadWeight,
                sampleVehicle2.launchVehicleWeight,
                sampleVehicle2.thrustCapacity,
                sampleVehicle2.maneuveringFuel
            );

            expect(res.statusCode).toBe(401);
            expect(JSON.parse(res.body.toString())).toHaveProperty('error');
        });

        test('returns 401 when controlUserSessionId is an empty string', () => {
            const res = adminLaunchVehicleUpdateRequest(
                invalidData.emptyString,
                launchVehicleId,
                sampleVehicle2.name,
                sampleVehicle2.description,
                sampleVehicle2.maxCrewWeight,
                sampleVehicle2.maxPayloadWeight,
                sampleVehicle2.launchVehicleWeight,
                sampleVehicle2.thrustCapacity,
                sampleVehicle2.maneuveringFuel
            );

            expect(res.statusCode).toBe(401);
            expect(JSON.parse(res.body.toString())).toHaveProperty('error');
        });

        test('401 is returned before 400 when both session and vehicleId are invalid', () => {
            const res = adminLaunchVehicleUpdateRequest(
                invalidData.invalidSessionId,
                invalidData.invalidId,
                sampleVehicle2.name,
                sampleVehicle2.description,
                sampleVehicle2.maxCrewWeight,
                sampleVehicle2.maxPayloadWeight,
                sampleVehicle2.launchVehicleWeight,
                sampleVehicle2.thrustCapacity,
                sampleVehicle2.maneuveringFuel
            );

            expect(res.statusCode).toBe(401);
            expect(JSON.parse(res.body.toString())).toHaveProperty('error');
        });
    });


    describe('400 errors — invalid launchVehicleId', () => {
        test('returns 400 when launchVehicleId does not exist', () => {
            const res = adminLaunchVehicleUpdateRequest(
                sessionId1,
                invalidData.invalidId,
                sampleVehicle2.name,
                sampleVehicle2.description,
                sampleVehicle2.maxCrewWeight,
                sampleVehicle2.maxPayloadWeight,
                sampleVehicle2.launchVehicleWeight,
                sampleVehicle2.thrustCapacity,
                sampleVehicle2.maneuveringFuel
            );

            expect(res.statusCode).toBe(400);
            expect(JSON.parse(res.body.toString())).toHaveProperty('error');
        });

        test('returns 400 when vehicle is in an active launch (READY_TO_LAUNCH)', () => {
            putVehicleInActiveLaunch(sessionId1, launchVehicleId);

            const res = adminLaunchVehicleUpdateRequest(
                sessionId1,
                launchVehicleId,
                sampleVehicle2.name,
                sampleVehicle2.description,
                sampleVehicle2.maxCrewWeight,
                sampleVehicle2.maxPayloadWeight,
                sampleVehicle2.launchVehicleWeight,
                sampleVehicle2.thrustCapacity,
                sampleVehicle2.maneuveringFuel
            );

            expect(res.statusCode).toBe(400);
            expect(JSON.parse(res.body.toString())).toHaveProperty('error');
        });

        test('returns 200 when vehicle has already been retired (current behavior)', () => {
            const retireRes = adminLaunchVehicleRetireRequest(sessionId1, launchVehicleId);
            expect(retireRes.statusCode).toBe(200);

            const res = adminLaunchVehicleUpdateRequest(
                sessionId1,
                launchVehicleId,
                sampleVehicle2.name,
                sampleVehicle2.description,
                sampleVehicle2.maxCrewWeight,
                sampleVehicle2.maxPayloadWeight,
                sampleVehicle2.launchVehicleWeight,
                sampleVehicle2.thrustCapacity,
                sampleVehicle2.maneuveringFuel
            );

            expect(res.statusCode).toBe(200);
            expect(JSON.parse(res.body.toString())).toStrictEqual({});
        });
    });

    describe('400 errors — name validation', () => {
        test('returns 400 when name is 1 char — invalidData.lvNameTooShort', () => {
            const res = adminLaunchVehicleUpdateRequest(
                sessionId1, launchVehicleId,
                invalidData.lvNameTooShort,  // 'X' — 1 char, below 2-char minimum
                sampleVehicle2.description,
                sampleVehicle2.maxCrewWeight, sampleVehicle2.maxPayloadWeight,
                sampleVehicle2.launchVehicleWeight, sampleVehicle2.thrustCapacity,
                sampleVehicle2.maneuveringFuel
            );

            expect(res.statusCode).toBe(400);
            expect(JSON.parse(res.body.toString())).toHaveProperty('error');
        });

        test('returns 400 when name is 21 chars — invalidData.lvNameTooLong', () => {
            const res = adminLaunchVehicleUpdateRequest(
                sessionId1, launchVehicleId,
                invalidData.lvNameTooLong,   // 'A'.repeat(21) — above 20-char maximum
                sampleVehicle2.description,
                sampleVehicle2.maxCrewWeight, sampleVehicle2.maxPayloadWeight,
                sampleVehicle2.launchVehicleWeight, sampleVehicle2.thrustCapacity,
                sampleVehicle2.maneuveringFuel
            );

            expect(res.statusCode).toBe(400);
            expect(JSON.parse(res.body.toString())).toHaveProperty('error');
        });

        test('returns 400 when name contains a digit — invalidData.lvNameInvalidChar', () => {
            const res = adminLaunchVehicleUpdateRequest(
                sessionId1, launchVehicleId,
                invalidData.lvNameInvalidChar,  // 'Falcon9' — digit not allowed
                sampleVehicle2.description,
                sampleVehicle2.maxCrewWeight, sampleVehicle2.maxPayloadWeight,
                sampleVehicle2.launchVehicleWeight, sampleVehicle2.thrustCapacity,
                sampleVehicle2.maneuveringFuel
            );

            expect(res.statusCode).toBe(400);
            expect(JSON.parse(res.body.toString())).toHaveProperty('error');
        });

        test('returns 400 when name is an empty string — invalidData.emptyString', () => {
            const res = adminLaunchVehicleUpdateRequest(
                sessionId1, launchVehicleId,
                invalidData.emptyString,
                sampleVehicle2.description,
                sampleVehicle2.maxCrewWeight, sampleVehicle2.maxPayloadWeight,
                sampleVehicle2.launchVehicleWeight, sampleVehicle2.thrustCapacity,
                sampleVehicle2.maneuveringFuel
            );

            expect(res.statusCode).toBe(400);
            expect(JSON.parse(res.body.toString())).toHaveProperty('error');
        });
    });

    describe('400 errors — description validation', () => {
        test('returns 400 when description is 1 char — invalidData.lvDescTooShort', () => {
            const res = adminLaunchVehicleUpdateRequest(
                sessionId1, launchVehicleId,
                sampleVehicle2.name,
                invalidData.lvDescTooShort,  // 'X' — 1 char, below 2-char minimum
                sampleVehicle2.maxCrewWeight, sampleVehicle2.maxPayloadWeight,
                sampleVehicle2.launchVehicleWeight, sampleVehicle2.thrustCapacity,
                sampleVehicle2.maneuveringFuel
            );

            expect(res.statusCode).toBe(400);
            expect(JSON.parse(res.body.toString())).toHaveProperty('error');
        });

        test('returns 400 when description is 51 chars — invalidData.lvDescTooLong', () => {
            const res = adminLaunchVehicleUpdateRequest(
                sessionId1, launchVehicleId,
                sampleVehicle2.name,
                invalidData.lvDescTooLong,   // 'A'.repeat(51) — above 50-char maximum
                sampleVehicle2.maxCrewWeight, sampleVehicle2.maxPayloadWeight,
                sampleVehicle2.launchVehicleWeight, sampleVehicle2.thrustCapacity,
                sampleVehicle2.maneuveringFuel
            );

            expect(res.statusCode).toBe(400);
            expect(JSON.parse(res.body.toString())).toHaveProperty('error');
        });

        test('returns 400 when description contains a digit — invalidData.lvDescInvalidChar', () => {
            const res = adminLaunchVehicleUpdateRequest(
                sessionId1, launchVehicleId,
                sampleVehicle2.name,
                invalidData.lvDescInvalidChar,  // 'Stage Two v2' — digit not allowed
                sampleVehicle2.maxCrewWeight, sampleVehicle2.maxPayloadWeight,
                sampleVehicle2.launchVehicleWeight, sampleVehicle2.thrustCapacity,
                sampleVehicle2.maneuveringFuel
            );

            expect(res.statusCode).toBe(400);
            expect(JSON.parse(res.body.toString())).toHaveProperty('error');
        });

        test('returns 400 when description is an empty string — invalidData.emptyString', () => {
            const res = adminLaunchVehicleUpdateRequest(
                sessionId1, launchVehicleId,
                sampleVehicle2.name,
                invalidData.emptyString,
                sampleVehicle2.maxCrewWeight, sampleVehicle2.maxPayloadWeight,
                sampleVehicle2.launchVehicleWeight, sampleVehicle2.thrustCapacity,
                sampleVehicle2.maneuveringFuel
            );

            expect(res.statusCode).toBe(400);
            expect(JSON.parse(res.body.toString())).toHaveProperty('error');
        });
    });

    describe('400 errors — maxCrewWeight bounds', () => {
        test('returns 400 when maxCrewWeight is 99 — invalidData.maxCrewWeightLow', () => {
            const res = adminLaunchVehicleUpdateRequest(
                sessionId1, launchVehicleId,
                sampleVehicle2.name, sampleVehicle2.description,
                invalidData.maxCrewWeightLow,  // 99
                sampleVehicle2.maxPayloadWeight,
                sampleVehicle2.launchVehicleWeight, sampleVehicle2.thrustCapacity,
                sampleVehicle2.maneuveringFuel
            );

            expect(res.statusCode).toBe(400);
            expect(JSON.parse(res.body.toString())).toHaveProperty('error');
        });

        test('returns 400 when maxCrewWeight is 1001', () => {
            const res = adminLaunchVehicleUpdateRequest(
                sessionId1, launchVehicleId,
                sampleVehicle2.name, sampleVehicle2.description,
                invalidData.maxCrewWeightHigh,  // 1001
                sampleVehicle2.maxPayloadWeight,
                sampleVehicle2.launchVehicleWeight, sampleVehicle2.thrustCapacity,
                sampleVehicle2.maneuveringFuel
            );

            expect(res.statusCode).toBe(400);
            expect(JSON.parse(res.body.toString())).toHaveProperty('error');
        });
    });

    describe('400 errors — maxPayloadWeight bounds', () => {
        test('returns 400 when maxPayloadWeight is 99 — invalidData.maxPayloadWeightLow', () => {
            const res = adminLaunchVehicleUpdateRequest(
                sessionId1, launchVehicleId,
                sampleVehicle2.name, sampleVehicle2.description,
                sampleVehicle2.maxCrewWeight,
                invalidData.maxPayloadWeightLow,  // 99
                sampleVehicle2.launchVehicleWeight, sampleVehicle2.thrustCapacity,
                sampleVehicle2.maneuveringFuel
            );

            expect(res.statusCode).toBe(400);
            expect(JSON.parse(res.body.toString())).toHaveProperty('error');
        });

        test('returns 400 when maxPayloadWeight is 1001 — invalidData.maxPayloadWeightHigh', () => {
            const res = adminLaunchVehicleUpdateRequest(
                sessionId1, launchVehicleId,
                sampleVehicle2.name, sampleVehicle2.description,
                sampleVehicle2.maxCrewWeight,
                invalidData.maxPayloadWeightHigh,  // 1001
                sampleVehicle2.launchVehicleWeight, sampleVehicle2.thrustCapacity,
                sampleVehicle2.maneuveringFuel
            );

            expect(res.statusCode).toBe(400);
            expect(JSON.parse(res.body.toString())).toHaveProperty('error');
        });
    });

    describe('400 errors — launchVehicleWeight bounds', () => {
        test('returns 400 when launchVehicleWeight is 999 — invalidData.lvWeightLow', () => {
            const res = adminLaunchVehicleUpdateRequest(
                sessionId1, launchVehicleId,
                sampleVehicle2.name, sampleVehicle2.description,
                sampleVehicle2.maxCrewWeight, sampleVehicle2.maxPayloadWeight,
                invalidData.lvWeightLow,  // 999
                sampleVehicle2.thrustCapacity,
                sampleVehicle2.maneuveringFuel
            );

            expect(res.statusCode).toBe(400);
            expect(JSON.parse(res.body.toString())).toHaveProperty('error');
        });

        test('returns 400 invalidData.lvWeightHigh', () => {
            const res = adminLaunchVehicleUpdateRequest(
                sessionId1, launchVehicleId,
                sampleVehicle2.name, sampleVehicle2.description,
                sampleVehicle2.maxCrewWeight, sampleVehicle2.maxPayloadWeight,
                invalidData.lvWeightHigh,  // 100001
                sampleVehicle2.thrustCapacity,
                sampleVehicle2.maneuveringFuel
            );

            expect(res.statusCode).toBe(400);
            expect(JSON.parse(res.body.toString())).toHaveProperty('error');
        });
    });

    describe('400 errors — thrustCapacity bounds', () => {
        test('returns 400 when thrustCapacity is 99999 — invalidData.thrustCapacityLow', () => {
            const res = adminLaunchVehicleUpdateRequest(
                sessionId1, launchVehicleId,
                sampleVehicle2.name, sampleVehicle2.description,
                sampleVehicle2.maxCrewWeight, sampleVehicle2.maxPayloadWeight,
                sampleVehicle2.launchVehicleWeight,
                invalidData.thrustCapacityLow,  // 99999
                sampleVehicle2.maneuveringFuel
            );

            expect(res.statusCode).toBe(400);
            expect(JSON.parse(res.body.toString())).toHaveProperty('error');
        });

        test('returns 400 when thrustCapacity is 10000001 — invalidData.thrustCapacityHigh', () => {
            const res = adminLaunchVehicleUpdateRequest(
                sessionId1, launchVehicleId,
                sampleVehicle2.name, sampleVehicle2.description,
                sampleVehicle2.maxCrewWeight, sampleVehicle2.maxPayloadWeight,
                sampleVehicle2.launchVehicleWeight,
                invalidData.thrustCapacityHigh,  // 10000001
                sampleVehicle2.maneuveringFuel
            );

            expect(res.statusCode).toBe(400);
            expect(JSON.parse(res.body.toString())).toHaveProperty('error');
        });
    });

    describe('400 errors — maneuveringFuel bounds', () => {
        test('returns 400 when maneuveringFuel is 9 — invalidData.maneuveringFuelLow', () => {
            const res = adminLaunchVehicleUpdateRequest(
                sessionId1, launchVehicleId,
                sampleVehicle2.name, sampleVehicle2.description,
                sampleVehicle2.maxCrewWeight, sampleVehicle2.maxPayloadWeight,
                sampleVehicle2.launchVehicleWeight, sampleVehicle2.thrustCapacity,
                invalidData.maneuveringFuelLow  // 9
            );

            expect(res.statusCode).toBe(400);
            expect(JSON.parse(res.body.toString())).toHaveProperty('error');
        });

        test('returns 400 when maneuveringFuel is 101 — invalidData.maneuveringFuelHigh', () => {
            const res = adminLaunchVehicleUpdateRequest(
                sessionId1, launchVehicleId,
                sampleVehicle2.name, sampleVehicle2.description,
                sampleVehicle2.maxCrewWeight, sampleVehicle2.maxPayloadWeight,
                sampleVehicle2.launchVehicleWeight, sampleVehicle2.thrustCapacity,
                invalidData.maneuveringFuelHigh  // 101
            );

            expect(res.statusCode).toBe(400);
            expect(JSON.parse(res.body.toString())).toHaveProperty('error');
        });
    });
});