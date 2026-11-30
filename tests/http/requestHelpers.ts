import request from 'sync-request';
import config from '../../src/config.json';
const port = config.port;
const url = config.url;

const SERVER_URL = `${url}:${port}`;

export function clearRequest() {
  let response = request('DELETE', `${SERVER_URL}/clear`, {});
  return response;
}

export function adminAuthRegisterRequest(email: string, password: string, nameFirst: string, nameLast: string) {
  let response = request(
      'POST',
      `${SERVER_URL}/v1/admin/auth/register`,
      {
          json: { email, password, nameFirst, nameLast }
      }
  );

  return response;
}

export function adminAuthLoginRequest(email: string, password: string) {
  let response = request(
      'POST',
      `${SERVER_URL}/v1/admin/auth/login`,
      {
          json : {email, password},
      }
  );
  return response;
}

export function adminAuthLogoutRequest(controlUserSessionId: string){
  let response = request(
      'POST',
      `${SERVER_URL}/v1/admin/auth/logout`,
      {
          headers: {controlUserSessionId}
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
  let response = request(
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
  let response = request(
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
          headers: {controlUserSessionId}
      }
  );

  return response;
}

export function adminMissionTransferRequest(controlUserSessionId: string, missiondId: number, userEmail: string) {
    let response = request(
        'POST',
        `${SERVER_URL}/v1/admin/mission/${missiondId}/transfer`,
        {
            json : {userEmail},
            headers: {controlUserSessionId}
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
      headers: {controlUserSessionId}
    }
  );

  return response;
}

export function adminMissionUnassignAstronautRequest(controlUserSessionId: string, missionId: number, astronautId: number) {
  const response = request(
    'DELETE',
    `${SERVER_URL}/v2/admin/mission/${missionId}/assign/${astronautId}`,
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