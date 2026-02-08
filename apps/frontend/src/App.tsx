import { useState } from 'react';
import { Hero } from './components/Hero';
import { EditorLayout } from './components/Editor/Layout';

function App() {
  const [hasStarted, setHasStarted] = useState(false);

  return (
    <>
      {!hasStarted ? (
        <Hero onStart={() => setHasStarted(true)} />
      ) : (
        <EditorLayout />
      )}
    </>
  );
}

export default App;
