import {
    clearRequest,
    adminAuthRegisterRequest,
    adminMissionCreateRequest,
    adminLaunchVehicleCreateRequest,
    adminLaunchCreateRequest,
    adminLaunchVehicleRetireRequest,
  } from './requestHelpers';
import { sampleData, invalidData } from './sampleTestData';

const sampleUser1     = sampleData.controlUsers[0];
const sampleUser2     = sampleData.controlUsers[1];
const sampleVehicle1  = sampleData.launchVehicles[0]; 
const sampleVehicle2  = sampleData.launchVehicles[1]; 
const sampleMission1  = sampleData.missions[0];
const sampleLaunch1   = sampleData.launches[0];

let sessionId1: string;  
let sessionId2: string;  
let launchVehicleId: number; 

test('placeholder', () => {
    expect(1+1).toBe(2);
})

describe('DELETELaunchVehicleRetire', () => {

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
    
    describe('DELETE /v1/admin/launchvehicle/{launchvehicleid}', () => {
        describe('200 success cases', () => {
            test('returns empty object when retiring a valid idle vehicle', () => {
                const res = adminLaunchVehicleRetireRequest(sessionId1, launchVehicleId);

                expect(res.statusCode).toBe(200);
                expect(JSON.parse(res.body.toString())).toStrictEqual({});
            });

            test('any authenticated user can retire any vehicle — vehicles are not user-owned', () => {
                // sessionId2 belongs to a completely different user
                const res = adminLaunchVehicleRetireRequest(sessionId2, launchVehicleId);

                expect(res.statusCode).toBe(200);
                expect(JSON.parse(res.body.toString())).toStrictEqual({});
            });

            test('can retire a second vehicle independently while a different vehicle is in an active launch', () => {
                // Put the primary vehicle into an active launch
                putVehicleInActiveLaunch(sessionId1, launchVehicleId);

                // Create a separate idle vehicle
                const lv2 = adminLaunchVehicleCreateRequest(
                    sessionId1,
                    sampleVehicle2.name,
                    sampleVehicle2.description,
                    sampleVehicle2.maxCrewWeight,
                    sampleVehicle2.maxPayloadWeight,
                    sampleVehicle2.launchVehicleWeight,
                    sampleVehicle2.thrustCapacity,
                    sampleVehicle2.maneuveringFuel
                );
                expect(lv2.statusCode).toBe(200);
                const idleVehicleId = JSON.parse(lv2.body.toString()).launchVehicleId;

                // The idle vehicle should still be retirable
                const res = adminLaunchVehicleRetireRequest(sessionId1, idleVehicleId);

                expect(res.statusCode).toBe(200);
                expect(JSON.parse(res.body.toString())).toStrictEqual({});
            });
        });

        describe('401 errors — invalid session', () => {
            test('returns 401 when controlUserSessionId is a random invalid string', () => {
                const res = adminLaunchVehicleRetireRequest(
                    invalidData.invalidSessionId,
                    launchVehicleId
                );

                expect(res.statusCode).toBe(401);
                expect(JSON.parse(res.body.toString())).toHaveProperty('error');
            });

            test('returns 401 when controlUserSessionId is an empty string', () => {
                const res = adminLaunchVehicleRetireRequest(
                    invalidData.emptyString,
                    launchVehicleId
                );

                expect(res.statusCode).toBe(401);
                expect(JSON.parse(res.body.toString())).toHaveProperty('error');
            });

            test('401 is returned before 400 when both session and vehicleId are invalid', () => {
                const res = adminLaunchVehicleRetireRequest(
                    invalidData.invalidSessionId,
                    invalidData.invalidId
                );

                expect(res.statusCode).toBe(401);
                expect(JSON.parse(res.body.toString())).toHaveProperty('error');
            });
        });


        describe('400 errors — invalid launchVehicleId', () => {
            test('returns 400 when launchVehicleId does not exist', () => {
                const res = adminLaunchVehicleRetireRequest(
                    sessionId1,
                    invalidData.invalidId
                );

                expect(res.statusCode).toBe(400);
                expect(JSON.parse(res.body.toString())).toHaveProperty('error');
            });

            test('returns 200 when retiring a vehicle that has already been retired (idempotent)', () => {
                // First retire succeeds
                const first = adminLaunchVehicleRetireRequest(sessionId1, launchVehicleId);
                expect(first.statusCode).toBe(200);

                // Same ID now refers to a retired (invalid) vehicle
                const second = adminLaunchVehicleRetireRequest(sessionId1, launchVehicleId);

                expect(second.statusCode).toBe(200);
                expect(JSON.parse(second.body.toString())).toStrictEqual({});
            });
        });


        describe('400 errors — vehicle assigned to an active launch', () => {
            test('returns 400 when vehicle is in READY_TO_LAUNCH state', () => {
            putVehicleInActiveLaunch(sessionId1, launchVehicleId);

            const res = adminLaunchVehicleRetireRequest(sessionId1, launchVehicleId);

            expect(res.statusCode).toBe(400);
            expect(JSON.parse(res.body.toString())).toHaveProperty('error');
            });
        });
    });
});