// Inserted after the library shelves are populated. Keep source types separate.
function mountNiLibrary(shelves) {
 const entry=element('button','倪师','book');
 entry.type='button';
 entry.append(element('small','六十四卦 · 天纪 · 小故事'));
 const landing=element('article');
 landing.append(entry);
 shelves.prepend(landing);
 const page=element('div',undefined,'panel');
 page.hidden=true;
 const categories=Array.from(shelves.children);
 shelves.append(page);
 const back=element('button','← 返回资料分类');
 const filter=element('select');
 const query=element('input');
 query.type='search';
 query.placeholder='输入卦名、分集或故事关键词';
 query.setAttribute('aria-label','搜索倪师资料');
 filter.setAttribute('aria-label','资料类别');
 const output=element('div'), count=element('small');
 count.setAttribute('aria-live','polite');
 for(const label of ['六十四卦','天纪','小故事']) filter.append(element('option',label));
 page.append(back,element('h3','倪师'),filter,query,count,output);
 const notes='二手学习笔记 · 未核对课程原声｜《009倪海厦天纪学习笔记》· Scribd 666897154 · ';
 const stories=[
  ...niStories.map((_,i)=>niStory(i+1)),
  ['孩子长大，为什么要等？','把一家人的成长串成卦序，父母成家对应乾坤，怀胎如屯，婴儿初生如蒙。接下来为什么是需？孩子有了生命，还得有人照料，给他时间长大。',notes+'§4.5 · 屯、蒙、需'],
  ['官司赢了，事情就结束了吗？','一场争执有了裁决。赢家若四处宣扬胜利，对方可能越想越气，拉上更多人对抗。若说清争的是哪件事，再给对方留些体面，就有机会把冲突停在这里。',notes+'§4.7 · 讼、师']
 ];
 const lessons=[
  ...niClips.map(([n,title,body,time])=>[title,body,niSource(n,time)]),
  ['需与讼 · 同样是水和天，次序有何不同？','需卦下乾上坎，自身有力，前方有险，宜待时。讼卦下坎上乾，心里存着侥幸，外在又不肯让步，便容易起争端。',notes+'§4.5–4.6']
 ];
 const courseNames=completeHexNames.map(name=>name[1]==='为'?name[0]:name.slice(2));
 const hexes=completeHexNames.map((name,i)=>[
  '第'+(i+1)+'卦 · '+name,
  i===4?xuCommentary.quote:bookSummaries[i],
  '《人间道》摘句 · PDF 第 '+(i===4?25:data.legends[i].page)+' 页 · 《天纪》分集索引 P'+(i+4), i
 ]);
 function render(){
  const category=filter.selectedIndex;
  const term=query.value.trim().toLowerCase().replace(/遯/g,'遁');
  const rows=[hexes,lessons,stories][category].filter(row=>{
   if(category===0 && /^p\d+$/.test(term))return term==='p'+(row[3]+4);
   const alias=category===0?courseNames[row[3]]+'卦':'';
   const extra=category===0?stories[row[3]].join(' '):'';
   return (row.slice(0,3).join(' ')+' '+alias+' '+extra).toLowerCase().includes(term);
  });
  output.replaceChildren();
  if(category===0)output.append(element('p','《天纪》程心学 1.5 校 · BV1q7BZYcEZP。P 为分集号。书摘与视频要点分开标注。'));
  count.textContent=rows.length?'共 '+rows.length+' 条':'未找到匹配内容，请试试其他关键词。';
  for(const [title,body,source,i] of rows){
   const card=element('details');
   card.style.padding='12px 0';
   card.style.borderBottom='1px solid var(--line)';
   card.open=category===1||rows.length===1;
   card.append(element('summary',title),element(category?'p':'blockquote',body),element('small',source));
   if(category===0){
    for(const [n,label,text,time] of niClips){
     if(n===i+1)card.append(element('p',text),element('small',niSource(n,time)));
    }
    const [storyTitle,storyText,storySource]=stories[i];
    card.append(element('h4',storyTitle),element('p',storyText),element('small',storySource));
    const book=data.books.findIndex(b=>b[3]==='人间道');
    if(book>=0 && window.OfflinePdf)card.append(pdfButton('查看书中原页',book,data.legends[i].page));
    const list=element('ol',undefined,'symbol-list');
    for(const text of data.legends[i].items)list.append(element('li',text));
    card.append(element('h4','图象解 · 项目整理'),list);
   }
   output.append(card);
  }
 }
 query.oninput=render;
 filter.onchange=()=>{query.value='';render()};
 entry.onclick=()=>{
  categories.forEach(node=>node.hidden=true);
  page.hidden=false;
  render();
  window.scrollTo(0,0);
  back.focus();
 };
 back.onclick=()=>{
  page.hidden=true;
  categories.forEach(node=>node.hidden=false);
  entry.focus();
 };
}
mountNiLibrary(shelves);
