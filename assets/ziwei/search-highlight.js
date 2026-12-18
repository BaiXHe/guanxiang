'use strict';
const searchHighlights = (() => {
  function mapped(text) {
    const offsets = [];
    let value = '', index = 0;
    for (const char of text) {
      const token = normalized(char).replace(/\s/g, '');
      for (let i = 0; i < token.length; i++) offsets.push(index);
      value += token;
      index += char.length;
    }
    offsets.push(index);
    return {value, offsets};
  }

  function mark(card, query) {
    for (const node of card.querySelectorAll('h3, small, p')) {
      const text = node.textContent;
      const {value, offsets} = mapped(text);
      let start = 0;
      const fragment = document.createDocumentFragment();
      for (let pos = value.indexOf(query); pos >= 0; pos = value.indexOf(query, pos + query.length)) {
        const left = offsets[pos];
        let end = pos + query.length;
        while (end < value.length && offsets[end] === offsets[end-1]) end++;
        if (left < start) continue;
        fragment.append(text.slice(start, left), element('mark', text.slice(left, offsets[end])));
        start = offsets[end];
      }
      if (start) {
        fragment.append(text.slice(start));
        node.replaceChildren(fragment);
      }
    }
  }

  let timer, script;
  const layer = document.querySelector('#pdf-hits');
  function reset() {
    clearTimeout(timer);
    script?.remove();
    script = null;
    layer.replaceChildren();
    readerImage.onload = null;
  }

  function show(key, query, request) {
    if (!query || request !== renderRequest) return;
    script = document.createElement('script');
    script.src = 'ziwei/pdf-positions/' + key + '.js';
    const active = script;
    function fallback() {
      if (request !== renderRequest) return;
      readerStatus.textContent = '本页匹配「' + query + '」，无法定位字形';
      timer = setTimeout(() => { readerStatus.textContent = ''; }, 3000);
    }
    script.onerror = fallback;
    window.pdfPositions = (id, rows) => {
      if (request !== renderRequest || id !== key || document.currentScript !== active) return;
      let text = '';
      const glyphs = [];
      for (const [line, boxes] of rows) {
        let offset = 0;
        for (const char of line) {
          const token = normalized(char).replace(/\s/g, '');
          text += token;
          for (let i = 0; i < token.length; i++) glyphs.push([boxes, offset]);
          offset += 4;
        }
      }
      for (let pos = text.indexOf(query); pos >= 0; pos = text.indexOf(query, pos + query.length)) {
        let previous, rect;
        for (let i = pos; i < pos + query.length; i++) {
          const [boxes, offset] = glyphs[i];
          const [x,y,right,bottom] = boxes.slice(offset, offset+4);
          if (previous !== boxes) {
            rect = document.createElement('span');
            layer.append(rect);
            previous = boxes;
            rect.bounds = [x,y,right,bottom];
          }
          const b = rect.bounds;
          b[0] = Math.min(b[0],x); b[1] = Math.min(b[1],y);
          b[2] = Math.max(b[2],right); b[3] = Math.max(b[3],bottom);
          rect.style.cssText = 'left:'+b[0]/100+'%;top:'+b[1]/100+'%;width:'+(b[2]-b[0])/100+'%;height:'+(b[3]-b[1])/100+'%';
        }
      }
      if (!layer.firstChild) return;
      const surface = layer.closest('.reader-image');
      surface.scrollTop = layer.firstChild.offsetTop - surface.clientHeight / 3;
      timer = setTimeout(reset, 3200);
    };
    document.head.append(script);
  }
  return {mapped, mark, reset, show};
})();
