/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';

jest.mock('../src/components/SplashScreen', () => {
  const ReactModule = require('react');
  const {View} = require('react-native');

  return function MockSplashScreen() {
    return ReactModule.createElement(View, {testID: 'splash'});
  };
});

jest.mock('../src/storage/settingsStorage', () => ({
  getSettings: jest.fn(() => Promise.resolve({})),
  saveSettings: jest.fn(() => Promise.resolve()),
}));

const originalWarn = console.warn;

beforeAll(() => {
  jest.spyOn(console, 'warn').mockImplementation((message, ...args) => {
    if (!String(message).includes('SafeAreaView has been deprecated')) {
      originalWarn(message, ...args);
    }
  });
});

afterAll(() => {
  jest.restoreAllMocks();
});

test('renders correctly', async () => {
  let renderer;
  await ReactTestRenderer.act(async () => {
    renderer = ReactTestRenderer.create(<App />);
    await Promise.resolve();
  });
  await ReactTestRenderer.act(async () => {
    renderer.unmount();
  });
});
