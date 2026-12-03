export const authors = [
  {
    slug: 'oleh-stepeniev',
    name: 'Олег Степенєв',
    role: 'Підприємець і автор матеріалів про готельні процеси',
    profilePath: '/authors/oleh-stepeniev',
    image: '/v1/assets/oleg-stepeniev-profile.jpg',
    blogPortrait: {
      file: 'oleg-stepeniev-blog-portrait.webp',
      width: 384,
      height: 480,
      alt: 'Портрет Олега Степенєва біля вікна',
    },
    expertise: ['готельна нерухомість', 'модульні будинки', 'операційні процеси готелю'],
  },
  {
    slug: 'kostiantyn-tripailo',
    name: 'Костянтин Тріпайло',
    role: 'Експерт із продажів та маркетингу VDALO, співзасновник і CMO Міністерства з Продажів',
    profilePath: '/authors/kostiantyn-tripailo',
    image: '/v1/assets/kostiantyn-tripailo-profile.jpg',
    expertise: ['маркетинг', 'SEO та GEO', 'контент', 'AI у продажах'],
  },
];

const editorialAuthor={
  slug:'redaktsiia-vdalo',
  name:'Редакція VDALO',
  profilePath:'/authors',
  image:'/v1/assets/vdalo-mark-v-plum.svg',
  schemaType:'Organization',
};

export function getAuthor(slug = 'oleh-stepeniev') {
  if(slug===editorialAuthor.slug)return editorialAuthor;
  return authors.find(author => author.slug === slug) || authors[0];
}
