import React from 'react';
import { StatusBar } from 'expo-status-bar';
import TotemScreen from './src/screens/TotemScreen';

export default function App() {
  return (
    <>
      <StatusBar style="light" />
      <TotemScreen />
    </>
  );
}
