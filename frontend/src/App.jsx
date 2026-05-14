import { Routes, Route } from "react-router-dom"
import Navbar from "./components/Navbar"
import Home from "./pages/Home"
import VideoPlayer from "./pages/VideoPlayer"
import Login from "./pages/Login"
import Register from "./pages/Register"
import Search from "./pages/Search"
import AdminDashboard from "./pages/AdminDashboard"
import AdminUpload from "./pages/AdminUpload"
import Library from "./pages/Library"
import Profile from "./pages/Profile"
import Discovery from "./pages/Discovery"

function App() {
    return (
        <div>
            <Navbar />
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/discover" element={<Discovery />} />
                <Route path="/watch/:id" element={<VideoPlayer />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/search" element={<Search />} />
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/admin/upload" element={<AdminUpload />} />
                <Route path="/library" element={<Library />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/profile/:id" element={<Profile />} />
            </Routes>
        </div>
    )
}

export default App
