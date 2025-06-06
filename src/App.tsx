
import { Route, Routes } from 'react-router-dom'
import './App.css'
import Sensor from './pages/sensor/Sensor'

function App() {

  return (
    <>
      <Routes>
        <Route path='/sensor'element={<Sensor />} />
      </Routes>
    </>
  )
}

export default App
