import { useParams, Link } from 'react-router-dom';
import useSEO from '../hooks/useSEO.js';
import NotFound from './NotFound.jsx';

const PAGES = {
  about: {
    title: 'About Us',
    body: [
      'DealDost is a Pakistani deals website that helps shoppers find the best products on Daraz.pk. Our team compares prices, specifications and buyer reviews so you can decide quickly and shop with confidence.',
      'We do not sell products ourselves. When you click “Buy Now on Daraz”, you go directly to the product on Daraz, where you can pay by card, wallet or cash on delivery, and enjoy Daraz buyer protection.',
    ],
  },
  'how-it-works': {
    title: 'How It Works',
    body: [
      '1. Browse categories or search for the product you need. Every price is shown in Pakistani Rupees (PKR).',
      '2. Open a product to read the details, specifications and reviews from other DealDost users.',
      '3. Tap “Buy Now on Daraz”. On mobile it opens in the Daraz app if installed; otherwise on Daraz.pk.',
      '4. Place your order on Daraz as usual. Delivery, payments, returns and warranty are handled by Daraz and its sellers.',
    ],
  },
  faq: {
    title: 'Frequently Asked Questions',
    body: [
      'Do I pay extra when buying through DealDost? — No. The price on Daraz is the same; we may earn a small commission from Daraz.',
      'Who delivers my order? — Daraz and its sellers handle delivery, returns and refunds.',
      'Why is the price different on Daraz? — Daraz prices change often during sales and with vouchers. The Daraz price at checkout is final.',
      'Do I need an account? — No account is needed to browse. Create a free account to save products to your wishlist and write reviews.',
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    body: [
      'We collect only the information needed to run your account: your name, email and optional phone number. Passwords are stored securely using strong one-way hashing.',
      'We count clicks on “Buy Now” links to understand which deals are popular. We do not sell your personal data.',
      'When you leave our site for Daraz, Daraz’s own privacy policy applies. Contact us any time to delete your account.',
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    body: [
      'Product information, prices and images are provided for guidance and may change on Daraz without notice.',
      'All purchases are contracts between you and the Daraz seller. DealDost is not responsible for orders, delivery or product quality.',
      'Reviews must be honest and respectful. We may remove reviews or accounts that break these rules.',
    ],
  },
  disclaimer: {
    title: 'Affiliate Disclosure',
    body: [
      'DealDost participates in the Daraz Affiliate Program. Some links on this website are affiliate links, which means we may earn a commission when you buy through them, at no extra cost to you.',
      'DealDost is an independent website and is not owned, operated or endorsed by Daraz. “Daraz” is a trademark of its respective owner.',
    ],
  },
};

export default function InfoPage() {
  const { page } = useParams();
  const content = PAGES[page];
  useSEO({ title: content?.title || 'Page not found', description: content?.body[0] });
  if (!content) return <NotFound />;
  return (
    <div className="container">
      <nav className="breadcrumbs"><Link to="/">Home</Link> / <span>{content.title}</span></nav>
      <article className="card info-page">
        <h1>{content.title}</h1>
        {content.body.map((p) => <p key={p}>{p}</p>)}
      </article>
    </div>
  );
}
