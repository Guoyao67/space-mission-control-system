// IMPORTS are the start of the file
// import Express server related libraries
import express, { json, NextFunction, Request, Response } from 'express';
import morgan from 'morgan';
import cors from 'cors';
// import Swagger display related libraries
import YAML from 'yaml';
import sui from 'swagger-ui-express';
import fs from 'fs';
import path from 'path';
import process from 'process';
// import your webserver configuration file
import config from './config.json';
// import your logic calls - add further items as required
import { echo } from './newecho';
import { adminMissionTransfer } from './missionTransferExample';
import { adminAuthRegister, adminControlUserDetails, adminControlUserPasswordUpdate, adminControlUserDetailsUpdate, adminAuthLogin, adminAuthLogout } from './auth';
import { adminMissionNameUpdate, adminMissionCreate, adminMissionDescriptionUpdate, adminMissionInfo, adminMissionTargetUpdate, adminMissionList, adminMissionRemove } from './mission';
import { adminAstronautAssignAstronaut, adminAstronautCreate, adminAstronautPool, adminAstronautRemove, adminAstronautUpdate, adminAstronautInfo, adminAstronautUnassignAstronaut, adminAstronautLlmChat } from './astronaut';
import { adminLaunchVehicleList, launchAstronautDeallocate, launchCreate, launchStatusUpdate, launchInfo, adminLaunchList, adminLaunchAstronautAllocate } from './launch';
import { launchVehicleCreate, launchVehicleInfo } from './launchVehicle';
import { adminAstronautLlmChatHistory } from './llmchat';
import { clear } from './other';
import { getUserId, missionOwnerCheck } from './helperFunction';
import { loadData, saveData } from './dataPersistence';
import { isHttpError } from 'http-errors';
import { launchVehicleRetire, launchVehicleUpdate } from './launchVehicle';
import { getDeployedPayloadList } from './payloadDeployedList';

// Set up web app
const app = express();
// Use middleware that allows us to access the JSON body of requests
app.use(json());
// Use middleware that allows for access from other domains
app.use(cors());
// for logging errors (print to terminal)
app.use(morgan('dev'));
// for producing the docs that define the API
const file = fs.readFileSync(path.join(process.cwd(), 'swagger.yaml'), 'utf8');
app.get('/', (req: Request, res: Response) => res.redirect('/docs'));
app.use('/docs', sui.serve, sui.setup(YAML.parse(file), { swaggerOptions: { docExpansion: config.expandDocs ? /* istanbul ignore next */'full' : 'list' } }));

// Setting up the configuration for your webserver
const PORT: number = parseInt(process.env.PORT || config.port);
const HOST: string = process.env.IP || '127.0.0.1';

// ====================================================================
//  ================= WORK IS DONE BELOW THIS LINE ===================
// ====================================================================

loadData();

app.post('/v1/admin/auth/register', (req: Request, res: Response, errHand: NextFunction) => {
  try {
    const { email, password, nameFirst, nameLast } = req.body;
    const result = adminAuthRegister(email, password, nameFirst, nameLast);
    return res.status(200).json(result);
  } catch (err) {
    errHand(err);
  }
});

// DELETE /clear
app.delete('/clear', (req: Request, res: Response) => {
  clear();
  saveData();
  res.status(200).json({});
});

// *POST /v1/admin/auth/login
app.post('/v1/admin/auth/login', (req: Request, res: Response, errHand: NextFunction) => {
  try {
    const { email, password } = req.body;
    const login = adminAuthLogin(email, password);
    return res.json(login);
  } catch (e) {
    errHand(e);
  }
});

// *POST /v1/admin/auth/logout
app.post('/v1/admin/auth/logout', (req: Request, res: Response, errHand: NextFunction) => {
  try {
    const controlUserSessionId = req.header('controlUserSessionId') as string;
    const logout = adminAuthLogout(controlUserSessionId);
    return res.json(logout);
  } catch (e) {
    errHand(e);
  }
});

