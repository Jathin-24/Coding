import React, { useState } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Registry } from './components/Registry';
import { Login } from './components/Login';
import { Register } from './components/Register';
import { AdminDashboard } from './components/AdminDashboard';
import { ToolSubmissionWizard } from './components/ToolSubmissionWizard';
import { AuthProvider, useAuth } from './context/AuthContext';

function AppContent() {
    const [currentView, setCurrentView] = useState('home');
    const { isAuthenticated, user, logout } = useAuth();

    const handleLogout = () => {
        logout();
        setCurrentView('home');
    };

    const handleSubmitSuccess = () => {
        alert('Tool submitted successfully! It will be reviewed by an admin.');
        setCurrentView('home');
    };

    const renderView = () => {
        switch (currentView) {
            case 'login':
                return (
                    <Login
                        onLoginSuccess={() => {
                            if (user?.role === 'admin') {
                                setCurrentView('admin');
                            } else {
                                setCurrentView('home');
                            }
                        }}
                        onSwitchToRegister={() => setCurrentView('register')}
                    />
                );

            case 'register':
                return (
                    <Register
                        onRegisterSuccess={() => setCurrentView('home')}
                        onSwitchToLogin={() => setCurrentView('login')}
                    />
                );

            case 'admin':
                return <AdminDashboard onLogout={handleLogout} />;

            case 'submit':
                return (
                    <ToolSubmissionWizard
                        onSuccess={handleSubmitSuccess}
                        onCancel={() => setCurrentView('home')}
                    />
                );

            default:
                return (
                    <>
                        <Hero />
                        <Registry />
                    </>
                );
        }
    };

    return (
        <div className="min-h-screen bg-[var(--bg-dark)] text-[var(--text-main)]">
            {currentView !== 'admin' && (
                <Header
                    onNavigate={setCurrentView}
                    isAuthenticated={isAuthenticated}
                    user={user}
                    onLogout={handleLogout}
                />
            )}
            {renderView()}
        </div>
    );
}

function App() {
    return (
        <AuthProvider>
            <AppContent />
        </AuthProvider>
    );
}

export default App;
