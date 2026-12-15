// Executed inside the real renderer by the existing CDP harness.
export const geometryExpression = `(() => {
  const box = el => { const r=el.getBoundingClientRect(); return {x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom}; };
  const visible = el => {const r=box(el);return r.width>0&&r.height>0;};
  const issues=[];
  for(const sku of document.querySelectorAll('.historical-sku')){
    const name=[...sku.parentElement.childNodes].find(n=>n.nodeType===Node.TEXT_NODE&&n.textContent.trim());
    if(name){const range=document.createRange();range.selectNodeContents(name);if(box(sku).y<range.getBoundingClientRect().bottom-1)issues.push('historical-sku-overlap');}
    if(getComputedStyle(sku).display!=='block')issues.push('historical-sku-separation');
  }
  const panels=[...document.querySelectorAll('main mnr-panel')].filter(visible).map(host=>{
    const panel=host.querySelector('.panel'), heading=host.querySelector('[data-panel-heading]'), body=host.querySelector('[data-panel-body]');
    const p=box(panel),h=box(heading),b=box(body);
    if(Math.abs(p.x-h.x)>2||Math.abs(p.right-h.right)>2)issues.push('panel-header-alignment:'+heading.innerText.slice(0,50));
    if(Math.abs(p.x-b.x)>2||Math.abs(p.right-b.right)>2)issues.push('panel-body-alignment:'+heading.innerText.slice(0,50));
    return {title:heading.innerText,panel:p,heading:h,body:b,nested:!!host.parentElement.closest('mnr-panel,mnr-card,fieldset')};
  });
  const grids=[...document.querySelectorAll('.filter-grid,.dashboard-filter-grid')].filter(visible).map(grid=>{
    const children=[...grid.children].filter(visible).map(el=>{
      const control=el.matches('input,select,button')?el:el.querySelector('input:not([type=checkbox]):not([type=radio]),select,button');
      if(!control||!visible(control))return null;
      const c=box(control), parent=box(el);
      if(c.height<42)issues.push('control-height:'+(control.id||control.innerText));
      if(c.x<parent.x-2||c.right>parent.right+2)issues.push('control-outside-column:'+(control.id||control.innerText));
      return {id:control.id||control.innerText,field:parent,control:c,font:getComputedStyle(control).fontSize};
    }).filter(Boolean);
    const rows=[];for(const c of children){let row=rows.find(r=>Math.abs(r[0].field.y-c.field.y)<2);if(!row)rows.push(row=[]);row.push(c);}
    for(const row of rows){if(row.length>1&&Math.max(...row.map(c=>c.control.y))-Math.min(...row.map(c=>c.control.y))>3)issues.push('input-row-alignment:'+row.map(c=>c.id).join(','));}
    return {rect:box(grid),children};
  });
  const rootPanels=panels.filter(p=>!p.nested&&p.panel.width>document.querySelector('main').clientWidth*.85);
  if(rootPanels.length>1&&Math.max(...rootPanels.map(p=>p.panel.x))-Math.min(...rootPanels.map(p=>p.panel.x))>2)issues.push('full-width-panels-left-edge');
  const metrics=[...document.querySelectorAll('mnr-metric-card')].filter(visible).map(el=>({label:el.querySelector('h3')?.innerText,rect:box(el),value:box(el.querySelector('strong')),font:getComputedStyle(el.querySelector('strong')).fontSize}));
  const title=document.querySelector('.page-heading'), actions=document.querySelector('.page-actions');
  if(title&&actions){const a=box(title),b=box(actions);if(Math.min(a.right,b.right)-Math.max(a.x,b.x)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.y,b.y)>1)issues.push('page-title-actions-overlap');}
  const tables=[...document.querySelectorAll('main table')].filter(visible).map(table=>{
    for(const info of table.querySelectorAll('.product-info > div'))if(box(info).width<180)issues.push('product-identification-too-narrow');
    const headers=[...(table.tHead?.rows[0]?.cells||[])];
    if(table.matches('.product-list-table'))for(const header of headers.slice(1)){const range=document.createRange();range.selectNodeContents(header);const b=range.getBoundingClientRect(),c=header.getBoundingClientRect();if(Math.abs((b.left+b.right-c.left-c.right)/2)>2)issues.push('product-header-center:'+header.innerText);const sort=header.querySelector('.column-sort'),filter=header.querySelector('.column-filter');if(sort&&filter){range.selectNodeContents(sort);const text=range.getBoundingClientRect(),control=sort.getBoundingClientRect(),next=filter.getBoundingClientRect();if(text.right>control.right+1||text.right>next.left+1)issues.push('product-header-control-overlap:'+header.innerText);}}
    if(table.matches('.stock-balances'))for(const header of headers.slice(1)){const range=document.createRange();range.selectNodeContents(header);const text=range.getBoundingClientRect(),cell=header.getBoundingClientRect();if(Math.abs((text.left+text.right-cell.left-cell.right)/2)>2)issues.push('stock-header-center:'+header.innerText);}
    if(table.matches('.defined-columns')){
      if(table.querySelectorAll('colgroup col').length!==headers.length)issues.push('defined-column-count');
      if(table.matches('.document-list-table')&&headers[1]&&(box(headers[1]).x-box(table).x)/box(table).width<0.24)issues.push('document-date-position');
    }
    const columns=headers.map(h=>({label:h.innerText,kind:[...h.classList].find(c=>c.startsWith('col-')),rect:box(h),align:getComputedStyle(h).textAlign}));
    const rows=[...table.tBodies].flatMap(b=>[...b.rows]).map(row=>{
      const cells=[...row.cells];
      if(cells.length!==headers.length)issues.push('table-column-count:'+table.innerText.slice(0,40));
      return cells.map((cell,i)=>{
        const r=box(cell),h=columns[i],style=getComputedStyle(cell);
        if(!h)return {rect:r};
        if(Math.abs(r.x-h.rect.x)>1||Math.abs(r.width-h.rect.width)>1)issues.push('table-column-geometry:'+h.label);
        if(h.kind&&!cell.classList.contains(h.kind))issues.push('table-column-role:'+h.label);
        if(style.textAlign!==h.align)issues.push('table-column-alignment:'+h.label);
        if(style.verticalAlign!=='middle')issues.push('table-vertical-alignment:'+h.label);
        const left=r.x+parseFloat(style.paddingLeft),right=r.right-parseFloat(style.paddingRight);
        const textRects=[];const walker=document.createTreeWalker(cell,NodeFilter.SHOW_TEXT);let node;
        while((node=walker.nextNode())){if(!node.textContent.trim())continue;const range=document.createRange();range.setStart(node,node.textContent.length-node.textContent.trimStart().length);range.setEnd(node,node.textContent.trimEnd().length);for(const rect of range.getClientRects())if(rect.width&&rect.height)textRects.push({x:rect.x,right:rect.right,y:rect.y,bottom:rect.bottom});}
        if(textRects.some(t=>t.x<r.x-1||t.right>r.right+1))issues.push('table-text-invasion:'+h.label);
        if(table.matches('.product-list-table')&&i>0){let boxes=[];const actions=cell.querySelector('.row'),badge=cell.querySelector('mnr-badge span');if(actions){const a=[...actions.querySelectorAll('a')].map(box);boxes=[{x:Math.min(...a.map(r=>r.x)),right:Math.max(...a.map(r=>r.right))}];}else if(badge)boxes=[box(badge)];else if(textRects.length)boxes=[{x:Math.min(...textRects.map(t=>t.x)),right:Math.max(...textRects.map(t=>t.right))}];for(const b of boxes)if(Math.abs((b.x+b.right-r.x-r.right)/2)>2)issues.push('product-content-center:'+h.label);}
        if(table.matches('.stock-balances')&&i>0){
          const targets=[...cell.querySelectorAll('.stock-quantity,mnr-badge > span,a')];
          const content=targets.map(el=>{if(el.matches('.stock-quantity')){const range=document.createRange();range.selectNodeContents(el);const b=range.getBoundingClientRect();return {x:b.left,right:b.right};}return box(el);});
          if(!targets.length&&textRects.length)content.push({x:Math.min(...textRects.map(t=>t.x)),right:Math.max(...textRects.map(t=>t.right))});
          for(const b of content)if(Math.abs((b.x+b.right-r.x-r.right)/2)>2)issues.push('stock-content-center:'+h.label);
        }
        if(table.matches('.defined-columns')&&h.kind==='col-center'&&!cell.children.length&&textRects.length){const textLeft=Math.min(...textRects.map(t=>t.x)),textRight=Math.max(...textRects.map(t=>t.right));if(Math.abs((textLeft+textRight)/2-(left+right)/2)>2)issues.push('table-text-center:'+h.label);}
        const moneyRight=h.kind==='col-money'&&textRects.length?Math.max(...textRects.map(t=>t.right)):null;
        if(moneyRight!==null&&Math.abs(moneyRight-right)>2)issues.push('table-money-edge:'+h.label);
        const controls=[...cell.querySelectorAll('mnr-badge,mnr-status-badge,input,button,a')].filter(visible).map(c=>{
          const b=box(c);if(b.x<r.x-1||b.right>r.right+1)issues.push('table-control-invasion:'+h.label);
          if((h.kind==='col-center'||h.kind==='col-count')&&Math.abs((b.x+b.right)/2-(left+right)/2)>2)issues.push('table-control-center:'+h.label);
          if((h.kind==='col-center'||(h.kind==='col-count'&&c.matches('input')))&&!cell.querySelector('.field-error')&&Math.abs((b.y+b.bottom)/2-(r.y+r.bottom)/2)>2)issues.push('table-control-vertical-center:'+h.label);
          return {rect:b,label:c.getAttribute('aria-label')||c.innerText};
        });
        if(h.kind==='col-actions'&&controls.length){const top=Math.min(...controls.map(c=>c.rect.y)),bottom=Math.max(...controls.map(c=>c.rect.bottom));if(Math.abs((top+bottom)/2-(r.y+r.bottom)/2)>2)issues.push('table-actions-vertical-center:'+h.label);}
        return {rect:r,align:style.textAlign,moneyRight,expectedRight:right,textRects,controls};
      });
    });
    return {columns,rows};
  });
  const documentToolbars=[...document.querySelectorAll('main .document-toolbar')].filter(visible).map(toolbar=>{
    const heading=toolbar.querySelector('.document-heading'),button=toolbar.querySelector('mnr-button button');
    const h=heading&&box(heading),b=button&&box(button);
    if(h&&b&&Math.min(h.bottom,b.bottom)-Math.max(h.y,b.y)>Math.min(h.height,b.height)/2){
      if(Math.abs(h.height-b.height)>2)issues.push('document-heading-button-height');
      if(Math.abs((h.y+h.bottom)/2-(b.y+b.bottom)/2)>2)issues.push('document-heading-button-center');
    }
    return {heading:h,button:b,rect:box(toolbar)};
  });
  const chips=[...document.querySelectorAll('.document-chips')].filter(visible).map(group=>{
    const links=[...group.querySelectorAll('a')].map(a=>({text:a.innerText,rect:box(a)}));
    if(links.length>1&&Math.max(...links.map(a=>a.rect.width))-Math.min(...links.map(a=>a.rect.width))>1)issues.push('document-chip-width');
    return links;
  });
  return {issues,panels,grids,metrics,tables,documentToolbars,chips};
})()`;
