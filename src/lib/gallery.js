import { NAL_GALLERY } from '../assets/nalugala-campus'
import { BUN, BUN_GALLERY, bunonoPhotos } from '../assets/bunono'
import imgCls1 from '../assets/TON_8855.webp'
import imgCls2 from '../assets/IMG_8791.webp'
import imgCls3 from '../assets/IMG_8754.webp'
import imgCls4 from '../assets/IMG_8818.webp'
import imgSpt1 from '../assets/IMG_8682.webp'
import imgSpt2 from '../assets/TON_8742.webp'
import imgSpt3 from '../assets/IMG_8677.webp'
import imgSpt4 from '../assets/TON_8779.webp'
import imgSpt5 from '../assets/IMG_8738.webp'
import imgEvt1 from '../assets/IMG_8647.webp'
import imgEvt2 from '../assets/TON_8713.webp'
import imgEvt3 from '../assets/IMG_8563.webp'
import imgEvt4 from '../assets/TON_8794.webp'
import imgEvt5 from '../assets/IMG_8829.webp'
import imgCmp1 from '../assets/TON_8735.webp'
import imgCmp2 from '../assets/IMG_8592.webp'
import imgCmp3 from '../assets/TON_8667.webp'
import imgFac1 from '../assets/IMG_8674.webp'
import imgFac2 from '../assets/TON_8786.webp'
import imgFac3 from '../assets/TON_8807.webp'

// â”€â”€ Photo catalogue â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const nalugalaPhotos = [
  { img: imgCls1, cat: 'Graduation',   cap: 'Graduation celebration' },
  { img: imgCls2, cat: 'Special Days', cap: 'Hosting the celebration' },
  { img: imgCls3, cat: 'Performances', cap: 'Traditional dance' },
  { img: imgCls4, cat: 'Performances', cap: 'Talent show' },
  { img: imgSpt1, cat: 'Our Garden',   cap: 'Sharing about our garden' },
  { img: imgSpt2, cat: 'Special Days', cap: 'Dressed for the big day' },
  { img: imgSpt3, cat: 'Our Garden',   cap: 'Watering the plants' },
  { img: imgSpt4, cat: 'Performances', cap: 'Cultural dance' },
  { img: imgSpt5, cat: 'Performances', cap: 'Little ones dancing' },
  { img: imgEvt1, cat: 'Our Garden',   cap: 'Urban farming' },
  { img: imgEvt2, cat: 'Performances', cap: 'Drama on stage' },
  { img: imgEvt3, cat: 'Special Days', cap: 'Our MC for the day' },
  { img: imgEvt4, cat: 'Special Days', cap: 'School leaders address the families' },
  { img: imgEvt5, cat: 'Special Days', cap: 'A confident speech' },
  { img: imgCmp1, cat: 'Special Days', cap: 'On stage' },
  { img: imgCmp2, cat: 'Performances', cap: 'Marching display' },
  { img: imgCmp3, cat: 'Special Days', cap: 'Our guests of honour' },
  { img: imgFac1, cat: 'Our Garden',   cap: 'In the school garden' },
  { img: imgFac2, cat: 'Special Days', cap: 'Parents and guests' },
  { img: imgFac3, cat: 'Graduation',   cap: 'Graduation day' },
  ...NAL_GALLERY,
].map(item => ({ ...item, campus: 'Nalugala Campus' }))

function bunonoPhoto(img, i) {
  const number = i + 1
  if (number <= 7) return { img, cat: 'School Life', cap: 'Morning assembly' }
  if (number <= 38) {
    const cap = number === 30 ? 'One of our learners' : number >= 28 && number <= 29 ? 'By the pool' : 'Swimming lessons'
    return { img, cat: 'Swimming', cap }
  }
  return { img, cat: 'Our Campus', cap: number === 47 ? 'Our playground' : 'Around the classrooms' }
}

const bunonoLearners = [BUN.exercise, BUN.stretching, BUN.houses, BUN.group]
const bunonoGallery = [
  ...BUN_GALLERY.map(item => ({ ...item, cat: bunonoLearners.includes(item) ? 'School Life' : 'Our Campus' })),
  ...bunonoPhotos.map(bunonoPhoto),
].map(item => ({ ...item, campus: 'Bunono Campus' }))

export const galleryPhotos = [...nalugalaPhotos, ...bunonoGallery]
