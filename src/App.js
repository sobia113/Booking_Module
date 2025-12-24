import { Route, BrowserRouter as Router, Routes } from 'react-router-dom';
import CreateOrder from './components/CreateOrder';
import Login from './components/Login';
import OrdersManagement from './components/OrdersManagement';


function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/orders" element={<OrdersManagement />} />
         <Route path="/create-order" element={<CreateOrder />} />
      </Routes>
    </Router>
  );
}

export default App;