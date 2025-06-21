
import { Route, Routes } from 'react-router-dom'
import './App.css'
import Sensor from './pages/sensor/Sensor'
import Signin from './pages/auth/Signin'

function App() {

  return (
    <>
      <Routes>
        <Route path='/sensor'element={<Sensor />} />
        <Route path='' element={<Signin />} />
      </Routes>
    </>
  )
}

export default App
