import HTTPError from 'http-errors';
import { getData, setData } from '../dataStore';
import { genPayloadId } from './genPayloadId';
import { payloadDescriptionValidCheck } from './payloadDescriptionValidCheck';
import { payloadWeightValidCheck } from './payloadWeightValidCheck';
/**
 * Creates a new payload, validates its description and weight compatibility,
 * and saves it to the data store.
 * * @param {string} description - The description of the payload
 * @param {number} weight - The weight of the payload
 * @param {number} launchVehicleId - The ID of the intended launch vehicle for weight validation
 * @returns {{ payloadId: number }} An object containing the unique ID of the created payload
 * @throws {HTTPError} 400 error if description or weight validation fails
 */
export function payloadCreate(description: string, weight: number, launchVehicleId: number) {
  if (!payloadDescriptionValidCheck(description)) {
    throw HTTPError(400, `Payload Description: ${description} is not valid`);
  }

  if (!payloadWeightValidCheck(weight, launchVehicleId)) {
    throw HTTPError(400, `Payload Weight: ${weight} is not valid for Launch Vehicle: ${launchVehicleId}`);
  }

  const data = getData();
  const payloadId = genPayloadId();

  data.payloads.push({
    payloadId,
    description,
    weight,
    deployed: false
  });

  setData(data);

  return { payloadId };
}
