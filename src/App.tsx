import { useState } from 'react';
import { LandingPage } from './components/LandingPage';
import { MainGenerator } from './components/MainGenerator';
import './App.css';

function App() {
  const [started, setStarted] = useState(false);

  return (
    <>
      {!started ? (
        <LandingPage onStart={() => setStarted(true)} />
      ) : (
        <MainGenerator />
      )}
    </>
  );
}

export default App;
