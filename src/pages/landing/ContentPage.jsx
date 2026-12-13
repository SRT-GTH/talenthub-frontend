import LandingContentPage from '../../components/sections/landing/content/LandingContentPage.jsx';

/* The footer pages (About us, Blog, Careers, Press, Contact, Privacy policy, Cookie policy, Child safety, Accessibility statement): one page, `page` picks the copy. */
const ContentPage = ({ page }) => <LandingContentPage page={page} />;

export default ContentPage;
