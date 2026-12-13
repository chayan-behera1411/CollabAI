//To make frontend kow globally whether logged in
//Hooks to create and manage global context -> whether user is logged in
import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null); //empty context object

//Broadcasts user state
export const AuthProvider = ({ children })=>{
    //if logged in, store { userId, email } / null
    const [user, setUser] = useState(null);
    //if still fetching -> true, if done -> false
    const [loading, setLoading] = useState(true);

    //Asks who is logged in
    const checkAuth = async()=>{
        try{
            //send Get req with credentials: 'include'
            //browser attatches collabai_jwt
            const response = await fetch('http://localhost:5000/api/login/check-auth', {
                method: 'GET',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include'
            });
            //parse json res from Express
            const data = await response.json();
            //if Express verified data then save
            if(response.ok && data.success) setUser(data.user);
            else setUser(null);

        }catch(error){
            //backend unreachable -> default log out for SAFETY
            setUser(null);
        }finally{
            //Mark initial check complete so Navbar and ProtectedRoute stop waiting
            setLoading(false);
        }
    };

    //CheckAuth() as soon as App mounted
    useEffect(()=>{
        checkAuth();
    }, []);

    //Broadcasr user, setUser, loading and checkAuth to every child component
    return(
        <AuthContext.Provider value={{user, setUser, loading, checkAuth}}>
            {children}
        </AuthContext.Provider>
    );
};

//CUSTOM useAuth HOOK ---> to read global user & loading state
export const useAuth = ()=> useContext(AuthContext);
//shortcut for any child component to call
// `const { user } = useAuth()`