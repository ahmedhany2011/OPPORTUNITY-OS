import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const isSupabaseConfigured = Boolean(url && anonKey)
export const supabase = isSupabaseConfigured ? createClient(url, anonKey) : null

export const INTERESTS = [
  'Artificial Intelligence', 'Programming', 'Robotics', 'Engineering',
  'Science & Research', 'Mathematics', 'Space & Astronomy',
  'Business & Entrepreneurship', 'Leadership', 'Volunteering',
  'Design & Creativity', 'Environment & Sustainability'
]

export const SKILLS = [
  'Python', 'JavaScript', 'Web Development', 'MicroPython', 'Electronics',
  'Robotics', 'Research', 'Problem Solving', 'Mathematics',
  'Graphic Design', 'Communication', 'Leadership', 'Writing', ' teamwork'
]

export function calculateMatch(profile, opportunity) {
  const interests = profile?.interests || []
  const skills = profile?.skills || []
  const interestTags = opportunity?.interest_tags || []
  const skillTags = opportunity?.skill_tags || []
  const interestHits = interestTags.filter(x => interests.includes(x)).length
  const skillHits = skillTags.filter(x => skills.includes(x)).length
  const interestScore = interestTags.length ? interestHits / interestTags.length : 0
  const skillScore = skillTags.length ? skillHits / skillTags.length : 0
  const score = Math.round((interestScore * 65) + (skillScore * 35))
  const reasons = []
  if (interestHits) reasons.push(`Matches ${interestHits} of your selected interest areas`)
  if (skillHits) reasons.push(`Uses ${skillHits} skill(s) from your profile`)
  if (!reasons.length) reasons.push('Explore this opportunity and compare its requirements with your profile')
  return { score, reasons }
}

export function checkEligibility(profile, opportunity) {
  const checks = []
  const minAge = opportunity.min_age
  const maxAge = opportunity.max_age
  if (minAge || maxAge) {
    if (!profile?.age) checks.push({ label: 'Age requirement', status: 'unknown', detail: 'Add your age to check this requirement.' })
    else if ((minAge && profile.age < minAge) || (maxAge && profile.age > maxAge)) checks.push({ label: 'Age requirement', status: 'not_met', detail: `Required age: ${minAge || '—'} to ${maxAge || '—'}.` })
    else checks.push({ label: 'Age requirement', status: 'met', detail: 'Your age appears to fit the stated range.' })
  }
  if (opportunity.education_level) {
    if (!profile?.education_level) checks.push({ label: 'Education level', status: 'unknown', detail: 'Add your education level to check this requirement.' })
    else if (profile.education_level !== opportunity.education_level && opportunity.education_level !== 'Any') checks.push({ label: 'Education level', status: 'unknown', detail: `The opportunity lists "${opportunity.education_level}". Confirm equivalency with the organizer.` })
    else checks.push({ label: 'Education level', status: 'met', detail: 'Your education level appears to fit.' })
  }
  if (opportunity.country_restrictions?.length) {
    if (!profile?.country) checks.push({ label: 'Country', status: 'unknown', detail: 'Add your country to check location restrictions.' })
    else if (opportunity.country_restrictions.includes(profile.country)) checks.push({ label: 'Country', status: 'met', detail: 'Your country is included in the listed eligible countries.' })
    else checks.push({ label: 'Country', status: 'not_met', detail: 'Your country is not listed among eligible countries.' })
  }
  return checks.length ? checks : [{ label: 'Requirements', status: 'unknown', detail: 'No structured eligibility rules have been entered yet. Check the official source.' }]
}
