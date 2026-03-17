import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { Dashboard, Projects, ProjectForm, ProjectView, SpecSheetForm, SpecSheetView } from './pages';
import './index.css';

function AppContent() {
  const { isLoading, error, clearError } = useApp();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Laden...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {error && (
        <div className="fixed top-4 right-4 z-50 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg shadow-lg flex items-center gap-3">
          <span>{error}</span>
          <button onClick={clearError} className="text-red-500 hover:text-red-700">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}
      <Routes>
       <Route path="/" element={<Dashboard />} />
       <Route path="/projects" element={<Projects />} />
       <Route path="/projects/new" element={<ProjectForm />} />
       <Route path="/projects/:id" element={<ProjectView />} />
       <Route path="/projects/:id/edit" element={<ProjectForm />} />
       <Route path="/projects/:projectId/specsheets/new" element={<SpecSheetForm />} />
       <Route path="/projects/:projectId/specsheets/:sheetId" element={<SpecSheetView />} />
       <Route path="/projects/:projectId/specsheets/:sheetId/edit" element={<SpecSheetForm />} />
       {/* <Route path="/projects/:projectId/items/new" element={<WorkItemForm />} />
       <Route path="/projects/:projectId/items/:itemId/edit" element={<WorkItemForm />} /> */}
     </Routes>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <AppContent />
      </AppProvider>
    </BrowserRouter>
  );
}

export default App;
