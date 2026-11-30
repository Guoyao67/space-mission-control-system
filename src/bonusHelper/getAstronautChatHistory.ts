import { getData } from '../dataStore';

export function getAstronautChatHistory(astronautId: number) {
  const data = getData();

  const chatHistory = (data.messageHistory ?? [])
    .map((singleLaunchHistory) => {
      const astronautMessageLog = singleLaunchHistory.messageLog.filter(
        (singleMessage) => singleMessage.astronautId === astronautId
      );

      if (astronautMessageLog.length === 0) {
        return null;
      }

      return {
        launchId: singleLaunchHistory.launchId,
        messageLog: astronautMessageLog
      };
    })
    .filter((singleLaunchHistory) => singleLaunchHistory !== null);

  return { chatHistory };
}
