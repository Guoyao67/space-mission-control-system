import request from 'sync-request';
import { url, port } from '../../src/config.json';
import { LaunchInput } from '../../src/type';

const SERVER_URL = `${url}:${port}`;

export function clearRequest() {
  const response = request('DELETE', `${SERVER_URL}/clear`, {});
  return response;
}

export function adminAuthRegisterRequest(email: string, password: string, nameFirst: string, nameLast: string) {
  const response = request(
    'POST',
      `${SERVER_URL}/v1/admin/auth/register`,
      {
        json: { email, password, nameFirst, nameLast }
      }
  );

  return response;
}

export function adminAuthLoginRequest(email: string, password: string) {
  const response = request(
    'POST',
      `${SERVER_URL}/v1/admin/auth/login`,
      {
        json: { email, password },
      }
  );
  return response;
}

export function adminAuthLogoutRequest(controlUserSessionId: string) {
  const response = request(
    'POST',
      `${SERVER_URL}/v1/admin/auth/logout`,
      {
        headers: { controlUserSessionId }
      }
  );

  return response;
}

export function adminControlUserDetailsRequest(controlUserSessionId: string) {
  const response = request(
    'GET',
    `${SERVER_URL}/v1/admin/controluser/details`,
    {
      headers: { controlUserSessionId }
    }
  );

  return response;
}

export function adminMissionCreateRequest(controlUserSessionId: string, name: string, description: string, target: string) {
  const response = request(
    'POST',
    `${SERVER_URL}/v1/admin/mission/`,
    {
      headers: { controlUserSessionId },
      json: { name, description, target }
    }
  );

  return response;
}

export function adminMissionInfoRequest(controlUserSessionId: string, missionId: number) {
  const response = request(
    'GET',
    `${SERVER_URL}/v1/admin/mission/${missionId}`,
    {
      headers: { controlUserSessionId },
    }
  );

  return response;
}

export function adminMissionDescriptionUpdateRequest(controlUserSessionId: string, missionId: number, description: string) {
  const response = request(
    'PUT',
    `${SERVER_URL}/v1/admin/mission/${missionId}/description`,
    {
      headers: { controlUserSessionId },
      json: { description }
    }
  );

  return response;
}

export function adminControlUserDetailsUpdateRequest(controlUserSessionId: string, email: string, nameFirst: string, nameLast: string) {
  const response = request(
    'PUT',
    `${SERVER_URL}/v1/admin/controluser/details`,
    {
      headers: { controlUserSessionId },
      json: { email, nameFirst, nameLast }
    }
  );

  return response;
}

export function adminMissionTargetUpdateRequest(controlUserSessionId: string, missionId: number, target: string) {
  const response = request(
    'PUT',
    `${SERVER_URL}/v1/admin/mission/${missionId}/target`,
    {
      headers: { controlUserSessionId },
      json: { target }
    }
  );

  return response;
}

export function adminControlUserPasswordUpdateRequest(controlUserSessionId: string, oldPassword: string, newPassword: string) {
  const response = request(
    'PUT',
    `${SERVER_URL}/v1/admin/controluser/password`,
    {
      headers: { controlUserSessionId },
      json: { oldPassword, newPassword }
    }
  );

  return response;
}

export function adminAstronautCreateRequest(controlUserSessionId: string, nameFirst: string, nameLast: string, rank: string, age: number, weight: number, height: number) {
  const response = request(
    'POST',
    `${SERVER_URL}/v1/admin/astronaut`,
    {
      headers: { controlUserSessionId },
      json: { nameFirst, nameLast, rank, age, weight, height }
    }
  );

  return response;
}

export function adminMissionListRequest(controlUserSessionId: string) {
  const response = request(
    'GET',
      `${SERVER_URL}/v1/admin/mission/list`,
      {
        headers: { controlUserSessionId }
      }
  );

  return response;
}

