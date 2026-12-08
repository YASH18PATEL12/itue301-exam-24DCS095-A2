import{createContext,useContext,useState}from'react';
const AuthContext=createContext();
export function AuthProvider({children}){
 const [auth,setAuth]=useState(()=>JSON.parse(localStorage.getItem('swift-auth')||'null')||{customer:null,token:null,role:null});
 const login=data=>{const next={customer:data.customer,token:data.token,role:data.role};setAuth(next);localStorage.setItem('swift-auth',JSON.stringify(next));};
 const logout=()=>{setAuth({customer:null,token:null,role:null});localStorage.removeItem('swift-auth');};
 return <AuthContext.Provider value={{...auth,login,logout}}>{children}</AuthContext.Provider>;
}
export const useAuth=()=>useContext(AuthContext);
