import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { PaymentProvider } from './context/PaymentContext';
import { Toaster } from 'react-hot-toast';

import Navbar from './components/Navbar';
import GeminiChat from './components/GeminiChat';
import Login from './pages/Login';
import Register from './pages/Register';
import StudentDashboard from './pages/StudentDashboard';
import InstructorDashboard from './pages/InstructorDashboard';
import AdminDashboard from './pages/AdminDashboard';
import Wallet from './pages/Wallet';
import Chat from './pages/Chat';
import Wishlist from './pages/Wishlist';
import Revenue from './pages/Revenue';
import ManageAdmins from './pages/ManageAdmins';
import LandingPage from './pages/LandingPage';

const ProtectedRoute = ({ children, allowedRoles }) => {
    const { user, loading } = useAuth();

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
            <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
    );

    if (!user) return <Navigate to="/login" />;
    if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to="/" />;

    return children;
};

const RootRedirect = () => {
    const { user, loading } = useAuth();
    if (loading) return null;
    if (!user) return <LandingPage />;

    if (user.role === 'ADMIN' || user.role === 'SUPER_ADMIN') return <Navigate to="/admin-dashboard" />;
    if (user.role === 'INSTRUCTOR') return <Navigate to="/instructor-dashboard" />;
    return <Navigate to="/student-dashboard" />;
};

function App() {
    return (
        <Router>
            <ThemeProvider>
                <AuthProvider>
                    <PaymentProvider>
                        <div className="min-h-screen bg-white dark:bg-slate-950 transition-colors duration-300 selection:bg-primary/30 selection:text-primary">
                            <Toaster
                                position="top-right"
                                toastOptions={{
                                    className: 'glass-card border-none shadow-2xl font-bold text-sm',
                                    duration: 4000,
                                    style: {
                                        borderRadius: '1rem',
                                        background: 'rgba(255, 255, 255, 0.8)',
                                        backdropFilter: 'blur(10px)',
                                    }
                                }}
                            />
                            <Routes>
                                <Route path="/" element={<RootRedirect />} />
                                <Route path="/login" element={<Login />} />
                                <Route path="/register" element={<Register />} />

                                <Route
                                    path="/student-dashboard"
                                    element={
                                        <ProtectedRoute allowedRoles={['STUDENT', 'ADMIN', 'SUPER_ADMIN']}>
                                            <StudentDashboard />
                                        </ProtectedRoute>
                                    }
                                />

                                <Route
                                    path="/wishlist"
                                    element={
                                        <ProtectedRoute allowedRoles={['STUDENT', 'INSTRUCTOR', 'ADMIN', 'SUPER_ADMIN']}>
                                            <Wishlist />
                                        </ProtectedRoute>
                                    }
                                />

                                <Route
                                    path="/favorites"
                                    element={
                                        <ProtectedRoute allowedRoles={['STUDENT', 'INSTRUCTOR', 'ADMIN', 'SUPER_ADMIN']}>
                                            <Wishlist />
                                        </ProtectedRoute>
                                    }
                                />

                                <Route
                                    path="/instructor-dashboard"
                                    element={
                                        <ProtectedRoute allowedRoles={['INSTRUCTOR', 'ADMIN', 'SUPER_ADMIN']}>
                                            <InstructorDashboard />
                                        </ProtectedRoute>
                                    }
                                />

                                <Route
                                    path="/admin-dashboard"
                                    element={
                                        <ProtectedRoute allowedRoles={['ADMIN', 'SUPER_ADMIN']}>
                                            <AdminDashboard />
                                        </ProtectedRoute>
                                    }
                                />

                                <Route
                                    path="/revenue"
                                    element={
                                        <ProtectedRoute allowedRoles={['SUPER_ADMIN', 'INSTRUCTOR']}>
                                            <Revenue />
                                        </ProtectedRoute>
                                    }
                                />

                                <Route
                                    path="/manage-admins"
                                    element={
                                        <ProtectedRoute allowedRoles={['SUPER_ADMIN']}>
                                            <ManageAdmins />
                                        </ProtectedRoute>
                                    }
                                />

                                <Route
                                    path="/wallet"
                                    element={
                                        <ProtectedRoute allowedRoles={['STUDENT', 'INSTRUCTOR', 'ADMIN', 'SUPER_ADMIN']}>
                                            <Wallet />
                                        </ProtectedRoute>
                                    }
                                />

                                <Route
                                    path="/chat"
                                    element={
                                        <ProtectedRoute allowedRoles={['STUDENT', 'INSTRUCTOR', 'ADMIN', 'SUPER_ADMIN']}>
                                            <Chat />
                                        </ProtectedRoute>
                                    }
                                />
                            </Routes>
                            <GeminiChat />
                        </div>
                    </PaymentProvider>
                </AuthProvider>
            </ThemeProvider>
        </Router>
    );
}

export default App;