export function adminMissionTransferRequest(controlUserSessionId: string, missiondId: number, userEmail: string) {
  const response = request(
    'POST',
        `${SERVER_URL}/v1/admin/mission/${missiondId}/transfer`,
        {
          json: { userEmail },
          headers: { controlUserSessionId }
        }
  );

  return response;
}

export function adminAstronautPoolRequest(controlUserSessionId: string) {
  const response = request(
    'GET',
    `${SERVER_URL}/v1/admin/astronaut/pool`,
    {
      headers: { controlUserSessionId }
    }
  );

  return response;
}

export function adminAstronautRemoveRequest(controlUserSessionId: string, astronautId: number) {
  const response = request(
    'DELETE',
    `${SERVER_URL}/v1/admin/astronaut/${astronautId}`,
    {
      headers: { controlUserSessionId }
    }
  );

  return response;
}

export function adminAstronautInfoRequest(controlUserSessionId: string, astronautId: number) {
  const response = request(
    'GET',
    `${SERVER_URL}/v1/admin/astronaut/${astronautId}`,
    {
      headers: { controlUserSessionId }
    }
  );

  return response;
}

export function adminAstronautLlmChatHistoryRequest(astronautId: number) {
  const response = request(
    'GET',
    `${SERVER_URL}/v1/admin/astronaut/${astronautId}/llmchat`,
    {}
  );

  return response;
}

export function adminAstronautUpdateRequest(controlUserSessionId: string, astronautId: number, nameFirst: string, nameLast: string, rank: string, age: number, weight: number, height: number) {
  const response = request(
    'PUT',
    `${SERVER_URL}/v1/admin/astronaut/${astronautId}`,
    {
      headers: { controlUserSessionId },
      json: { nameFirst, nameLast, rank, age, weight, height }
    }
  );

  return response;
}

export function adminAstronautAssignAstronautRequest(controlUserSessionId: string, missionId: number, astronautId: number) {
  const response = request(
    'POST',
    `${SERVER_URL}/v1/admin/mission/${missionId}/assign/${astronautId}`,
    {
      headers: { controlUserSessionId }
    }
  );

  return response;
}

export function adminMissionUnassignAstronautRequest(controlUserSessionId: string, missionId: number, astronautId: number) {
  const response = request(
    'DELETE',
    `${SERVER_URL}/v1/admin/mission/${missionId}/assign/${astronautId}`,
    {
      headers: { controlUserSessionId },
    }
  );

  return response;
}

export function adminMissionRemoveRequest(controlUserSessionId: string, missionId: number) {
  const response = request(
    'DELETE',
    `${SERVER_URL}/v1/admin/mission/${missionId}`,
    {
      headers: { controlUserSessionId }
    }
  );

  return response;
}
export function adminMissionNameUpdateRequest(controlUserSessionId: string, missionId: number, name: string) {
  const response = request(
    'PUT',
    `${SERVER_URL}/v1/admin/mission/${missionId}/name`,
    {
      headers: { controlUserSessionId },
      json: { name }
    }
  );

  return response;
}

export function adminLaunchVehicleCreateRequest(
  controlUserSessionId: string,
  name: string,
  description: string,
  maxCrewWeight: number,
  maxPayloadWeight: number,
  launchVehicleWeight: number,
  thrustCapacity: number,
  maneuveringFuel: number
) {
  const result = request('POST',
        `${SERVER_URL}/v1/admin/launchvehicle`,
        {
          json: {
            name,
            description,
            maxCrewWeight,
            maxPayloadWeight,
            launchVehicleWeight,
            thrustCapacity,
            maneuveringFuel
          },
          headers: {
            controlUserSessionId
          }
        }
  );
  return result;
}

export function adminLaunchVehicleInfoRequest(
  controlUserSessionId: string,
  launchVehicleId: number
) {
  const result = request('GET',
        `${SERVER_URL}/v1/admin/launchvehicle/${launchVehicleId}`,
        {
          headers: {
            controlUserSessionId
          }
        }
  );
  return result;
}

