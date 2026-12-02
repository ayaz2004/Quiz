import { DEFAULT_TITLE, DEFAULT_DESCRIPTION } from './site.js';

// Title, description and crawler text of every public page, in one place.
// Used by the pages at runtime (usePageSeo) and by scripts/prerender-seo.js,
// which writes one HTML file per page and the sitemap at build time.
// Short, distinct titles help Google pick them as sitelinks under the main result.
export const SEO_PAGES = {
  '/': {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    heading: 'Unistia: JMI & AMU entrance preparation',
    summary:
      'Practise Jamia Millia Islamia (JMI) and Aligarh Muslim University (AMU) entrance exam previous year questions, take timed mock tests, track JMI results and find scholarships.',
    changefreq: 'weekly',
    priority: '1.0',
  },
  '/quizzes': {
    title: 'JMI & AMU PYQ Quizzes and Mock Tests',
    description:
      'Browse subject-wise JMI PYQ and AMU PYQ quizzes, timed mock tests and previous year questions for school, undergraduate and masters entrance exams.',
    heading: 'JMI & AMU PYQ quizzes and mock tests',
    summary:
      'Subject-wise quizzes built from previous year questions of the JMI and AMU entrance exams, with timed mock tests for every level.',
    changefreq: 'daily',
    priority: '0.9',
  },
  '/jmi-pyq': {
    title: 'JMI PYQ: Jamia Millia Islamia Previous Year Questions',
    description:
      'Practise JMI PYQ: Jamia Millia Islamia entrance exam previous year questions as subject-wise quizzes and timed mock tests.',
    heading: 'JMI PYQ: Jamia Millia Islamia previous year questions',
    summary:
      'Practise previous year questions from the Jamia Millia Islamia entrance exams as subject-wise quizzes and timed mock tests.',
    changefreq: 'weekly',
    priority: '0.9',
  },
  '/amu-pyq': {
    title: 'AMU PYQ: Aligarh Muslim University Previous Year Questions',
    description:
      'Practise AMU PYQ: Aligarh Muslim University entrance exam previous year questions as subject-wise quizzes and timed mock tests.',
    heading: 'AMU PYQ: Aligarh Muslim University previous year questions',
    summary:
      'Practise previous year questions from the Aligarh Muslim University entrance exams as subject-wise quizzes and timed mock tests.',
    changefreq: 'weekly',
    priority: '0.9',
  },
  '/jmi-result': {
    title: 'JMI Results & Syllabus',
    description:
      'Find Jamia Millia Islamia (JMI) entrance results and course syllabi, and get notified as soon as a result you track is updated.',
    heading: 'JMI results and syllabus',
    summary:
      'Look up Jamia Millia Islamia entrance results and course syllabi, and track a course to be notified when its result changes.',
    changefreq: 'daily',
    priority: '0.8',
  },
  '/papers': {
    title: 'JMI Course Question Papers',
    description:
      'Previous question papers of Jamia Millia Islamia (JMI) courses by programme, semester and subject: sessionals and end-semester exams, checked before publishing.',
    heading: 'JMI course question papers',
    summary:
      'Jamia Millia Islamia course question papers by programme, semester, subject, session and exam, checked by the Unistia team.',
    changefreq: 'weekly',
    priority: '0.8',
  },
  '/scholarships': {
    title: 'Scholarships for Students',
    description:
      'Find open scholarships for school and college students, with eligibility, deadlines, required documents and how to apply.',
    heading: 'Scholarships for students',
    summary: 'Open scholarships for school and college students, with eligibility, deadlines and application steps.',
    changefreq: 'daily',
    priority: '0.8',
  },
  '/campus-map': {
    title: 'JMI Campus Map & Building Directions',
    description: 'Search for buildings and places on the Jamia Millia Islamia campus map and get walking directions from your location.',
    heading: 'JMI campus map and building directions',
    summary: 'Search campus places by name or nickname, find their direction from your current location and open a walking route.',
    changefreq: 'monthly',
    priority: '0.5',
  },
  '/ask-question': {
    title: 'Ask a Question about JMI & AMU Admissions',
    description:
      'Ask the Unistia team about JMI and AMU admissions, application forms, eligibility and entrance exams, and read the answers.',
    heading: 'Ask about JMI and AMU admissions',
    summary: 'Send the Unistia team a question about admissions, forms, eligibility or the entrance exams.',
    changefreq: 'monthly',
    priority: '0.5',
  },
  '/about': {
    title: 'About Unistia',
    description:
      'Unistia is a free platform for JMI and AMU entrance exam preparation with previous year questions, mock tests, results and scholarships.',
    heading: 'About Unistia',
    summary:
      'Unistia was built to help students prepare for the JMI and AMU entrance exams with authentic previous year questions and mock tests.',
    changefreq: 'monthly',
    priority: '0.6',
  },
  '/privacy': {
    title: 'Privacy Policy',
    description: 'How Unistia collects, uses and protects your personal data.',
    heading: 'Privacy policy',
    summary: 'How Unistia collects, uses and protects your personal data.',
    changefreq: 'yearly',
    priority: '0.3',
  },
  '/terms': {
    title: 'Terms of Service',
    description: 'The terms that apply when you use Unistia for JMI and AMU entrance exam preparation.',
    heading: 'Terms of service',
    summary: 'The terms that apply when you use Unistia.',
    changefreq: 'yearly',
    priority: '0.3',
  },
};

/** SEO props for usePageSeo from the table above. */
export const seoFor = (path) => ({ ...SEO_PAGES[path], path });
