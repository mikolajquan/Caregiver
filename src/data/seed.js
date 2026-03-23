// src/data/seed.js
const { v4: uuidv4 } = require('uuid');

const caregivers = [
  {
    id: uuidv4(),
    role: 'caregiver',
    name: 'Jupiter Alaine',
    initials: 'JA',
    hue: '210',
    specialties: ['Elderly Care', 'Dementia', 'Companionship'],
    availability: ['Monday', 'Tuesday', 'Wednesday', 'Friday'],
    location: 'Seattle, WA',
    rating: 4.9,
    experience: 9,
    languages: ['English', 'French'],
    certifications: ['CNA', 'Alzheimer\'s Care', 'CPR'],
    bio: 'Specializes in memory-care and end-of-life companionship with 9 years of experience.',
    hourlyRate: 30
  },
  {
    id: uuidv4(),
    role: 'caregiver',
    name: 'Fleurimon Désir',
    initials: 'FD',
    hue: '340',
    specialties: ['Pediatric Care', 'Special Needs', 'Developmental Support'],
    availability: ['Tuesday', 'Wednesday', 'Thursday', 'Saturday'],
    location: 'Bellevue, WA',
    rating: 5.0,
    experience: 7,
    languages: ['English', 'Haitian Creole', 'French'],
    certifications: ['Pediatric First Aid', 'ABA Therapy', 'CPR'],
    bio: 'Brings culturally rich, evidence-based care to children with developmental and special needs.',
    hourlyRate: 32
  },
  {
    id: uuidv4(),
    role: 'caregiver',
    name: 'Quan Minh Lê',
    initials: 'QL',
    hue: '175',
    specialties: ['Post-Surgery Recovery', 'Mobility Assistance', 'Medication Management'],
    availability: ['Monday', 'Wednesday', 'Thursday', 'Friday', 'Sunday'],
    location: 'Redmond, WA',
    rating: 4.8,
    experience: 6,
    languages: ['English', 'Vietnamese', 'Mandarin'],
    certifications: ['Home Health Aide', 'Wound Care', 'CPR'],
    bio: 'Clinical background in post-operative recovery with deep attentiveness to patient comfort.',
    hourlyRate: 27
  },
  {
    id: uuidv4(),
    role: 'caregiver',
    name: 'Mikolai Voss',
    initials: 'MV',
    hue: '250',
    specialties: ['Mental Health Support', 'Autism Spectrum', 'Behavioral Support'],
    availability: ['Monday', 'Tuesday', 'Friday', 'Saturday', 'Sunday'],
    location: 'Kirkland, WA',
    rating: 4.9,
    experience: 8,
    languages: ['English', 'German', 'Polish'],
    certifications: ['Mental Health First Aid', 'Crisis Intervention', 'CPR'],
    bio: 'Trauma-informed approach creates stability for clients navigating behavioral and mental health challenges.',
    hourlyRate: 34
  },
  {
    id: uuidv4(),
    role: 'caregiver',
    name: 'Jupilai Tangaroa',
    initials: 'JT',
    hue: '145',
    specialties: ['Elderly Care', 'Physical Therapy Support', 'Nutrition & Meal Prep'],
    availability: ['Tuesday', 'Thursday', 'Friday', 'Saturday'],
    location: 'Seattle, WA',
    rating: 4.7,
    experience: 5,
    languages: ['English', 'Samoan', 'Tongan'],
    certifications: ['CNA', 'Nutrition Care', 'CPR'],
    bio: 'Holistic approach through movement, nourishment, and genuine human connection.',
    hourlyRate: 25
  },
  {
    id: uuidv4(),
    role: 'caregiver',
    name: 'Mikmon Osei',
    initials: 'MO',
    hue: '30',
    specialties: ['Elderly Care', 'Dementia', 'Mobility Assistance', 'Companionship'],
    availability: ['Monday', 'Wednesday', 'Thursday', 'Saturday', 'Sunday'],
    location: 'Bellevue, WA',
    rating: 4.8,
    experience: 10,
    languages: ['English', 'Twi', 'French'],
    certifications: ['CNA', 'Dementia Care Specialist', 'CPR'],
    bio: 'A decade of experience delivering consistent, dignified, and affirming care to older adults.',
    hourlyRate: 29
  }
];

const clients = [
  {
    id: uuidv4(),
    role: 'client',
    name: 'Robert Harrison',
    initials: 'RH',
    needs: ['Elderly Care', 'Dementia', 'Medication Management'],
    preferredDays: ['Monday', 'Wednesday', 'Friday'],
    location: 'Seattle, WA',
    age: 78,
    languages: ['English'],
    notes: 'Early-stage dementia. Needs daily routine reinforcement and medication reminders.'
  },
  {
    id: uuidv4(),
    role: 'client',
    name: 'Linda Park',
    initials: 'LP',
    needs: ['Post-Surgery Recovery', 'Mobility Assistance', 'Physical Therapy Support'],
    preferredDays: ['Tuesday', 'Thursday', 'Saturday'],
    location: 'Bellevue, WA',
    age: 65,
    languages: ['English'],
    notes: 'Recovering from hip replacement. Requires mobility support and guided PT exercises.'
  },
  {
    id: uuidv4(),
    role: 'client',
    name: 'Tommy Nguyen',
    initials: 'TN',
    needs: ['Pediatric Care', 'Special Needs', 'Developmental Support'],
    preferredDays: ['Monday', 'Wednesday', 'Friday', 'Saturday'],
    location: 'Redmond, WA',
    age: 9,
    languages: ['English', 'Vietnamese'],
    notes: 'Autistic child who thrives with structured play and sensory-aware environments.'
  },
  {
    id: uuidv4(),
    role: 'client',
    name: 'James Okafor',
    initials: 'JO',
    needs: ['Elderly Care', 'Companionship', 'Nutrition & Meal Prep'],
    preferredDays: ['Tuesday', 'Thursday', 'Sunday'],
    location: 'Seattle, WA',
    age: 82,
    languages: ['English', 'Yoruba'],
    notes: 'Widower who values cultural connection and lively conversation alongside meal support.'
  },
  {
    id: uuidv4(),
    role: 'client',
    name: 'Sofia Reyes',
    initials: 'SR',
    needs: ['Mental Health Support', 'Autism Spectrum', 'Behavioral Support'],
    preferredDays: ['Monday', 'Wednesday', 'Friday', 'Sunday'],
    location: 'Kirkland, WA',
    age: 17,
    languages: ['English', 'Spanish'],
    notes: 'Teenager navigating autism and anxiety transitions. Needs calm, structured support.'
  }
];

module.exports = { caregivers, clients };
