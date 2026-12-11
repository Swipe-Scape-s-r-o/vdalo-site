import {readFileSync} from 'node:fs';

const guides=[
 {
  slug:'oboviazky-administratora-hoteliu',
  headline:'Обов’язки адміністратора готелю. Чекліст зміни й план навчання на 30 днів',
  title:'Обов’язки адміністратора готелю і навчання | VDALO',
  description:'Що робить адміністратор готелю на початку, протягом і наприкінці зміни. Чекліст рецепції, план навчання на 30 днів і критерії самостійної роботи.',
  image:'/assets/blog-hotel-receptionist-duties-vdalo.webp',
  imageAlt:'Орися позначає готовність номера 204 у чеклісті заїздів на рецепції.',
  figures:{
   '/assets/wef-2027-tourism-training-vdalo.webp':{
    width:1000, height:760,
    caption:'Прогноз навчання працівників туризму до 2032 року. Графіка VDALO за [галузевим профілем WEF, с. 302](https://www3.weforum.org/docs/WEF_Future_of_Jobs_Report_2027.pdf#page=302).',
   },
  },
  minutes:8,
  topic:'Рецепція та операції готелю',
  category:'hotel-operations',
  nextAction:{
   heading:'Підготуйте контрольну зміну',
   copy:'Призначте наставника, підготуйте навчальне бронювання й оберіть один виняток. У журналі зафіксуйте останню домовленість із гостем, наступну дію, відповідального та строк.',
   href:'/tools/front-desk-shift-handover/',
   label:'Відкрити журнал передачі зміни',
  },
 },
 {
  slug:'trendy-gotelnoho-biznesu',
  headline:'Тренди готельного бізнесу 2027. Як зміниться робота готелів до 2032 року',
  title:'Тренди готельного бізнесу 2027 і зміни до 2032 | VDALO',
  description:'Які тренди змінюють роботу готелів у 2027 році. Що показує WEF, як готувати рецепцію до змін і з чого почати автоматизацію. План на 90 днів.',
  image:'/assets/blog-hotel-trends-2027-vdalo.webp',
  imageAlt:'Орися та керуюча Соломія звіряють часи заїздів у друкованому плані зміни.',
  figures:{
   '/assets/wef-2027-tourism-workforce-vdalo.webp':{
    width:1000, height:706,
    caption:'Очікування роботодавців у галузі подорожей і туризму. Графіка VDALO за [галузевим профілем WEF, с. 301–302](https://www3.weforum.org/docs/WEF_Future_of_Jobs_Report_2027.pdf#page=301).',
   },
   '/assets/wef-2027-ukraine-workforce-vdalo.webp':{
    width:1000, height:650,
    caption:'Частка опитаних роботодавців, які вважають кадрові обмеження важливими або дуже важливими для адаптації. Графіка VDALO за [профілем України WEF, с. 220](https://www3.weforum.org/docs/WEF_Future_of_Jobs_Report_2027.pdf#page=220).',
   },
  },
  minutes:14,
  topic:'Автоматизація роботи готелю',
  category:'automation',
  nextAction:{
   heading:'Оберіть процес для 90-денного плану',
   copy:'Візьміть повторювану задачу, визначте джерело даних, відповідального і критерій виконання. На аудиті розберемо, що варто перевірити першим.',
   href:'/hotel-automation',
   label:'Перейти до аудиту автоматизації',
  },
 },
];

export const wefGuides=guides.map(({slug,...guide})=>Object.freeze({
 ...guide,
 slug:'/blog/'+slug,
 lead:guide.description,
 imageWidth:1672,
 imageHeight:941,
 authorSlug:'redaktsiia-vdalo',
 pendingPublicationDate:true,
 body:readFileSync(new URL('./content/wef-2027/'+slug+'.md',import.meta.url),'utf8').trim(),
}));
