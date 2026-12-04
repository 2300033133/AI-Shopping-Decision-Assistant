// ============================================================
// ShopWise AI — App Entry (Routing)
// ============================================================
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import ComparePage from './pages/ComparePage';
import SavedPage from './pages/SavedPage';
import BrowsePage from './pages/BrowsePage';

function App() {
  return (
    <AppProvider>
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/compare" element={<ComparePage />} />
            <Route path="/saved" element={<SavedPage />} />
            <Route path="/browse" element={<BrowsePage />} />
          </Routes>
        </Layout>
      </Router>
    </AppProvider>
  );
}

export default App;
