export function blogImageFiles(src){
 const file=src.split('/').pop().split('?')[0];
 return {file,variants:[240,480,800].map(width=>({width,name:'thumb-'+file.replace(/\.\w+$/,'')+'-'+width+'.webp'}))};
}
