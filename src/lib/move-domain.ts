// Moving to a new web address without players losing their identity.
//
// Browsers keep saved data separately for each address, so on a new domain everyone would look brand new.
// When NEXT_PUBLIC_NEW_SITE is set (e.g. https://example.com), the old address forwards every visitor to
// the same page on the new one and carries their Stanillion data along in the part of the link after "#",
// which browsers never send to any server. The new address saves it and removes it from the link.
//
// Not set = switched off. Don't also turn on Vercel's own "Redirect to" for the old address: it would
// forward people before this can pick up their data.

export const OLD_HOST = 'stanillion.vercel.app';

// Returns the script to run before the page starts, or null while switched off.
export function moveDomainScript(newSite: string | undefined, oldHost = OLD_HOST): string | null {
  const site = newSite?.trim();
  if (!site) return null;
  let url: URL;
  try { url = new URL(site); } catch { return null; }
  if (url.protocol !== 'https:' || url.hostname === oldHost) return null;

  return `(function(){
var OLD=${JSON.stringify(oldHost)},NEW=${JSON.stringify(url.origin)},NEW_HOST=${JSON.stringify(url.hostname)};
var ID='stanillion_player_id',UUID=/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i,TAG='#moved=';
var KEEP=/^stanillion_(player_id|nickname|music|lb_declined_[a-z]+_[0-9]+)$/;
var host=location.hostname;
if(host===OLD){
  var hash=location.hash;
  try{
    var data={};
    for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(KEEP.test(k))data[k]=localStorage.getItem(k);}
    if(UUID.test(data[ID]||''))hash=TAG+encodeURIComponent(JSON.stringify(data));
  }catch(e){}
  location.replace(NEW+location.pathname+location.search+hash);
}else if(host===NEW_HOST&&location.hash.indexOf(TAG)===0){
  var raw=location.hash.slice(TAG.length);
  history.replaceState(null,'',location.pathname+location.search);
  try{
    var saved=JSON.parse(decodeURIComponent(raw));
    if(!localStorage.getItem(ID)&&UUID.test(saved[ID]||'')){
      Object.keys(saved).forEach(function(k){
        if(KEEP.test(k)&&typeof saved[k]==='string'&&saved[k].length<=100)localStorage.setItem(k,saved[k]);
      });
    }
  }catch(e){}
}
})();`;
}
