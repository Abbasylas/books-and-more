// Both run before the first paint, so nothing flashes and then changes.

/** Someone who chose the shelf gets the shelf straight away. */
export const viewScript = `try{var v=JSON.parse(localStorage.getItem("bam-view"));if(v==="shelf"||v==="list")document.documentElement.dataset.view=v}catch(e){}`;

/** The first book turns round once per visit, not on every page. */
export const openingScript = `try{if(!sessionStorage.getItem("bam-open")){sessionStorage.setItem("bam-open","1");document.documentElement.classList.add("first")}}catch(e){}`;