app.put('/v1/admin/mission/:missionid/description', (req: Request, res: Response, errHand: NextFunction) => {
  try {
    const controlUserSessionId = req.header('controlUserSessionId') as string;
    const missionId = parseInt(req.params.missionid);
    const { description } = req.body;
    const controlUserId = getUserId(controlUserSessionId);
    missionOwnerCheck(missionId, controlUserId as number);
    adminMissionDescriptionUpdate(controlUserId as number, missionId, description);
    return res.status(200).json({});
  } catch (e) {
    errHand(e);
  }
});

app.put('/v1/admin/mission/:missionid/target', (req: Request, res: Response, errHand: NextFunction) => {
  try {
    const controlUserSessionId = req.header('controlUserSessionId') as string;
    const missionId = parseInt(req.params.missionid);
    const { target } = req.body;
    const controlUserId = getUserId(controlUserSessionId);
    missionOwnerCheck(missionId, controlUserId as number);
    adminMissionTargetUpdate(controlUserId as number, missionId, target);
    return res.status(200).json({});
  } catch (e) {
    errHand(e);
  }
});

app.get('/v1/admin/mission/list', (req: Request, res: Response, errHand: NextFunction) => {
  try {
    const controlUserSessionId = req.header('controlUserSessionId') as string;
    const controlUserId = getUserId(controlUserSessionId);
    const listRes = adminMissionList(controlUserId as number);
    return res.status(200).json(listRes);
  } catch (e) {
    errHand(e);
  }
});

app.get('/v1/admin/mission/:missionid', (req: Request, res: Response, errHand: NextFunction) => {
  try {
    const controlUserSessionId = req.header('controlUserSessionId') as string;
    const missionId = parseInt(req.params.missionid);
    const controlUserId = getUserId(controlUserSessionId);
    missionOwnerCheck(missionId, controlUserId as number);
    const infoRes = adminMissionInfo(controlUserId as number, missionId);
    return res.json(infoRes);
  } catch (e) {
    errHand(e);
  }
});

app.put('/v1/admin/mission/:missionid/name', (req: Request, res: Response, errHand: NextFunction) => {
  try {
    const controlUserSessionId = req.header('controlUserSessionId') as string;
    const missionId = parseInt(req.params.missionid);
    const { name } = req.body;
    const controlUserId = getUserId(controlUserSessionId);
    missionOwnerCheck(missionId, controlUserId as number);
    adminMissionNameUpdate(controlUserId as number, missionId, name);
    return res.status(200).json({});
  } catch (e) {
    errHand(e);
  }
});

app.delete('/v1/admin/mission/:missionid', (req: Request, res: Response, errHand: NextFunction) => {
  try {
    const controlUserSessionId = req.header('controlUserSessionId') as string;
    const missionId = parseInt(req.params.missionid);

    const controlUserId = getUserId(controlUserSessionId);

    missionOwnerCheck(missionId, controlUserId as number);

    adminMissionRemove(controlUserId as number, missionId);

    return res.status(200).json({});
  } catch (e) {
    errHand(e);
  }
});

app.get('/v1/admin/astronaut/pool', (req: Request, res: Response, errHand: NextFunction) => {
  try {
    const controlUserSessionId = req.header('controlUserSessionId') as string;
    const controlUserId = getUserId(controlUserSessionId);
    return res.status(200).json(adminAstronautPool(controlUserId as number));
  } catch (e) {
    errHand(e);
  }
});

app.delete('/v1/admin/astronaut/:astronautid', (req: Request, res: Response, errHand: NextFunction) => {
  try {
    const controlUserSessionId = req.header('controlUserSessionId') as string;
    const astronautId = Number(req.params.astronautid);
    const controlUserId = getUserId(controlUserSessionId);

    adminAstronautRemove(controlUserId as number, astronautId);

    return res.status(200).json({});
  } catch (e) {
    errHand(e);
  }
});

