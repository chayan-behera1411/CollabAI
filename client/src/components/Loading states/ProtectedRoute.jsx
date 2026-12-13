import React from "react";
import { useAuth } from "../../context/AuthContext";
import { Navigate } from "react-router-dom";

export const ProtectedRoute = ({ children })=>{
    //Tri-state lifecycle: "loading" | "authenticated" | "unauthenticated"
    // const [authState, setAuthState] = useState("loading");

    //Global user object & loading boolean from AuthContext
    const { user, loading } = useAuth();

    // useEffect NOT NEEDED ANYMORE ----> due to usage of CUSTOM useAuth HOOK that does the same
    // thing globally for fetching JWT data and verifying Session + Global User & Loading state 

    // useEffect(()=>{
    //     const verifySession = async () => {
    //         try{
    //             const response = await fetch("http://localhost:5000/api/login/check-auth", {
    //                 method: "GET",
    //                 headers: { "Content-Type": "application/json" },
    //                 //Crucial: automatically attaches the HTTPOnly collabai_jwt cookie
    //                 credentials: "include"
    //             });

    //             const data = await response.json();

    //             if(response.ok && data.success) setAuthState("authenticated");
    //             else setAuthState("unauthenticated");

    //         }catch(error){
    //             //if backend is unreachable or throws n/w error
    //             setAuthState("unauthenticated");
    //         }
    //     };

    //     verifySession();
    // }, []);

    //State 1: In-Flight Verification (Pending)
    if(loading){
        return(
            <div style={{
                display: "flex",
                height: "100vh",
                width: "100vw",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "#1e1e1e",
                color: "#11a52e",
                fontFamily: "monospace"
            }}>
                <p>Verifying CollabAI session...</p>
            </div>
        );
    }

    //State 2: Verification Failed (Unauthenticated)
    //EARLY VERSION ---------
    // if(authState === "unauthenticated"){
    //     //replace: true prevents the user from clicking the browser "Back" button to re-enter
    //     return <Navigate to="/login" replace />;
    // }
    //State 2: NEW VERSION ----------
    if(!user){
        return <Navigate to="/login" replace/>;
    }

    //State 3: Verification Passed (Authenticated)
    return children;
};