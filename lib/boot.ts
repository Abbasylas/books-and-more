// Both run before the first paint, so nothing flashes and then changes.

/** Someone who chose the list gets the list straight away. */
export const viewScript = `try{if(JSON.parse(localStorage.getItem("bam-books"))==="list")document.documentElement.dataset.view="list"}catch(e){}`;

/** The first book turns round once per visit, not on every page. */
export const openingScript = `try{if(!sessionStorage.getItem("bam-open")){sessionStorage.setItem("bam-open","1");document.documentElement.classList.add("first")}}catch(e){}`;