app.get('/v1/admin/astronaut/:astronautid', (req: Request, res: Response, errHand: NextFunction) => {
  try {
    const controlUserSessionId = req.header('controlUserSessionId') as string;
    const astronautId = parseInt(req.params.astronautid);
    const controlUserId = getUserId(controlUserSessionId);
    const result = adminAstronautInfo(controlUserId as number, astronautId);
    return res.status(200).json(result);
  } catch (e) {
    errHand(e);
  }
});

app.get('/v1/admin/astronaut/:astronautid/llmchat', (req: Request, res: Response, errHand: NextFunction) => {
  try {
    const astronautId = parseInt(req.params.astronautid);
    const result = adminAstronautLlmChatHistory(astronautId);
    return res.status(200).json(result);
  } catch (e) {
    errHand(e);
  }
});

app.put('/v1/admin/astronaut/:astronautid', (req: Request, res: Response, errHand: NextFunction) => {
  try {
    const controlUserSessionId = req.header('controlUserSessionId') as string;
    const astronautId = parseInt(req.params.astronautid);

    const controlUserId = getUserId(controlUserSessionId);
    const result = adminAstronautUpdate(controlUserId as number, astronautId, req.body);
    return res.json(result);
  } catch (e) {
    errHand(e);
  }
});

// Example get request
app.get('/echo', (req: Request, res: Response) => {
  const result = echo(req.query.echo as string);
  if ('error' in result) {
    res.status(400);
  }

  return res.json(result);
});

// Example SWAGGER Route request
app.post('/v1/admin/mission/:missionid/transfer', (req: Request, res: Response, errHand: NextFunction) => {
  // 1. Prepare inputs (from header, body, query, path)
  // 2. check for 401 (INVALID_CREDENTIALS) or 403 (INACCESSIBLE_VALUES) errors
  // 3. Run your logic
  // 4. check for 400 errors
  // 5. Return your response
  try {
    const userEmail = req.body.userEmail;
    const missionId = parseInt(req.params.missionid);
    const controlUserSessionId = req.header('controlUserSessionId') as string;

    // assumes a helper function called findControlUserIdFromSession
    const controlUserId = getUserId(controlUserSessionId);

    const result = adminMissionTransfer(controlUserId as number, missionId, userEmail);
    return res.json(result);
  } catch (e) {
    errHand(e);
  }
});

app.get('/v1/admin/controluser/details', (req: Request, res: Response, errHand: NextFunction) => {
  try {
    const controlUserSessionId = req.header('controlUserSessionId') as string;
    const controlUserId = getUserId(controlUserSessionId);
    const result = adminControlUserDetails(controlUserId as number);
    return res.status(200).json(result);
  } catch (err) {
    errHand(err);
  }
});

app.put('/v1/admin/controluser/details', (req: Request, res: Response, errHand: NextFunction) => {
  try {
    const controlUserSessionId = req.header('controlUserSessionId') as string;
    const { email, nameFirst, nameLast } = req.body;
    const controlUserId = getUserId(controlUserSessionId);
    const result = adminControlUserDetailsUpdate(
    controlUserId as number,
    email,
    nameFirst,
    nameLast
    );
    return res.status(200).json(result);
  } catch (e) {
    errHand(e);
  }
});

app.put('/v1/admin/controluser/password', (req: Request, res: Response, errHand: NextFunction) => {
  try {
    const controlUserSessionId = req.header('controlUserSessionId') as string;
    const { oldPassword, newPassword } = req.body;

    const controlUserId = getUserId(controlUserSessionId);

    const result = adminControlUserPasswordUpdate(
    controlUserId as number,
    oldPassword,
    newPassword
    );

    return res.status(200).json(result);
  } catch (e) {
    errHand(e);
  }
});

app.post('/v1/admin/mission', (req: Request, res: Response, errHand: NextFunction) => {
  try {
    const controlUserSessionId = req.header('controlUserSessionId') as string;
    const { name, description, target } = req.body;

    const controlUserId = getUserId(controlUserSessionId);

    const result = adminMissionCreate(
    controlUserId as number,
    name,
    description,
    target
    );
    return res.status(200).json(result);
  } catch (e) {
    errHand(e);
  }
});

