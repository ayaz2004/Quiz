import { Award, BookOpen, FileText, HelpCircle, Home, Trophy, User } from 'lucide-react';

const LINKS = {
  home: { name: 'Home', path: '/', icon: Home },
  quizzes: { name: 'Quizzes', path: '/quizzes', icon: BookOpen },
  papers: { name: 'Papers', path: '/papers', icon: FileText },
  scholarships: { name: 'Scholarships', path: '/scholarships', icon: Award },
  results: { name: 'Results & Syllabus', short: 'Results', path: '/jmi-result', icon: Trophy },
  alerts: { name: 'Tracked Results', path: '/tracked-results', icon: Trophy },
  ask: { name: 'Ask a Question', short: 'Ask', path: '/ask-question', icon: HelpCircle },
  about: { name: 'About', path: '/about', icon: HelpCircle },
};

/**
 * What a student type uses. Visitors and users who have not chosen yet
 * count as both, so they see everything; aspirants get the entrance tools,
 * enrolled students their university tools, students doing both get both.
 */
export const sectionsFor = (type) => ({
  prep: !type || !!type.preparing,
  college: !type || !!type.enrolled,
});

/** Header links, also used by the phone menu. */
export const headerLinks = (isAuthenticated, type) => {
  const { prep, college } = sectionsFor(type);
  return [
    LINKS.home,
    prep && LINKS.quizzes,
    college && LINKS.papers,
    LINKS.scholarships,
    prep && LINKS.results,
    // Alerts need an account.
    prep && isAuthenticated && LINKS.alerts,
    LINKS.ask,
    // Signed-in users have About in the footer; it keeps the header short.
    !isAuthenticated && LINKS.about,
  ].filter(Boolean);
};

/** The phone tab bar: four tabs that fit the student, then their account. */
export const mobileTabs = (isAuthenticated, type) => {
  const { prep, college } = sectionsFor(type);
  const me = { name: isAuthenticated ? 'Me' : 'Sign in', path: isAuthenticated ? '/profile' : '/signin', icon: User };
  let tabs;
  if (prep && college) {
    tabs = [LINKS.home, LINKS.quizzes, LINKS.papers, LINKS.results];
  } else if (prep) {
    tabs = [LINKS.home, LINKS.quizzes, LINKS.results, LINKS.scholarships];
  } else {
    tabs = [LINKS.home, LINKS.papers, LINKS.scholarships, LINKS.ask];
  }
  return [...tabs, me];
};
