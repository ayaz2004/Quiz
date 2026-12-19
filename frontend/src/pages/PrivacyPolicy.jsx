import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { motion } from 'framer-motion';
import usePageSeo from '../hooks/usePageSeo';
import { seoFor } from '../config/seoPages';
import { PRIVACY_EMAIL, SITE_NAME } from '../config/site';

const LAST_UPDATED = 'December 20, 2026';

// Each section: a heading, then paragraphs (strings) and lists (arrays).
// Keep this in step with the Data safety form on Google Play.
const SECTIONS = [
  {
    title: 'Who we are',
    body: [
      `${SITE_NAME} helps students prepare for the JMI and AMU entrance exams and supports students already enrolled there. This policy covers the ${SITE_NAME} website (unistia.com) and the ${SITE_NAME} Android app.`,
    ],
  },
  {
    title: '1. Information we collect',
    body: [
      'Information you give us:',
      [
        'Account: email address, name (optional) and password. Passwords are stored only as a secure hash.',
        'Profile photo, if you choose to upload one.',
        'Study profile: whether you are preparing for an entrance exam, enrolled at a university, or both; your target course and exam date; and, for enrolled students, your university, department or programme and year of study.',
        'Your activity: quiz and mock test attempts, answers, scores, time taken, bookmarks, results you track and questions you send us.',
        'Attendance and timetable you enter in the app. They are kept on your phone, with a backup copy on your account so you can restore them on a new phone.',
        'Payment details for paid content are handled by our payment provider; we do not see or store your card or bank details.',
      ],
      'Information collected automatically:',
      [
        'Device and app information: device model, operating system and app version, and IP address.',
        'A notification token, so we can send you push notifications.',
        'Crash reports and diagnostics when the app has a problem.',
        'Crash reports and analytics carry your internal account number so we can fix problems you report, but never your name, email or answers.',
        'Usage analytics such as which screens are opened and which features are used.',
      ],
    ],
  },
  {
    title: '2. Location',
    body: [
      'The app asks for your location only when you tap the button to show where you are on the campus map. Your location is used on your phone to place you on the map. It is not sent to our servers, not stored and not shared. The app never uses your location in the background. You can refuse or withdraw the permission at any time in your phone settings; everything else keeps working.',
    ],
  },
  {
    title: '3. Notifications',
    body: [
      'With your permission, the app shows study reminders and class reminders, and we may send push notifications about results, new content and replies to your questions. You can turn notifications off at any time in the app or in your phone settings.',
    ],
  },
  {
    title: '4. How we use your information',
    body: [
      [
        'To run your account and sync your progress between the website and the app',
        'To show the right sections for you (entrance preparation, university, or both)',
        'To give you results, performance analytics and study reminders',
        'To answer your questions and provide support',
        'To fix crashes and improve the website and app',
        'To process payments for paid content',
        'To keep the service secure and prevent abuse',
      ],
      'We do not sell your personal data and we do not show third-party advertising.',
    ],
  },
  {
    title: '5. Services we use',
    body: [
      'We share data only with providers that help us run the service, and only what they need:',
      [
        'Google Firebase (Crashlytics, Analytics and Cloud Messaging) for crash reports, anonymous usage analytics and push notifications. See Google\u2019s privacy policy at policies.google.com/privacy.',
        'Our hosting and database providers, which store your account data.',
        'Our email provider, for verification and password-reset emails.',
        'Our payment provider, for paid content.',
      ],
      'We may also disclose information when the law requires it, or to protect the rights and safety of our users.',
    ],
  },
  {
    title: '6. Cookies (website)',
    body: [
      'The website uses cookies to keep you signed in, remember preferences such as the theme, and for security. Signing in does not work without them.',
    ],
  },
  {
    title: '7. Security',
    body: [
      'All data is sent over encrypted connections (HTTPS). Passwords are hashed, and on your phone your sign-in is kept in secure storage. Access to personal data is limited to people who need it to run the service. No system is completely secure, but we work to protect your data.',
    ],
  },
  {
    title: '8. Keeping and deleting your data',
    body: [
      'We keep your data for as long as you have an account. You can delete your account at any time:',
      [
        'In the app: open Me, then Delete account.',
        'On the website: visit unistia.com/delete-account.',
        `By email: write to ${PRIVACY_EMAIL} from the address on your account.`,
      ],
      'Deleting your account permanently removes your profile, study profile, attempts, practice history, bookmarks, tracked results, attendance backup and questions you asked, straight away. Crash reports and anonymous analytics held by Google Firebase are removed automatically after their retention period (at most 14 months).',
    ],
  },
  {
    title: '9. Your rights',
    body: [
      `You can see and change most of your data in your profile. You can also ask us for a copy of your data, to correct it, or to delete it, by writing to ${PRIVACY_EMAIL}. We reply within 30 days.`,
    ],
  },
  {
    title: '10. Children',
    body: [
      `${SITE_NAME} is meant for students aged 13 and over. We do not knowingly collect data from children under 13. If you believe a child has given us personal data, contact us and we will delete it.`,
    ],
  },
  {
    title: '11. Changes to this policy',
    body: [
      'If we change this policy we will update it on this page and change the date at the top. For important changes we will also tell you in the app or by email.',
    ],
  },
];

const PrivacyPolicy = () => {
  usePageSeo(seoFor('/privacy'));
  const { isDark } = useTheme();
  const text = isDark ? 'text-gray-300' : 'text-gray-700';
  const heading = isDark ? 'text-white' : 'text-gray-900';

  return (
    <div className={`min-h-screen py-12 px-4 sm:px-6 lg:px-8 ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-4xl mx-auto"
      >
        {/* Header */}
        <div className={`rounded-3xl shadow-xl p-8 md:p-12 mb-8 ${
          isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
        }`}>
          <h1 className={`text-4xl md:text-5xl font-black mb-4 ${heading}`}>
            Privacy Policy
          </h1>
          <p className={`text-lg ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
            Last updated: {LAST_UPDATED}
          </p>
        </div>

        {/* Content */}
        <div className={`rounded-3xl shadow-xl p-8 md:p-12 ${
          isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
        }`}>
          <div className={`prose prose-lg max-w-none ${isDark ? 'prose-invert' : ''}`}>
            {SECTIONS.map((section) => (
              <section key={section.title} className="mb-8">
                <h2 className={`text-2xl font-bold mb-4 ${heading}`}>{section.title}</h2>
                {section.body.map((part, i) =>
                  Array.isArray(part) ? (
                    <ul key={i} className={`list-disc list-inside space-y-2 ml-4 mb-4 ${text}`}>
                      {part.map((item) => <li key={item}>{item}</li>)}
                    </ul>
                  ) : (
                    <p key={i} className={`mb-4 leading-relaxed ${text}`}>{part}</p>
                  )
                )}
              </section>
            ))}

            <section className="mb-8">
              <h2 className={`text-2xl font-bold mb-4 ${heading}`}>12. Contact us</h2>
              <p className={`mb-4 leading-relaxed ${text}`}>
                For any question about this policy or your data, email{' '}
                <a href={`mailto:${PRIVACY_EMAIL}`} className="text-blue-600 dark:text-blue-400 underline">
                  {PRIVACY_EMAIL}
                </a>
                . To delete your account, see{' '}
                <Link to="/delete-account" className="text-blue-600 dark:text-blue-400 underline">
                  Delete your account
                </Link>
                .
              </p>
            </section>
          </div>

          <div className="mt-12 pt-8 border-t border-gray-300 dark:border-gray-700">
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all hover:scale-105 bg-blue-600 hover:bg-blue-700 text-white"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to home
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default PrivacyPolicy;
