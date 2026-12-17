// Mounted only in the Pi edition. The verified identity is held in memory.
// Local play never gives access to paid features, cloud saves or a family roster.
export function mountPiArcade(){
  const byId=id=>document.getElementById(id);
  const dialog=byId('pi-player'),action=byId('pi-signin'),status=byId('pi-status');
  const open=byId('pi-open'),label=byId('pi-state');
  let user='',expires=0,used=0,busy=false,initialized=false;
  const signedIn=()=>!!user&&expires>Date.now();
  try{used=Math.max(0,Number(sessionStorage.getItem('avk-pi-plays'))||0)}catch{}
  function refresh(){
    const active=signedIn();
    label.textContent=active?'Signed in as @'+user+' · Scores stay on this device.':
      (used>=2?'Guest rounds complete.':'Guest play · '+(2-used)+(used===1?' free round left.':' free rounds left.'))+' An adult can sign in with Pi for more games.';
    open.textContent=active?'Pi player':'Pi sign-in';
    action.textContent=active?'End Arcade session':'Sign in with Pi';
    byId('pi-series').hidden=!active;
  }
  function prompt(){
    refresh();status.textContent='';
    if(!dialog.open)dialog.showModal();
  }
  open.addEventListener('click',prompt);
  byId('pi-menu').addEventListener('click',()=>{byId('arcade-more').close();prompt()});
  byId('pi-series').addEventListener('click',()=>{dialog.close();byId('arcade-random').click()});
  function init(){
    if(!window.Pi||initialized)return;
    window.Pi.init({version:'2.0',sandbox:false});
    initialized=true;
  }
  const setup=()=>{try{init()}catch{status.textContent='Open this Arcade in Pi Browser to sign in.'}};
  byId('pi-sdk').addEventListener('load',setup);
  setup();
  action.addEventListener('click',async()=>{
    if(busy)return;
    if(signedIn()){user='';expires=0;refresh();status.textContent='Arcade session ended.';return}
    busy=true;action.disabled=true;
    try{
      init();
      if(!initialized)throw new Error('unavailable');
      status.textContent='Approve sign-in in Pi Browser. No payment is requested.';
      // No payment scope, approvals or settlement in this free edition.
      const auth=await window.Pi.authenticate(['username'],()=>{});
      if(!auth?.accessToken)throw new Error('cancelled');
      const result=await fetch('/api/arcade/pi-session',{method:'POST',headers:{Authorization:'Bearer '+auth.accessToken},
        credentials:'omit',redirect:'error',cache:'no-store'});
      if(!result.ok)throw new Error('not verified');
      const data=await result.json();
      if(data.verified!==true||typeof data.username!=='string'||!data.username||!(data.until>Date.now()))throw new Error('invalid');
      user=data.username;expires=data.until;refresh();
      status.textContent='Ready to play. Choose a challenge or return to the game covers.';
    }catch{status.textContent='Sign-in was not completed. Open the Arcade in Pi Browser and try again.'}
    finally{busy=false;action.disabled=false}
  });
  refresh();
  return {signedIn,prompt,allow(){
    if(signedIn())return true;
    if(used>=2){prompt();return false}
    used++;
    try{sessionStorage.setItem('avk-pi-plays',String(used))}catch{}
    refresh();return true;
  }};
}
