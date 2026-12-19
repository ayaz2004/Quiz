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
 * Header links for who is signed in. Visitors and users who have not chosen
 * a section yet see everything; aspirants see entrance tools, enrolled
 * students their university tools, students doing both see both.
 */
export const headerLinks = (isAuthenticated, type) => {
  if (!isAuthenticated || !type) {
    return [
      LINKS.home,
      LINKS.quizzes,
      LINKS.papers,
      LINKS.scholarships,
      LINKS.results,
      isAuthenticated && LINKS.alerts,
      LINKS.ask,
      LINKS.about,
    ].filter(Boolean);
  }
  return [
    LINKS.home,
    type.preparing && LINKS.quizzes,
    LINKS.papers,
    LINKS.results,
    LINKS.alerts,
    LINKS.scholarships,
    LINKS.ask,
    LINKS.about,
  ].filter(Boolean);
};

/** The phone tab bar: four tabs that fit the student, then their account. */
export const mobileTabs = (isAuthenticated, type) => {
  const me = { name: isAuthenticated ? 'Me' : 'Sign in', path: isAuthenticated ? '/profile' : '/signin', icon: User };
  let tabs;
  if (!type || (type.preparing && type.enrolled)) {
    tabs = [LINKS.home, LINKS.quizzes, LINKS.papers, LINKS.results];
  } else if (type.preparing) {
    tabs = [LINKS.home, LINKS.quizzes, LINKS.results, LINKS.scholarships];
  } else {
    tabs = [LINKS.home, LINKS.papers, LINKS.results, LINKS.scholarships];
  }
  return [...tabs, me];
};
