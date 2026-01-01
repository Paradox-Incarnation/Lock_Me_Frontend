import React from 'react';
import '@/App.css';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Home } from './components/Home';
import { Receiver } from './components/Receiver';

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/share/:id" element={<Receiver />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;