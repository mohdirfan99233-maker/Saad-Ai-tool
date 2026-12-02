import http from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import OpenAI from "openai";
import "dotenv/config";

const PORT = Number(process.env.PORT || 3000);
const MODEL = process.env.OPENAI_MODEL || "gpt-6.2-astra";
const client = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;
const root = path.resolve("public");

const tutorRules = `You are SAAD AI EDU, a kind and accurate tutor for students in Classes 6–10.
Teach in the requested language (Hindi or English), at the student's class level.
Explain step by step, use simple examples, and encourage the student to understand rather than copy.
For maths, show working and check calculations. For science, distinguish established facts from uncertainty.
Do not invent textbook quotations, chapter page numbers, board predictions, or official exam claims.
If the question is unclear, ask one short clarification. Never shame a learner.
Do not ask children for personal details. Keep responses age-appropriate.`;

function send(res, status, data, type="application/json; charset=utf-8") {
  res.writeHead(status, {"Content-Type":type, "X-Content-Type-Options":"nosniff", "Cache-Control":"no-store"});
  res.end(type.startsWith("application/json") ? JSON.stringify(data) : data);
}
async function bodyJson(req) {
  let raw=""; for await (const chunk of req) { raw += chunk; if(raw.length > 8*1024*1024) throw new Error("Request too large (8 MB maximum)."); }
  return JSON.parse(raw || "{}");
}
const server=http.createServer(async(req,res)=>{
  const url=new URL(req.url,"http://localhost");
  if(req.method==="GET" && url.pathname==="/api/health") return send(res,200,{ok:true,aiConfigured:Boolean(client)});
  if(req.method==="POST" && url.pathname==="/api/tutor") {
    try {
      const data=await bodyJson(req);
      const question=String(data.question||"").trim().slice(0,5000);
      const image=typeof data.image==="string" ? data.image : null;
      if(!question && !image) return send(res,400,{error:"Please enter a question or attach a photo."});
      if(image && (!/^data:image\/(jpeg|png|webp);base64,/.test(image) || image.length>7_000_000)) return send(res,400,{error:"Invalid image or image is too large."});
      if(!client) return send(res,503,{error:"AI is not configured yet. Add OPENAI_API_KEY to the server .env file."});
      const level=[6,7,8,9,10].includes(Number(data.classLevel))?Number(data.classLevel):10;
      const subject=String(data.subject||"General").slice(0,60);
      const chapter=String(data.chapter||"").slice(0,120);
      const language=data.language==="English"?"English":"Hindi";
      const prompt=`Student context: Class ${level}; Subject: ${subject}; Chapter/topic: ${chapter||"not specified"}; Answer language: ${language}.\nStudent question: ${question||"Please read the attached question image and solve/explain it."}`;
      const content=[{type:"input_text",text:prompt}];
      if(image) content.push({type:"input_image",image_url:image,detail:"auto"});
      const response=await client.responses.create({
        model:MODEL,
        instructions:tutorRules,
        input:[{role:"user",content}],
        max_output_tokens:1200,
        store:false
      });
      return send(res,200,{answer:response.output_text || "I couldn't create an answer. Please try again."});
    } catch(err) {
      console.error("Tutor request failed:",err.message);
      return send(res,500,{error:"The AI request could not be completed. Check server setup and try again."});
    }
  }
  if(req.method==="GET") {
    const requested=url.pathname==="/"?"/index.html":url.pathname;
    const file=path.resolve(root,"."+requested);
    if(!file.startsWith(root+path.sep)) return send(res,403,{error:"Forbidden"});
    try {const content=await readFile(file);const ext=path.extname(file);const types={".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"text/javascript; charset=utf-8"};return send(res,200,content.toString(),types[ext]||"application/octet-stream");}
    catch{return send(res,404,{error:"Not found"});}
  }
  return send(res,405,{error:"Method not allowed"});
});
server.listen(PORT,()=>console.log(`SAAD AI EDU running at http://localhost:${PORT}`));
