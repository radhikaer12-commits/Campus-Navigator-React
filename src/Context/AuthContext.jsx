import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {

    const [User, setUser] = useState(() => {
        const savedUser = localStorage.getItem("loggedInUser");

        return savedUser ? JSON.parse(savedUser) : null;
    });

    useEffect(() => {
        if (User) {
            // Don't store the password in localStorage
            const safeUser = { ...User };
            delete safeUser.password;

            localStorage.setItem(
                "loggedInUser",
                JSON.stringify(safeUser)
            );
        } else {
            localStorage.removeItem("loggedInUser");
        }
    }, [User]);

    return (
        <AuthContext.Provider
            value={{
                User,
                setUser
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
