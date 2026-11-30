// YOU SHOULD MODIFY THIS OBJECT BELOW ONLY
// It should be informed by your data model walkthrough from Iteration 0
import { DataStore } from './type';

export let data: DataStore = {
  controlUsers: [],
  missions: [],
  astronauts: [],
  sessionCheckList: {},
  launchVehicles: [],
  payloads: [],
  launches: [],
  messageHistory: []
};

export const errorCategories = {
  BAD_INPUT: 'BAD_INPUT',
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  INACCESSIBLE_VALUE: 'INACCESSIBLE_VALUE',
  UNKNOWN: 'UNKNOWN'
};

// YOU SHOULD MODIFY THIS OBJECT ABOVE ONLY

// YOU SHOULDNT NEED TO MODIFY THE FUNCTIONS BELOW IN ITERATION 1

/*
Example usage
    let store = getData()
    console.log(store) # Prints { 'names': ['Hayden', 'Tam', 'Rani', 'Giuliana', 'Rando'] }

    names = store.names

    names.pop()
    names.push('Jake')

    console.log(store) # Prints { 'names': ['Hayden', 'Tam', 'Rani', 'Giuliana', 'Jake'] }
    setData(store)
*/

// Use get() to access the data
export function getData(): DataStore {
  return data;
}

// Use set(newData) to pass in the entire data object, with modifications made
export function setData(newData: DataStore): void {
  data = newData;
}
