import {createContext,useContext,useState,type ReactNode} from 'react';
export type ForgeTheme='dark'|'light';
const KEY='signal-forge-public-theme';
function initialTheme():ForgeTheme {
 try{return localStorage.getItem(KEY)==='light'?'light':'dark';}catch{return 'dark';}
}
const Appearance=createContext<{theme:ForgeTheme;changeTheme:(next:ForgeTheme)=>void}|null>(null);
export function ForgeAppearanceProvider({children}:{children:ReactNode}){
 const [theme,setTheme]=useState<ForgeTheme>(initialTheme);
 const changeTheme=(next:ForgeTheme)=>{if(next!=='dark'&&next!=='light')return;setTheme(next);try{localStorage.setItem(KEY,next);}catch{/* Appearance only; never affects access. */}};
 return <Appearance.Provider value={{theme,changeTheme}}>{children}</Appearance.Provider>;
}
export function useForgeAppearance(){
 const value=useContext(Appearance);if(!value)throw new Error('Forge appearance provider missing');return value;
}
export function ForgeAppearanceSwitch(){
 const {theme,changeTheme}=useForgeAppearance();
 return <button type="button" data-testid="global-forge-theme-switch" aria-label={theme==='dark'?'Switch to Light Forge':'Switch to Dark Forge'} onClick={()=>changeTheme(theme==='dark'?'light':'dark')} className="forge-theme-switch"><span aria-hidden="true">{theme==='dark'?'☀':'☾'}</span><span className="hidden sm:inline">{theme==='dark'?'Light':'Dark'}</span></button>;
}
