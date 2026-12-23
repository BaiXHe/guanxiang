// Inserted after the library shelves are populated. Keep source types separate.
function mountNiLibrary(shelves) {
 const entry=element('button','倪师','book');
 entry.type='button';
 entry.append(element('small','原话 · 天纪 · 人纪 · 地纪 · 小故事'));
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
 query.placeholder='输入卦名、卦序、分集或关键词';
 query.setAttribute('aria-label','搜索倪师资料');
 filter.setAttribute('aria-label','资料类别');
 const output=element('div'), count=element('small');
 count.setAttribute('aria-live','polite');
 for(const label of ['六十四卦','天纪','人纪','地纪','小故事']) filter.append(element('option',label));
 page.append(back,element('h3','倪师'),filter,query,element('p','分栏取材于《天纪》，人纪侧重处事，地纪为传统取象。展开可查看原话及出处。'),count,output);
 const notes='二手学习笔记 · 未核对课程原声｜《009倪海厦天纪学习笔记》· Scribd 666897154 · ';
 const stories=[
  ['孩子长大，为什么要等？','把一家人的成长串成卦序，父母成家对应乾坤，怀胎如屯，婴儿初生如蒙。接下来为什么是需？孩子有了生命，还得有人照料，给他时间长大。',notes+'§4.5 · 屯、蒙、需'],
  ['官司赢了，事情就结束了吗？','一场争执有了裁决。赢家若四处宣扬胜利，对方可能越想越气，拉上更多人对抗。若说清争的是哪件事，再给对方留些体面，就有机会把冲突停在这里。',notes+'§4.7 · 讼、师']
 ];
 const lessons=[
  ['需与讼 · 同样是水和天，次序有何不同？','需卦下乾上坎，自身有力，前方有险，宜待时。讼卦下坎上乾，心里存着侥幸，外在又不肯让步，便容易起争端。',notes+'§4.5–4.6']
 ];
 function illustrate(card,i){
  const legend=data.legends[i];
  const pic=element('img');
  pic.alt=completeHexNames[i]+'图象解';
  pic.loading='lazy';
  pic.style.maxWidth='100%';
  pic.src='data:image/jpeg;base64,'+data.images[i];
  const list=element('ol',undefined,'symbol-list');
  for(const item of legend.items)list.append(element('li',item));
  card.append(element('h4','图象解 · 观象整理'),pic,list,
   element('h4','《人间道》原文摘句'),element('blockquote',i===4?xuCommentary.quote:bookSummaries[i]),
   element('small',i===4?xuCommentary.source:'PDF 第 '+legend.page+' 页'));
  const book=data.books.findIndex(b=>b[3]==='人间道');
  if(book>=0 && window.OfflinePdf)card.append(pdfButton('查看书中原页',book,legend.page));
 }
 const normalize=s=>s.toLowerCase().replace(/遯/g,'遁').replace(/\s+/g,'');
 function render(){
  const category=filter.selectedIndex;
  const term=normalize(query.value);
  output.replaceChildren();
  function add(title,fill){
   const card=element('details');
   card.style.padding='12px 0';
   card.style.borderBottom='1px solid var(--line)';
   card.append(element('summary',title));
   card.ontoggle=()=>{
    if(!card.open)return;
    card.ontoggle=null;
    fill(card);
   };
   output.append(card);
  }
  niCourse.forEach((row,i)=>{
   const n=i+1, name=completeHexNames[i], legend=data.legends[i];
   const alias=(name[1]==='为'?name[0]:name.slice(2))+'卦';
   const title='第'+n+'卦 · '+name+' · P'+row.part;
   const story=niStory(n);
   const topic=['',row.sky,row.human,row.earth+' 环境联想　'+row.setting,row.example+' '+story.join(' ')][category];
   const body=topic||[...Object.values(row),...story,...legend.items,i===4?xuCommentary.quote:bookSummaries[i],
    ...niClips.filter(c=>c[0]===n).map(c=>c[2])].join(' ');
   if(/^p\d+$/.test(term)?term!=='p'+row.part:
      /^\d+$/.test(term)?Number(term)!==n:!normalize(title+alias+body).includes(term))return;
   add(title+(category===4?' · '+niStories[i][0]:''),card=>{
    const detail=category?coursePanel(n):card;
    if(category){
     card.append(element('h4','AI 解读 · '+(category===4?'课堂小故事或比喻':filter.options[category].textContent)),
      element('p',category===4?row.example:topic));
     if(category===4)card.append(element('h4',story[0]),element('p',story[1]),element('small',story[2]));
     detail.firstChild.textContent='查看本卦原话、完整解读与图解';
     card.append(detail);
    }else niReading(n,card);
    illustrate(detail,i);
   });
  });
  for(const [title,body,source] of category===1?lessons:category===4?stories:[]){
   if(normalize(title+body+source).includes(term))add('补充笔记 · '+title,card=>card.append(element('p',body),element('small',source)));
  }
  const total=output.childElementCount;
  count.textContent=total?'共 '+total+' 条':'未找到匹配内容，请试试其他关键词。';
  if(total===1)output.firstChild.open=true;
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

