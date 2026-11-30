import { setData } from '../../src/dataStore';
import { adminAstronautLlmChatHistory } from '../../src/llmchat';
import { DataStore, missionLaunchState } from '../../src/type';

const buildStore = (): DataStore => ({
  controlUsers: [],
  missions: [
    {
      missionId: 1,
      ownerControlUserId: 1,
      name: 'Moon Mission',
      description: 'Travel to the moon',
      target: 'Moon',
      timeCreated: 1,
      timeLastEdited: 1,
      assignedAstronautId: [10]
    }
  ],
  astronauts: [
    {
      astronautId: 10,
      controlUserId: 1,
      nameFirst: 'Neil',
      nameLast: 'Armstrong',
      rank: 'Commander',
      age: 38,
      weight: 75,
      height: 180,
      timeCreated: 1,
      timeLastEdited: 1,
      assignedMissionId: 1
    },
    {
      astronautId: 20,
      controlUserId: 1,
      nameFirst: 'Buzz',
      nameLast: 'Aldrin',
      rank: 'Pilot',
      age: 39,
      weight: 78,
      height: 178,
      timeCreated: 1,
      timeLastEdited: 1,
      assignedMissionId: 1
    }
  ],
  sessionCheckList: {},
  launchVehicles: [],
  payloads: [],
  launches: [
    {
      launchId: 100,
      missionCopy: {
        missionId: 1,
        ownerControlUserId: 1,
        name: 'Moon Mission',
        description: 'Travel to the moon',
        target: 'Moon',
        timeCreated: 1,
        timeLastEdited: 1,
        assignedAstronautId: [10]
      },
      timeCreated: 1,
      timeLastEdited: 1,
      state: missionLaunchState.LAUNCHING,
      assignedLaunchVehicleId: 1,
      remainingLaunchVehicleManeuveringFuel: 10,
      payloadId: 1,
      allocatedAstronauts: [10],
      launchCalculationParameters: {
        targetDistance: 12000,
        thrustFuel: 1000,
        fuelBurnRate: 20,
        activeGravityForce: 9.8
      }
    },
    {
      launchId: 101,
      missionCopy: {
        missionId: 1,
        ownerControlUserId: 1,
        name: 'Moon Mission',
        description: 'Travel to the moon',
        target: 'Moon',
        timeCreated: 1,
        timeLastEdited: 1,
        assignedAstronautId: [10]
      },
      timeCreated: 1,
      timeLastEdited: 1,
      state: missionLaunchState.ON_EARTH,
      assignedLaunchVehicleId: 1,
      remainingLaunchVehicleManeuveringFuel: 10,
      payloadId: 2,
      allocatedAstronauts: [10],
      launchCalculationParameters: {
        targetDistance: 13000,
        thrustFuel: 1000,
        fuelBurnRate: 20,
        activeGravityForce: 9.8
      }
    }
  ],
  messageHistory: [
    {
      launchId: 100,
      messageLog: [
        {
          astronautId: 10,
          messageId: 1,
          chatbotResponse: false,
          messageContent: 'How far is the moon from Earth?',
          timeSent: 1000
        },
        {
          astronautId: 10,
          messageId: 2,
          chatbotResponse: true,
          messageContent: 'The moon is about 384400 km from Earth.',
          timeSent: 1001
        },
        {
          astronautId: 20,
          messageId: 3,
          chatbotResponse: false,
          messageContent: 'Hello chatbot',
          timeSent: 1002
        }
      ]
    },
    {
      launchId: 101,
      messageLog: [
        {
          astronautId: 10,
          messageId: 4,
          chatbotResponse: false,
          messageContent: 'Mission complete',
          timeSent: 1003
        }
      ]
    }
  ]
});

beforeEach(() => {
  setData(buildStore());
});

describe('adminAstronautLlmChatHistory', () => {
  test('Throws when astronautId is invalid', () => {
    expect(() => adminAstronautLlmChatHistory(999)).toThrow();
  });

  test('Throws when astronaut is not currently in an active launch', () => {
    expect(() => adminAstronautLlmChatHistory(20)).toThrow();
  });

  test('Returns empty chatHistory when astronaut has no message records', () => {
    const data = buildStore();
    data.messageHistory = [];
    setData(data);

    expect(adminAstronautLlmChatHistory(10)).toStrictEqual({
      chatHistory: []
    });
  });

  test('Returns only the current astronaut message history grouped by launchId', () => {
    expect(adminAstronautLlmChatHistory(10)).toStrictEqual({
      chatHistory: [
        {
          launchId: 100,
          messageLog: [
            {
              astronautId: 10,
              messageId: 1,
              chatbotResponse: false,
              messageContent: 'How far is the moon from Earth?',
              timeSent: 1000
            },
            {
              astronautId: 10,
              messageId: 2,
              chatbotResponse: true,
              messageContent: 'The moon is about 384400 km from Earth.',
              timeSent: 1001
            }
          ]
        },
        {
          launchId: 101,
          messageLog: [
            {
              astronautId: 10,
              messageId: 4,
              chatbotResponse: false,
              messageContent: 'Mission complete',
              timeSent: 1003
            }
          ]
        }
      ]
    });
  });
});
