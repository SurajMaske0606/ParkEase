import { BrowserRouter } from 'react-router-dom';
import { DemoProvider } from './contexts/DemoContext';
import { AppRoutes } from './routes/AppRoutes';
import { ToastContainer } from './components/common/ToastContainer';

export function App() {
  return (
    <DemoProvider>
      <BrowserRouter>
        <AppRoutes />
        <ToastContainer />
      </BrowserRouter>
    </DemoProvider>
  );
}

export default App;
