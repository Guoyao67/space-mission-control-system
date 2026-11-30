import { getActiveLaunchByAstronautId, getAstronautChatHistory } from '../bonusHelper';

export function adminAstronautLlmChatHistory(astronautId: number) {
  getActiveLaunchByAstronautId(astronautId);

  return getAstronautChatHistory(astronautId);
}
