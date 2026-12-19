import { NAL } from '../assets/nalugala-campus'
import { BUN } from '../assets/bunono'
import { FEES, feeRange } from './fees'
import { articlePage } from './articles'
import seed from '../content/officeSeed.json'

const day = feeRange(FEES.primary.day)
const board = feeRange(FEES.primary.boarding)
const feePdf = '/documents/mosai-fee-structure-2027.pdf'
const requirements = '/documents/mosai-requirements-list-2027.pdf'

// Each guide has a single search intent. Keep fees in sync with Admissions.
export const guides = {
  '/campuses/nalugala': {
    crumb: 'Nalugala Campus', title: 'Nalugala Campus on Garuga Road | MOSAI Schools',
    description: 'Visit MOSAI Schools in Nalugala, Katabi. Find directions from Entebbe Road, explore the garden and pool, and ask about day classes or Primary boarding.',
    photo: NAL.gate, second: NAL.gardenLesson,
    sections: [
      ['Learning beyond the classroom', 'Our flagship campus is on Garuga Road, off the Kampala–Entebbe Road. A good place to start a tour is the demonstration garden. Ask how learners plant and tend vegetables in sacks and how teachers bring those observations back into class.'],
      ['Plan a visit around your child', 'For a toddler, ask to see the play space and hear how meals and rest fit into the day. For a Primary learner, ask about swimming lessons and the difference between the day and boarding routines. Contact the office before travelling to arrange access.'],
    ],
    faq: [['Where should we meet?', 'Ask the office for the school gate on Garuga Road and a meeting time. The map below searches by name and area.'], ['Which classes can apply?', 'Applications cover Toddler Class through Primary Five. Boarding starts in Primary.']],
    links: ['/facilities','/boarding-school','/school-transport','/campuses/bunono'],
  },
  '/campuses/bunono': {
    crumb: 'Bunono Campus', title: 'Bunono Campus in Kabaale Ward, Katabi | MOSAI Schools',
    description: 'Find MOSAI Schools in Bunono Village, Kabaale Ward. See the classrooms and playground, compare programmes and arrange a visit in Katabi Town Council.',
    photo: BUN.front, second: BUN.climbing,
    sections: [
      ['A school in Bunono Village', 'Bunono opened in February 2026 in Kabaale Ward, Katabi Town Council. Families comparing schools near home can visit the classroom verandas and playground to see where children gather, play and move between lessons.'],
      ['From Toddler Class to P.5', 'Younger learners progress through Baby, Middle and Top Class before starting Primary One. When arranging a visit, tell the office which year group you are considering so you can discuss placement and the routines for that class.'],
    ],
    faq: [['How do I find the right entrance?', 'Give the office your nearest landmark and ask for directions to the Bunono Village gate in Kabaale Ward.'], ['Does Bunono have a separate fee sheet?', 'The school publishes one 2027 fee schedule for both campuses. Ask for the exact charge for your class.']],
    links: ['/daycare','/nursery-school','/primary-school','/campuses/nalugala'],
  },
  '/daycare': {
    crumb: 'Daycare', title: 'Toddler Daycare in Katabi near Entebbe | MOSAI Schools',
    description: 'Explore Toddler Class for children aged one to two at MOSAI in Katabi. Ask about meals, naps, settling in and collection at Nalugala or Bunono.',
    photo: BUN.slides, second: NAL.playground,
    sections: [
      ['A familiar daily rhythm', 'Songs, play, meals and naps give our youngest learners a predictable routine. Toddlers practise communicating with carers and playing alongside other children. Toddler Class is a day programme for ages one to two.'],
      ['Before the first morning', 'When comparing daycare centres near Entebbe, try the journey at your usual drop-off time. Ask the campus team what to pack, how to explain your child’s usual sleep routine and who can collect them.'],
    ],
    faq: [['What if my child is turning two?', 'Ask the teacher to compare the routines in Toddler and Baby Class before choosing.'], ['Where can I check collection times?', 'Confirm the hours and collection arrangements directly with your chosen campus before enrolling.']],
    links: ['/nursery-school','/school-fees',requirements],
  },
  '/nursery-school': {
    crumb: 'Nursery School', title: 'Nursery School in Katabi, Entebbe | MOSAI Schools',
    description: 'Compare Baby, Middle and Top Class at our two Katabi campuses. Learn how songs, play, conversation and classroom routines prepare children for Primary One.',
    photo: BUN.verandas, second: BUN.exercise,
    sections: [
      ['Baby, Middle and Top Class', 'Baby Class introduces group play, music and sensory activities. As children move through Middle and Top Class, ask their teacher how they practise taking turns, speaking in a group and following a short sequence of instructions.'],
      ['Getting ready for Primary One', 'At home, read a short story together and let your child retell a favourite part. On your visit, ask to see the kinds of activities a Top Class learner can try independently and how teachers support a child who needs more time.'],
    ],
    faq: [['When can we visit Baby Class?', 'Contact the campus to arrange a time and discuss the usual two-to-three-year age band.'], ['Can nursery learners board?', 'Nursery is a day programme. Boarding is available to Primary learners only.']],
    links: ['/daycare','/primary-school','/school-fees'],
  },
  '/primary-school': {
    crumb: 'Primary School', title: 'Primary School near Entebbe, Wakiso | MOSAI Schools',
    description: 'Explore Primary One to Primary Five at MOSAI Schools in Katabi. Compare day and boarding, classroom learning, languages and practical activities.',
    photo: NAL.classVeranda, second: NAL.gardenWater,
    sections: [
      ['Primary One to Primary Five', 'Families looking for a primary school near Entebbe can choose between Nalugala and Bunono. Both offer P.1 to P.5. Bring a recent school report when discussing a transfer so the office can advise on the appropriate class.'],
      ['What to look for in a lesson', 'The school follows the Ugandan NCDC curriculum. Alongside classroom work, learners have computer lessons, languages, swimming and sport. Ask how teachers connect class topics to practical work, such as the garden activities at Nalugala.'],
    ],
    faq: [['Can we apply for P.6 or P.7?', 'The published 2027 schedule goes up to P.5. Ask the office about future classes before planning a transfer.'], ['How do we compare day and boarding?', 'Compare the journey, the evening routine and the costs covered by each tuition band.']],
    links: ['/programs','/boarding-school','/school-transport','/school-fees'],
  },
  '/boarding-school': {
    crumb: 'Primary Boarding', title: 'Primary Boarding School in Wakiso | MOSAI Schools',
    description: 'Considering boarding in Wakiso? Check Primary eligibility, accommodation, termly costs, medical paperwork and what to ask on a MOSAI campus visit.',
    photo: NAL.dormRoom, second: NAL.dormBunks,
    sections: [
      ['Inside the boarding programme', 'Primary boarding tuition includes accommodation, meals and pastoral supervision. The dormitory photographs here show Nalugala. Visit the campus you are considering and ask about bedtime routines, family contact and support during the first week away.'],
      ['Preparing for the term', 'Ask the office to confirm availability before buying supplies. Use the termly requirements list for packing and labelling, and allow time to complete the learner medical form. Part B needs a clinician’s signature and stamp.'],
    ],
    faq: [['How much is boarding?', 'The 2027 Primary boarding band is UGX ' + board + ' per term. Confirm the class amount before paying.'], ['Can younger siblings board?', 'Toddler and Nursery learners attend during the day only.']],
    links: ['/school-fees','/primary-school',requirements,'/documents/mosai-learner-medical-form.pdf'],
  },
  '/school-fees': {
    crumb: 'School Fees', title: '2027 School Fees in UGX | MOSAI Schools Entebbe',
    description: 'Compare 2027 tuition per term at Nalugala and Bunono. Check day and boarding bands, what tuition covers and download the official MOSAI fee sheet.',
    photo: NAL.office, second: BUN.crest,
    sections: [
      ['Day tuition per term', 'From Term I 2027, the day band is UGX ' + day + ' for Toddler, Nursery and Primary classes at both campuses. The amount depends on the class. Ask the office for your exact figure.'],
      ['Primary boarding per term', 'The boarding band is UGX ' + board + ' for P.1 to P.5. This includes accommodation, meals and supervision. Use the boarding figure when preparing your budget rather than adding the two bands together.'],
      ['Compare the full cost', 'The fee sheet lists teaching, languages, computer lessons, swimming, sports and clubs. Check separate charges, uniforms, termly supplies and any transport cost with the office before deciding what is affordable for your family.'],
    ],
    faq: [['How do I pay?', 'Use the School Pay System following the instructions from the school office. Verify the learner details before confirming.'], ['Which document should I use?', 'Use the current fee sheet for both campuses or contact the office for a copy.']],
    links: [feePdf,requirements,'/boarding-school','/school-transport'],
  },
  '/school-transport': {
    crumb: 'School Transport', title: 'School Transport along Entebbe Road | MOSAI Schools',
    description: 'Ask MOSAI Schools about transport along Kampala–Entebbe Road. Check your nearest landmark, campus, pickup times and fare with the office.',
    photo: NAL.gate, second: BUN.gate,
    sections: [
      ['Check your route before applying', 'School transport covers selected routes along the Kampala–Entebbe Road corridor. Start with the campus name and a public landmark near your usual journey. The office can check whether an available stop suits your family.'],
      ['Plan the return journey', 'Ask for the morning pickup window and the afternoon drop-off time. Confirm who will meet the learner, how to report a change and which number to call if you are delayed. Compare the total journey with travelling to the campus yourself.'],
    ],
    faq: [['Is every stop served?', 'Coverage depends on the route. Confirm your stop for the term before making plans.'], ['What does transport cost?', 'Ask the office for a quote for your route and whether it covers both journeys.']],
    links: ['/campuses/nalugala','/campuses/bunono','/school-fees'],
  },
  '/facilities': {
    crumb: 'Facilities', title: 'School Facilities at Nalugala and Bunono | MOSAI Schools',
    description: 'See the Nalugala garden and Bunono playground. Plan a tour of the learning spaces, swimming pool and boarding facilities that matter to your family.',
    photo: NAL.gardenSacks, second: BUN.slides,
    sections: [
      ['Nalugala outdoor learning', 'The garden uses sacks to grow vegetables in a small space. On a visit, ask how different classes take part in planting and watering. The campus also has a swimming pool and dormitories for Primary boarders.'],
      ['Play and movement at Bunono', 'The Bunono playground has climbing frames and slides. Walk from the covered classroom verandas to the play area to see how learners move between indoor and outdoor activities.'],
    ],
    faq: [['Can we see a dormitory?', 'Arrange a visit with the office so staff can confirm which spaces are available to view.'], ['Where are more photographs?', 'Choose a campus and open the gallery for more pictures of school life there.']],
    links: ['/gallery','/boarding-school','/campuses/nalugala','/campuses/bunono'],
  },
}

export const details = { ...guides }
if (import.meta.env.SSR) {
  for (const { fields } of seed.filter(row => row.kind === 'articles')) {
    details['/news/' + fields.slug] = articlePage(fields)
  }
}