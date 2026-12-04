(function(){
"use strict";
window.CH2_BUNDLE2_READY=(async function(){
  const encoded=window.CH2_BUNDLE2_B64||"";
  if(!encoded)throw new Error("Không có dữ liệu Bộ đề 2.");
  const binary=atob(encoded);
  const bytes=new Uint8Array(binary.length);
  for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
  const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
  const raw=await new Response(stream).text();
  const compact=JSON.parse(raw);
  if(!Array.isArray(compact)||compact.length!==22)throw new Error("Dữ liệu Bộ đề 2 không đủ 22 đề.");
  window.CH2_BUNDLE2=compact.map(function(entry,ix){
    const sourceTopic=String(entry[0]||"Khí lí tưởng");
    const questions=entry[1].map(function(x,qi){
      const qidPrefix="bundle2-"+(ix+1)+"-"+(qi+1);
      if(x[0]==="m"){
        const options=(x[2]||[]).map(function(o){return String(o||"(Biểu thức hoặc hình minh họa trong tài liệu gốc chưa hiển thị trên web)");});
        while(options.length<4)options.push("(Biểu thức hoặc hình minh họa trong tài liệu gốc chưa hiển thị trên web)");
        return {type:"mc",q:String(x[1]||""),options:options.slice(0,4),correct:Number(x[3]),figureMissing:!!x[4],qid:qidPrefix,why:"Đáp án được lấy từ phần đáp án trong tài liệu nguồn. Lời giải chi tiết chưa được chuyển sang bản web."};
      }
      if(x[0]==="t"){
        return {type:"tf",q:String(x[1]||""),statements:(x[2]||[]).map(function(st){return {text:String(st[0]||""),correct:!!st[1],why:"Đáp án Đúng/Sai được lấy từ tài liệu nguồn. Lời giải chi tiết chưa được chuyển sang bản web."};}),figureMissing:!!x[3],qid:qidPrefix};
      }
      return {type:"short",q:String(x[1]||""),answer:Number(x[2]),tol:Number(x[3])||0.01,unit:String(x[4]||""),figureMissing:!!x[5],qid:qidPrefix,why:"Đáp án được lấy từ phần đáp án trong tài liệu nguồn. Lời giải chi tiết chưa được chuyển sang bản web."};
    });
    return {id:"e"+String(21+ix).padStart(2,"0"),title:"BỘ ĐỀ 2 · Đề "+String(ix+1).padStart(2,"0"),difficulty:"Khó",desc:sourceTopic,subject:"Vật lí",chapterId:"ideal-gas",minutes:50,bundle:2,sourceTopic:sourceTopic,questions:questions};
  });
  const figureManifest=window.CH2_BUNDLE2_FIGURE_MANIFEST;
  if(figureManifest){
    let tileIndex=0;
    window.CH2_BUNDLE2.forEach(function(exam,ordinal){
      (exam.questions||[]).forEach(function(q,qidx){
        if(q.figureMissing){
          if(ordinal+1===14&&qidx===18){q.figureMissing=false;return;}
          if(tileIndex<figureManifest.tileCount){q.figureTile=tileIndex;q.figureMissing=false;tileIndex++;}
        }
      });
    });
  }
  return window.CH2_BUNDLE2;
})();
})();