import { BrowserRouter, Routes, Route } from "react-router-dom"
import Layout from "./components/Layout"
import Dashboard    from "./pages/Dashboard"
import TrendViewer  from "./pages/TrendViewer"
import TagBrowser   from "./pages/TagBrowser"
import DeviceStatus from "./pages/DeviceStatus"
import Settings     from "./pages/Settings"
import "./styles.css"

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index         element={<Dashboard />}    />
          <Route path="trends" element={<TrendViewer />}  />
          <Route path="tags"   element={<TagBrowser />}   />
          <Route path="devices" element={<DeviceStatus />} />
          <Route path="settings" element={<Settings />}   />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
