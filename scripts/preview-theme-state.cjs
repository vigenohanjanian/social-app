async function setTheme(context,mode,locale='en-US') {
 await context.addInitScript(({mode,locale})=>{
 const lang=locale.startsWith('hy')?'hy':'en';
 localStorage.setItem('BSKY_STORAGE',JSON.stringify({colorMode:mode==='light'?'light':'dark',darkTheme:mode==='dark'?'dark':'dim',session:{accounts:[]},reminders:{},languagePrefs:{primaryLanguage:lang,contentLanguages:[lang],postLanguage:lang,postLanguageHistory:[lang],appLanguage:lang},requireAltTextEnabled:false,invites:{copiedInvites:[]},onboarding:{step:'Home'},mutedThreads:[]}));
 },{mode,locale});
}
module.exports={setTheme};