app.post('/v1/admin/astronaut', (req: Request, res: Response, errHand: NextFunction) => {
  try {
    const controlUserSessionId = req.header('controlUserSessionId') as string;
    const { nameFirst, nameLast, rank, age, weight, height } = req.body;

    const controlUserId = getUserId(controlUserSessionId);

    const result = adminAstronautCreate(
    controlUserId as number,
    nameFirst,
    nameLast,
    rank,
    age,
    weight,
    height
    );

    return res.status(200).json(result);
  } catch (e) {
    errHand(e);
  }
});

app.post('/v1/admin/mission/:missionid/assign/:astronautid', (req: Request, res: Response, errHand: NextFunction) => {
  try {
    const controlUserSessionId = req.header('controlUserSessionId') as string;
    const missionId = parseInt(req.params.missionid);
    const astronautId = parseInt(req.params.astronautid);
    const controlUserId = getUserId(controlUserSessionId);
    missionOwnerCheck(missionId, controlUserId as number);
    const assignRes = adminAstronautAssignAstronaut(controlUserId as number, missionId, astronautId);
    return res.json(assignRes);
  } catch (e) {
    errHand(e);
  }
});

app.post('/v1/admin/mission/:missionid/launch', (req: Request, res: Response, errHand: NextFunction) => {
  try {
    const controlUserSessionId = req.header('controlUserSessionId') as string;
    const missionId = parseInt(req.params.missionid);
    const { launchVehicleId, payload, launchParameters } = req.body;

    const controlUserId = getUserId(controlUserSessionId);
    missionOwnerCheck(missionId, controlUserId as number);

    const result = launchCreate(
      controlUserId as number,
      missionId,
      launchVehicleId,
      payload,
      launchParameters
    );

    return res.status(200).json(result);
  } catch (e) {
    errHand(e);
  }
});

app.get('/v1/admin/launchvehicle/list', (req: Request, res: Response, errHand: NextFunction) => {
  try {
    const controlUserSessionId = req.header('controlUserSessionId') as string;
    const controlUserId = getUserId(controlUserSessionId);

    const result = adminLaunchVehicleList(controlUserId as number);
    return res.status(200).json(result);
  } catch (e) {
    errHand(e);
  }
});

app.get('/v1/admin/launch/list', (req: Request, res: Response, errHand: NextFunction) => {
  try {
    const controlUserSessionId = req.header('controlUserSessionId') as string;
    const controlUserId = getUserId(controlUserSessionId);

    const result = adminLaunchList(controlUserId as number);
    return res.status(200).json(result);
  } catch (e) {
    errHand(e);
  }
});

app.put('/v1/admin/mission/:missionid/launch/:launchid/status', (req: Request, res: Response, errHand: NextFunction) => {
  try {
    const controlUserSessionId = req.header('controlUserSessionId') as string;
    const missionId = parseInt(req.params.missionid);
    const launchId = parseInt(req.params.launchid);
    const { action } = req.body;

    const controlUserId = getUserId(controlUserSessionId);
    missionOwnerCheck(missionId, controlUserId as number);

    const result = launchStatusUpdate(controlUserId as number, launchId, action);
    return res.status(200).json(result);
  } catch (e) {
    errHand(e);
  }
});

app.post('/v1/admin/mission/:missionid/launch/:launchid/allocate/:astronautid', (req: Request, res: Response, errHand: NextFunction) => {
  try {
    const controlUserSessionId = req.header('controlUserSessionId') as string;
    const missionId = parseInt(req.params.missionid);
    const launchId = parseInt(req.params.launchid);
    const astronautId = parseInt(req.params.astronautid);

    const controlUserId = getUserId(controlUserSessionId);
    missionOwnerCheck(missionId, controlUserId as number);

    const result = adminLaunchAstronautAllocate(controlUserId as number, missionId, launchId, astronautId);
    return res.status(200).json(result);
  } catch (e) {
    errHand(e);
  }
});

