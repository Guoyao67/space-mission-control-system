/**
 * genPayloadId.ts
 *
 * check existing payloadIds
 *
 * @returns a new ID
 */
import { getData } from '../dataStore';
import { Payload } from '../type';

export function genPayloadId() {
  const data = getData();

  if (data.payloads.length === 0) return 1;

  const maxId = Math.max(...data.payloads.map((p: Payload) => p.payloadId));

  return maxId + 1;
}