export function adminLaunchVehicleListRequest(controlUserSessionId: string) {
  const result = request(
    'GET',
        `${SERVER_URL}/v1/admin/launchvehicle/list`,
        {
          headers: {
            controlUserSessionId
          }
        }
  );

  return result;
}

export function adminLaunchListRequest(controlUserSessionId: string) {
  const result = request(
    'GET',
    `${SERVER_URL}/v1/admin/launch/list`,
    {
      headers: {
        controlUserSessionId
      }
    }
  );

  return result;
}

export function adminLaunchCreateRequest(controlUserSessionId: string,
  missionId: number,
  launchInputParams: LaunchInput
) {
  const result = request('POST',
        `${SERVER_URL}/v1/admin/mission/${missionId}/launch`,
        {
          json: {
            launchVehicleId: launchInputParams.launchVehicleId,
            payload: launchInputParams.payload,
            launchParameters: launchInputParams.launchParameters
          },
          headers: {
            controlUserSessionId
          }
        }
  );
  return result;
}

export function adminLaunchInfoRequest(controlUserSessionId: string,
  missionId: number,
  launchId: number
) {
  const result = request('GET',
        `${SERVER_URL}/v1/admin/mission/${missionId}/launch/${launchId}`,
        {
          headers: {
            controlUserSessionId
          }
        }
  );
  return result;
}

export function adminLaunchStateUpdateRequest(controlUserSessionId: string,
  missionId: number,
  launchId: number,
  action: string
) {
  const result = request('PUT',
        `${SERVER_URL}/v1/admin/mission/${missionId}/launch/${launchId}/status`,
        {
          headers: {
            controlUserSessionId
          },
          json: {
            action
          }
        }
  );
  return result;
}

export function adminAstronautAllocateRequest(
  controlUserSessionId: string,
  missionId: number,
  launchId: number,
  astronautId: number
) {
  const result = request(
    'POST',
    `${SERVER_URL}/v1/admin/mission/${missionId}/launch/${launchId}/allocate/${astronautId}`,
    {
      headers: {
        controlUserSessionId
      }
    }
  );

  return result;
}

export function adminAstronautDeallocateRequest(controlUserSessionId: string,
  missionId: number,
  launchId: number,
  astronautId: number
) {
  const result = request('DELETE',
      `${SERVER_URL}/v1/admin/mission/${missionId}/launch/${launchId}/allocate/${astronautId}`,
      {
        headers: {
          controlUserSessionId
        }
      }
  );
  return result;
}

export function adminLaunchVehicleRetireRequest(controlUserSessionId: string, launchVehicleId: number) {
  let result = request('DELETE',`${SERVER_URL}/v1/admin/launchvehicle/${launchVehicleId}`, {
    headers: { controlUserSessionId},
  });
  return result;
}

export function adminLaunchVehicleUpdateRequest(controlUserSessionId: string,
  launchVehicleId: number, 
  name: string,
  description: string,
  maxCrewWeight: number,
  maxPayloadWeight: number,
  launchVehicleWeight: number,
  thrustCapacity: number,
  maneuveringFuel: number) {
  let result = request('PUT',
    `${SERVER_URL}/v1/admin/launchvehicle/${launchVehicleId}`,
    {
      headers: {
        controlUserSessionId
      },
      json: {
        name,
        description,
        maxCrewWeight,
        maxPayloadWeight,
        launchVehicleWeight,
        thrustCapacity,
        maneuveringFuel
      }
    }
  );
  return result;
}

export function adminAstronautLlmChatRequest(astronautId: number, messageRequest: string) {
  const result = request(
    'POST',
    `${SERVER_URL}/v1/admin/astronaut/${astronautId}/llmchat`,
    {
      json: { messageRequest }
    }
  );
  return result;
}

export function adminPayloadDeployedListRequest(controlUserSessionId: string) {
  return request('GET', `${SERVER_URL}/v1/admin/payload/deployedList`, {
    headers: { controlUserSessionId },
  });
}
