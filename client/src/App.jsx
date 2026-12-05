import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Auth from './pages/Auth';
import MyShop from './pages/MyShop';
import Shop from './pages/Shop';
import Product from './pages/Product';
import Profile from './pages/Profile';
import Favorites from './pages/Favorites';
import Motion from './components/Motion';
import PaintBackground from './components/PaintBackground';
import { FavoritesProvider } from './services/favorites';
import Dashboard from './pages/Dashboard';
import Admin from './pages/Admin';
import { useSession } from './services/hooks';
export default function App() {
  const session = useSession(); const loc = useLocation();
  if (session === undefined) return null;
  return (
    <FavoritesProvider session={session}>
    <PaintBackground />
    <Motion />
    <div className="app">
      <Navbar session={session} />
      <main key={loc.pathname} className={`page${['/admin', '/dashboard'].includes(loc.pathname) ? ' wide' : ''}`}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop/:id" element={<Shop session={session} />} />
          <Route path="/product/:id" element={<Product session={session} />} />
          <Route path="/auth" element={session ? <Navigate to="/my-shop" /> : <Auth />} />
          <Route path="/admin" element={<Admin session={session} />} />
          <Route path="/profile" element={session ? <Profile session={session} /> : <Navigate to="/auth" />} />
          <Route path="/favorites" element={session ? <Favorites /> : <Navigate to="/auth" />} />
          <Route path="/dashboard" element={session ? <Dashboard session={session} /> : <Navigate to="/auth" />} />
          <Route path="/my-shop" element={session ? <MyShop session={session} /> : <Navigate to="/auth" />} />
        </Routes>
      </main>
      <Footer session={session} />
    </div>
    </FavoritesProvider>
  );
}
