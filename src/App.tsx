
import { Route, Routes } from 'react-router-dom'
import './App.css'
import Sensor from './pages/sensor/Sensor'
import Signin from './pages/auth/Signin'
import Home from './pages/home/Home'
import Profile from './pages/profile/Profile'

function App() {

  return (
    <>
      <Routes>
        <Route path='/sensor'element={<Sensor />} />
        <Route path='' element={<Signin />} />
        <Route path='/home' element={<Home />} />
        <Route path='/profile' element={<Profile />} />
      </Routes>
    </>
  )
}

export default App
