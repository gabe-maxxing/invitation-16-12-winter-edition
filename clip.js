// Load after the team clip implementation to retain its make/share contract.
// The organisers release is derived from the approved Motion master.
const teamClips=window.KaolyClip;
const releaseRoot=new URL("out/",import.meta.url);
export async function make(team, options={}){
  if(options.mode!=="organisers"){
    if(!teamClips?.make)throw new Error("Load the team clip implementation first");
    return teamClips.make(team,options);
  }
  const format=options.format ?? "mp4";
  if(!["gif","mp4"].includes(format))throw new Error("Unsupported clip format");
  const response=await fetch(new URL("organisers."+format,releaseRoot));
  if(!response.ok)throw new Error("Organisers export unavailable");
  return response.blob();
}
window.KaolyClip={...teamClips,make};
