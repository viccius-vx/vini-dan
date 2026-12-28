const fs=require("fs"),path=require("path"),pdfjs=require("../vendor/pdfjs/pdf.min.js");
pdfjs.GlobalWorkerOptions.workerSrc=path.resolve(__dirname,"../vendor/pdfjs/pdf.worker.min.js");
const books=[
  {id:1,title:"Alemão fácil para principiantes",file:"../assets/pdfs/alemao-facil-para-iniciantes.pdf"},
  {id:2,title:"Fale alemão no dia a dia",file:"../assets/pdfs/alemao-no-dia-a-dia.pdf"},
  {id:3,title:"Gramática e vocabulário de alemão na prática",file:"../assets/pdfs/gramatica-e-vocabulario.pdf"}
];
function normalize(value){return value.replace(/\s+/g," ").replace(/\s+([,.;:!?])/g,"$1").trim()}
function pageTitle(items,page){
  const candidates=items.filter(item=>normalize(item.str).length>4).map(item=>({text:normalize(item.str),size:Math.abs(item.height||item.transform?.[3]||0),y:item.transform?.[5]||0})).filter(item=>!/^\d+$/.test(item.text)&&!/HANNAH WEISS|LIVRO \d|ALEMÃO FÁCIL PARA|FALE ALEMÃO NO DIA A DIA|GRAMÁTICA E VOCABULÁRIO/i.test(item.text));
  candidates.sort((a,b)=>b.size-a.size||b.y-a.y);
  return candidates[0]?.text.slice(0,100)||`Página ${page}`;
}
(async()=>{
  const index=[];
  for(const book of books){
    const data=new Uint8Array(fs.readFileSync(path.resolve(__dirname,book.file)));
    const document=await pdfjs.getDocument({data}).promise;
    for(let pageNumber=1;pageNumber<=document.numPages;pageNumber++){
      const page=await document.getPage(pageNumber),content=await page.getTextContent(),text=normalize(content.items.map(item=>item.str).join(" "));
      index.push({bookId:book.id,bookTitle:book.title,page:pageNumber,title:pageTitle(content.items,pageNumber),text});
    }
    process.stdout.write(`Livro ${book.id}: ${document.numPages} páginas indexadas\n`);
  }
  fs.writeFileSync(path.resolve(__dirname,"../assets/search-index.json"),JSON.stringify(index));
  process.stdout.write(`Índice final: ${index.length} páginas\n`);
})().catch(error=>{console.error(error);process.exit(1)});
