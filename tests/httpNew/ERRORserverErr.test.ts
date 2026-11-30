import request from 'sync-request';
import { url, port } from '../../src/config.json';
import fs from 'fs';
import { DataStore } from '../../src/type';
import { adminControlUserDetailsRequest } from './requestHelpers';

const SERVER_URL = `${url}:${port}`;

test('route 404 error', () => {
    const response = request('DELETE', `${SERVER_URL}/something not exist`, {});
    expect(response.statusCode).toBe(404);
})

test('route 500 error (invalid req body)', () => {
    const response = request(
        'GET',
        `${SERVER_URL}/debug/force-error`,
        {}
    );
    expect(response.statusCode).toBe(500);
})

test('access to root /', () => {
    const response = request('GET', `${SERVER_URL}/`, {});
    expect(response.statusCode).toBe(200); // should do to docs
})

describe('Data Persistence: read from existing data.json', () => {
  // just for test coverage, faking one temp data.json
  const initialData: DataStore = {
    controlUsers: [{
      controlUserId: 1,
      email: "user1@test.com",
      nameFirst: "fnameOne",
      nameLast: "lnameOne",
      passwordHash: "d3a8342b09b501a6e966446bbfeaf054add9ba5722176790246f8a306743560d",
      numSuccessfulLogins: 1,
      numFailedPasswordsSinceLastLogin: 0,
      oldPasswordHashList: [],
      sessionIds: ["c9b773f9-5dd4-4988-91ea-52f0b6561749"]
    }],
    missions: [{
      missionId: 1,
      ownerControlUserId: 1,
      name: "Mission1Name",
      description: "Mission1Desc",
      target: "Mission1Target",
      timeCreated: 1775306284,
      timeLastEdited: 1775306284,
      assignedAstronautId: []
    }],
    astronauts: [],
    sessionCheckList: {
      "c9b773f9-5dd4-4988-91ea-52f0b6561749": 1
    },
    launchVehicles: [],
    payloads: [],
    launches: []
  };

  const DATA_FILE = 'data.json';

  test('read from data.json', () => {
    
    fs.writeFileSync(DATA_FILE, JSON.stringify(initialData, null, 2), 'utf8');

    const res = request('POST', `${SERVER_URL}/debug/reload`)
    expect(res.statusCode).toBe(200);

    const authRes = adminControlUserDetailsRequest(initialData.controlUsers[0].sessionIds[0]);
    expect(authRes.statusCode).toBe(200);

    if (fs.existsSync(DATA_FILE)) {
      fs.unlinkSync(DATA_FILE);
    }
  });
});
