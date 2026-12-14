import { HashRouter } from 'react-router-dom';
import { DemoProvider } from './contexts/DemoContext';
import { AppRoutes } from './routes/AppRoutes';
import { ToastContainer } from './components/common/ToastContainer';

export function App() {
  return (
    <DemoProvider>
      <HashRouter>
        <AppRoutes />
        <ToastContainer />
      </HashRouter>
    </DemoProvider>
  );
}

export default App;