app.delete('/v2/admin/mission/:missionid/assign/:astronautid', (req: Request, res: Response, errHand: NextFunction) => {
  try {
    const controlUserSessionId = req.header('controlUserSessionId') as string;
    const missionId = parseInt(req.params.missionid);
    const astronautId = parseInt(req.params.astronautid);
    const controlUserId = getUserId(controlUserSessionId);
    adminAstronautUnassignAstronaut(controlUserId as number, missionId, astronautId);

    return res.status(200).json({});
  } catch (err) {
    errHand(err);
  }
});

/*
app.delete('/v1/admin/mission/:missionid/assign/:astronautid', (req: Request, res: Response, errHand: NextFunction) => {
  try {
    const controlUserSessionId = req.header('controlUserSessionId') as string;
    const missionId = parseInt(req.params.missionid);
    const astronautId = parseInt(req.params.astronautid);
    const controlUserId = getUserId(controlUserSessionId);
    adminAstronautUnassignAstronaut(controlUserId as number, missionId, astronautId);

    return res.status(200).json({});
  } catch (err) {
    errHand(err);
  }
});
*/

app.get('/v1/admin/mission/:missionid/launch/:launchid', (req: Request, res: Response, errHand: NextFunction) => {
// 1. Handle Inputs
  // 2. check 401 errors
  // 3. check 403 errors
  // 4. call logic
  // 5. handle exceptions
  // 6. return appropriate status codes
  const controlUserSessionId = req.header('controlUserSessionId') as string;
  const missionId = parseInt(req.params.missionid);
  const launchId = parseInt(req.params.launchid);

  try {
    const controlUserId = getUserId(controlUserSessionId) as number;
    missionOwnerCheck(missionId, controlUserId);
    const result = launchInfo(controlUserId, missionId, launchId);
    return res.json(result);
  } catch (e) {
    errHand(e);
  }
});

app.delete('/v1/admin/launchvehicle/:launchvehicleid', (req: Request, res: Response, errHand: NextFunction) => {
  try {
    const controlUserSessionId = req.header('controlUserSessionId') as string;
    const launchVehicleId = parseInt(req.params.launchvehicleid);

    getUserId(controlUserSessionId);

    const result = launchVehicleRetire(launchVehicleId);

    return res.json(result);
  } catch (e) {
    errHand(e);
  }
});

app.put('/v1/admin/launchvehicle/:launchvehicleid', (req: Request, res: Response, errHand: NextFunction) => {
  try {
    const launchVehicleId = parseInt(req.params.launchvehicleid);
    const controlUserSessionId = req.header('controlUserSessionId') as string;
    const {
      name,
      description,
      maxCrewWeight,
      maxPayloadWeight,
      launchVehicleWeight,
      thrustCapacity,
      maneuveringFuel,
    } = req.body;

    getUserId(controlUserSessionId);

    const result = launchVehicleUpdate(
      launchVehicleId,
      name,
      description,
      maxCrewWeight,
      maxPayloadWeight,
      launchVehicleWeight,
      thrustCapacity,
      maneuveringFuel
    );

    return res.json(result);
  } catch (e) {
    errHand(e);
  }
});

app.post('/v1/admin/launchvehicle', (req: Request, res: Response, errHand: NextFunction) => {
  try {
    const controlUserSessionId = req.header('controlUserSessionId') as string;
    const {
      name,
      description,
      maxCrewWeight,
      maxPayloadWeight,
      launchVehicleWeight,
      thrustCapacity,
      maneuveringFuel
    } = req.body;

    getUserId(controlUserSessionId);

    const result = launchVehicleCreate(
      name,
      description,
      maxCrewWeight,
      maxPayloadWeight,
      launchVehicleWeight,
      thrustCapacity,
      maneuveringFuel
    );

    return res.status(200).json(result);
  } catch (e) {
    errHand(e);
  }
});

