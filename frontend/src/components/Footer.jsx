import { Link } from 'react-router-dom';
import { SITE_NAME, SITE_TAGLINE, SUPPORT_EMAIL } from '../config/site';

// Plain links to the main sections on every page help search engines pick sitelinks
const FOOTER_LINKS = [
  { name: 'Quizzes', path: '/quizzes' },
  { name: 'JMI PYQ', path: '/jmi-pyq' },
  { name: 'AMU PYQ', path: '/amu-pyq' },
  { name: 'JMI Results', path: '/jmi-result' },
  { name: 'Course papers', path: '/papers' },
  { name: 'Scholarships', path: '/scholarships' },
  { name: 'About', path: '/about' },
  { name: 'Privacy', path: '/privacy' },
  { name: 'Terms', path: '/terms' },
];

const Footer = () => {
  return (
    <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 mt-auto transition-colors duration-200">
      <div className="container mx-auto px-4 py-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Brand and Copyright */}
          <div className="text-center md:text-left">
            <p className="text-sm font-semibold text-gray-800 dark:text-white">
              {SITE_NAME} · {SITE_TAGLINE}
            </p>
            <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
              © {new Date().getFullYear()} {SITE_NAME}. All rights reserved.
            </p>
          </div>

          {/* Quick Links */}
          <nav aria-label="Footer" className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            {FOOTER_LINKS.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className="text-sm text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
              >
                {link.name}
              </Link>
            ))}
          </nav>

          {/* Contact */}
          <div className="text-center md:text-right">
            <a href={`mailto:${SUPPORT_EMAIL}`} className="text-sm text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
              {SUPPORT_EMAIL}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
