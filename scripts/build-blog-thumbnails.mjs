// Optional offline asset build. Run with sharp installed locally, never at request time.
import {createRequire} from 'node:module';
import {readFile, writeFile} from 'node:fs/promises';
import {blogImageFiles} from '../versions/v1/blog-images.mjs';
import {blogSourceImages} from '../versions/v1/blog.mjs';
const sharp=createRequire(import.meta.url)('sharp');
const dir=new URL('../versions/v1/public/assets/',import.meta.url);
let original=0, reduced=0;
for(const source of blogSourceImages){
 const {file,variants}=blogImageFiles(source);
 const bytes=await readFile(new URL(file,dir));
 original+=bytes.length;
 for(const {width,name} of variants){
  const buffer=await sharp(bytes).resize({width}).webp({quality:79,effort:5}).toBuffer();
  if(width===480)reduced+=buffer.length;
  await writeFile(new URL(name,dir),buffer);
 }
}
console.log({original,reduced,files:blogSourceImages.length});
