// This file is used to configure jest
module.exports = {
    preset: 'ts-jest',
    testEnvironment: 'node',
    maxWorkers: 1,
    silent: false,
    verbose: true,
    transform: {
      '^.+\\.(ts|tsx|js)$': 'ts-jest'
    },
    testPathIgnorePatterns: [
      "./tests/Iteration1Test",
      "./tests/logicFunction",
    ]
  };
  