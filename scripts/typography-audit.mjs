// Read-only measurements in the real renderer; no application hooks.
export const typographyExpression = `(() => {
 const describe=(selector,limit=8)=>[...document.querySelectorAll(selector)].filter(el=>{const r=el.getBoundingClientRect();return r.width>2&&r.height>2&&!el.closest('.sr-only');}).slice(0,limit).map(el=>{const s=getComputedStyle(el);return {text:el.textContent.trim().slice(0,90),size:parseFloat(s.fontSize),weight:Number(s.fontWeight),family:s.fontFamily,lineHeight:s.lineHeight,color:s.color,numeric:s.fontVariantNumeric,synthesis:s.fontSynthesis};});
 const samples={title:describe('.page-heading h1'),navigation:describe('#main-navigation a[aria-current=page]'),headings:describe('main mnr-panel h2'),labels:describe('main label'),headers:describe('main thead th'),cells:describe('main tbody td'),money:describe('main td.numeric'),metrics:describe('main mnr-metric-card strong'),badges:describe('main mnr-badge span'),buttons:describe('main mnr-button button')};
 const issues=[];
 for(const x of samples.title)if(x.weight!==700)issues.push('page-title-weight');
 for(const x of samples.navigation)if(x.weight!==600||x.size<14)issues.push('navigation-type');
 for(const x of samples.headers)if(x.size<14||x.weight<600)issues.push('table-heading-type');
 for(const x of samples.cells)if(x.size<14||x.size>15||x.weight<400)issues.push('table-data-type');
 for(const x of samples.money)if(x.weight<600||!x.numeric.includes('tabular-nums'))issues.push('monetary-type');
 return {samples,issues};
})()`;