app.get('/v1/admin/launchvehicle/:launchvehicleid', (req: Request, res: Response, errHand: NextFunction) => {
  try {
    const controlUserSessionId = req.header('controlUserSessionId') as string;
    const launchVehicleId = parseInt(req.params.launchvehicleid);

    getUserId(controlUserSessionId);

    const result = launchVehicleInfo(launchVehicleId);

    return res.status(200).json(result);
  } catch (e) {
    errHand(e);
  }
});

app.delete('/v1/admin/mission/:missionid/launch/:launchid/allocate/:astronautid', (req: Request, res: Response, errHand: NextFunction) => {
  try {
    const controlUserSessionId = req.header('controlUserSessionId') as string;
    const missionId = parseInt(req.params.missionid);
    const launchId = parseInt(req.params.launchid);
    const astronautId = parseInt(req.params.astronautid);

    const controlUserId = getUserId(controlUserSessionId);

    missionOwnerCheck(missionId, controlUserId as number);

    const result = launchAstronautDeallocate(
      controlUserSessionId,
      missionId,
      launchId,
      astronautId
    );

    return res.status(200).json(result);
  } catch (e) {
    errHand(e);
  }
});

app.post('/v1/admin/astronaut/:astronautid/llmchat', (req: Request, res: Response, errHand: NextFunction) => {
  try {
    const astronautId = parseInt(req.params.astronautid);
    const { messageRequest } = req.body;

    const result = adminAstronautLlmChat(astronautId, messageRequest);
    return res.status(200).json(result);
  } catch (e) {
    errHand(e);
  }
});

app.get('/v1/admin/payload/deployedList', (req: Request, res: Response, errHand: NextFunction) => {
  try {
    const controlUserSessionId = req.header('controlUserSessionId') as string;
    const controlUserId = getUserId(controlUserSessionId) as number;
    const result = getDeployedPayloadList(controlUserId);
    return res.status(200).json(result);
  } catch (e) {
    errHand(e);
  }
});

// for safety, only work in dev environment
if (process.env.NODE_ENV !== 'production') {
  // note: add a temporary test route for checking its ability handling 500 error (in errHand)
  app.get('/debug/force-error', (req: Request, res: Response, errHand: NextFunction) => {
    try {
      // Manually throwing a generic Error
      throw new Error('Database connection failed');
    } catch (err) {
      errHand(err);
    }
  });
  // add a temp test route for data persistence
  app.post('/debug/reload', (req: Request, res: Response) => {
    loadData();
    res.json({ msg: 'loaded!' });
  });
}

app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
  // for our http error
  if (isHttpError(err)) {
    return res.status(err.status).json({ error: err.message });
  }
  res.status(500).json('Internal Error');
});

// ====================================================================
//  ================= WORK IS DONE ABOVE THIS LINE ===================
// ====================================================================

app.use((req: Request, res: Response) => {
  const error = `
    Route not found - This could be because:
      0. You have defined routes below (not above) this middleware in server.ts
      1. You have not implemented the route ${req.method} ${req.path}
      2. There is a typo in either your test or server, e.g. /posts/list in one
         and, incorrectly, /post/list in the other
      3. You are using ts-node (instead of ts-node-dev) to start your server and
         have forgotten to manually restart to load the new changes
      4. You've forgotten a leading slash (/), e.g. you have posts/list instead
         of /posts/list in your server.ts or test file
  `;
  res.status(404).json({ error });
});

// start server
const server = app.listen(PORT, HOST, () => {
  // DO NOT CHANGE THIS LINE
  console.log(`⚡️ Server started on port ${PORT} at ${HOST}`);
});

// For coverage, handle Ctrl+C gracefully
process.on('SIGINT', () => {
  server.close(() => {
    console.log('Shutting down server gracefully.');
    process.exit();
  });
});
