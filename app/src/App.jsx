import { BrowserRouter, Routes, Route } from 'react-router-dom';
import AppShell from './components/shell/AppShell';
import Dashboard from './pages/Dashboard';
import Chat from './pages/Chat';
import Drafting from './pages/Drafting';
import MyDocuments from './pages/MyDocuments';
import { AuthProvider } from './context/AuthContext';
import { PanelProvider } from './context/PanelContext';

export default function App() {
  return (
    <AuthProvider>
      <PanelProvider>
        <BrowserRouter basename="/nyaya/app">
          <Routes>
            <Route element={<AppShell />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/chat" element={<Chat />} />
              <Route path="/drafting" element={<Drafting />} />
              <Route path="/documents" element={<MyDocuments />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </PanelProvider>
    </AuthProvider>
  );
}
