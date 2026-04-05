import React, { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext();

const STORAGE_KEY = 'spendwise_auth_user';
const REGISTERED_USERS_KEY = 'spendwise_registered_users';

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoadingAuth, setIsLoadingAuth] = useState(true);

    // Get registered users from localStorage
    const getRegisteredUsers = () => {
        const storedUsers = localStorage.getItem(REGISTERED_USERS_KEY);
        if (!storedUsers) {
            // Initial default user
            const defaultUsers = [{
                id: 'demo-user-1',
                email: 'admin@spendwise.com',
                name: 'Admin User',
                password: 'password', // For demo purposes
                role: 'admin'
            }];
            localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify(defaultUsers));
            return defaultUsers;
        }
        return JSON.parse(storedUsers);
    };

    useEffect(() => {
        // Initial session check
        const storedUser = localStorage.getItem(STORAGE_KEY);
        if (storedUser) {
            try {
                const parsedUser = JSON.parse(storedUser);
                setUser(parsedUser);
                setIsAuthenticated(true);
            } catch (e) {
                console.error('Failed to parse stored user', e);
                localStorage.removeItem(STORAGE_KEY);
            }
        }
        // Initialize registered users list
        getRegisteredUsers();
        setIsLoadingAuth(false);
    }, []);

    const login = async (email, password) => {
        setIsLoadingAuth(true);
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                const cleanEmail = email.trim().toLowerCase();
                const cleanPassword = password.trim();
                const users = getRegisteredUsers();
                const foundUser = users.find(u => u.email.toLowerCase() === cleanEmail);

                if (!foundUser) {
                    setIsLoadingAuth(false);
                    reject(new Error('USER_NOT_FOUND'));
                    return;
                }

                if (foundUser.password !== cleanPassword) {
                    setIsLoadingAuth(false);
                    reject(new Error('Invalid password. Please try again.'));
                    return;
                }

                // Don't store password in session
                const { password: _, ...userSession } = foundUser;
                setUser(userSession);
                setIsAuthenticated(true);
                localStorage.setItem(STORAGE_KEY, JSON.stringify(userSession));
                setIsLoadingAuth(false);
                resolve(userSession);
            }, 800);
        });
    };

    const signup = async (name, email, password) => {
        setIsLoadingAuth(true);
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                const cleanName = name.trim();
                const cleanEmail = email.trim().toLowerCase();
                const cleanPassword = password.trim();

                if (cleanName && cleanEmail && cleanPassword) {
                    const users = getRegisteredUsers();
                    
                    if (users.some(u => u.email.toLowerCase() === cleanEmail)) {
                        setIsLoadingAuth(false);
                        reject(new Error('This email is already registered.'));
                        return;
                    }

                    const newUser = {
                        id: `user-${Date.now()}`,
                        email: cleanEmail,
                        name: cleanName,
                        password: cleanPassword,
                        role: 'user'
                    };

                    const updatedUsers = [...users, newUser];
                    localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify(updatedUsers));

                    // Session user (without password)
                    const { password: _, ...userSession } = newUser;
                    setUser(userSession);
                    setIsAuthenticated(true);
                    localStorage.setItem(STORAGE_KEY, JSON.stringify(userSession));
                    setIsLoadingAuth(false);
                    resolve(userSession);
                } else {
                    setIsLoadingAuth(false);
                    reject(new Error('Please fill all fields'));
                }
            }, 800);
        });
    };

    const logout = () => {
        setUser(null);
        setIsAuthenticated(false);
        localStorage.removeItem(STORAGE_KEY);
    };

    const resetPassword = async (email) => {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                const cleanEmail = email.trim().toLowerCase();
                const users = getRegisteredUsers();
                const foundUser = users.find(u => u.email.toLowerCase() === cleanEmail);
                if (foundUser) {
                    resolve({ success: true, message: `Reset link sent to ${cleanEmail}` });
                } else {
                    reject(new Error('Email not found. Please create an account.'));
                }
            }, 1000);
        });
    };

    return (
        <AuthContext.Provider value={{
            user,
            isAuthenticated,
            isLoadingAuth,
            login,
            signup,
            logout,
            resetPassword
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
