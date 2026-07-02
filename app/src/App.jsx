import { BrowserRouter, Routes, Route } from 'react-router-dom';
import AppShell from './components/shell/AppShell';
import ErrorBoundary from './components/common/ErrorBoundary';
import Dashboard from './pages/Dashboard';
import Chat from './pages/Chat';
import Drafting from './pages/Drafting';
import MyDocuments from './pages/MyDocuments';
import NotFound from './pages/NotFound';
import { AuthProvider } from './context/AuthContext';
import { PanelProvider } from './context/PanelContext';
import { DocsProvider } from './context/DocsContext';

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <DocsProvider>
          <PanelProvider>
            <BrowserRouter basename="/nyaya/app">
              <Routes>
                <Route element={<AppShell />}>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/chat" element={<Chat />} />
                  <Route path="/drafting" element={<Drafting />} />
                  <Route path="/documents" element={<MyDocuments />} />
                  <Route path="*" element={<NotFound />} />
                </Route>
              </Routes>
            </BrowserRouter>
          </PanelProvider>
        </DocsProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
