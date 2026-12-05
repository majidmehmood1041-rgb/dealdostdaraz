// Sample data. Images come from loremflickr (keyword-matched stock photos).
// Replace them and the sample Daraz links with your real product images and affiliate links from the admin panel.
const img = (kw, lock, w = 600, h = 600) => `https://loremflickr.com/${w}/${h}/${kw}?lock=${lock}`;
const darazSearch = (q) => `https://www.daraz.pk/catalog/?q=${encodeURIComponent(q)}`;

export const categories = [
  { name: 'Mobiles & Tablets', icon: '📱', kw: 'smartphone', description: 'Latest smartphones, tablets and mobile accessories at the best Daraz prices.' },
  { name: 'Laptops & Computers', icon: '💻', kw: 'laptop', description: 'Laptops, monitors, keyboards and everything for work and gaming.' },
  { name: 'TV & Home Appliances', icon: '📺', kw: 'television', description: 'Smart LEDs, air fryers, irons and appliances for every home.' },
  { name: 'Audio & Headphones', icon: '🎧', kw: 'headphones', description: 'Wireless earbuds, headphones and Bluetooth speakers.' },
  { name: 'Smart Watches', icon: '⌚', kw: 'smartwatch', description: 'Fitness bands and smart watches for every budget.' },
  { name: "Men's Fashion", icon: '👔', kw: 'menswear', description: 'Shirts, kurtas, jeans and shoes for men.' },
  { name: "Women's Fashion", icon: '👗', kw: 'dress', description: 'Lawn, unstitched suits, handbags and footwear for women.' },
  { name: 'Health & Beauty', icon: '💄', kw: 'cosmetics', description: 'Skincare, makeup, trimmers and personal care.' },
  { name: 'Home & Kitchen', icon: '🍳', kw: 'kitchen', description: 'Cookware, storage and décor for a better home.' },
  { name: 'Sports & Outdoors', icon: '⚽', kw: 'fitness', description: 'Fitness gear, cricket kits and outdoor essentials.' },
  { name: 'Baby & Toys', icon: '🧸', kw: 'toys', description: 'Toys, baby care and kids essentials.' },
  { name: 'Groceries & Pets', icon: '🛒', kw: 'grocery', description: 'Daily groceries, beverages and pet supplies.' },
  { name: 'Watches & Accessories', icon: '🕶️', kw: 'wristwatch', description: 'Classic watches, sunglasses, wallets and belts.' },
  { name: 'Automotive & Motorbike', icon: '🏍️', kw: 'motorcycle', description: 'Car accessories, helmets and bike care.' },
].map((c, i) => ({ ...c, order: i + 1, image: img(c.kw, i + 1, 400, 400) }));

// [title, categoryIndex, brand, price, originalPrice, imageKeyword, featured]
const raw = [
  ['Infinix Hot 50 8GB RAM 256GB Storage', 0, 'Infinix', 37999, 44999, 'smartphone', true],
  ['Samsung Galaxy A16 6GB 128GB', 0, 'Samsung', 45999, 49999, 'samsung', false],
  ['Redmi Pad SE 11 inch Tablet 8GB 256GB', 0, 'Xiaomi', 62999, 72999, 'tablet', true],
  ['HP 15s Core i5 12th Gen 8GB 512GB SSD Laptop', 1, 'HP', 139999, 159999, 'laptop', true],
  ['Lenovo IdeaPad Slim 3 Ryzen 5 16GB 512GB', 1, 'Lenovo', 154999, 169999, 'notebook', false],
  ['Wireless Keyboard and Mouse Combo', 1, 'Logitech', 4499, 6999, 'keyboard', false],
  ['Haier 43 inch Android Smart LED TV', 2, 'Haier', 79999, 92999, 'television', true],
  ['Digital Air Fryer 5.5 Litre', 2, 'Anex', 15999, 21999, 'airfryer', false],
  ['Philips Steam Iron 2400W', 2, 'Philips', 8999, 10999, 'iron', false],
  ['Realme Buds T110 Wireless Earbuds', 3, 'Realme', 4999, 6999, 'earbuds', true],
  ['Audionic Max 50 Bluetooth Speaker', 3, 'Audionic', 7499, 9999, 'speaker', false],
  ['Over-Ear Noise Cancelling Headphones', 3, 'Soundcore', 11999, 15999, 'headphones', false],
  ['Ronin R-08 Smart Watch Calling Bluetooth', 4, 'Ronin', 6499, 8999, 'smartwatch', true],
  ['Xiaomi Smart Band 9 Fitness Tracker', 4, 'Xiaomi', 9999, 11999, 'fitnesstracker', false],
  ['Men Cotton Casual Shirt Slim Fit', 5, 'Outfitters', 2499, 3999, 'shirt', false],
  ['Men Wash and Wear Kurta Shalwar', 5, 'Bonanza', 4999, 6499, 'kurta', true],
  ['Men Running Sneakers Lightweight', 5, 'Servis', 3999, 5499, 'sneakers', false],
  ['Women 3 Piece Unstitched Lawn Suit', 6, 'Gul Ahmed', 5499, 7999, 'fabric', true],
  ['Women Leather Shoulder Handbag', 6, 'Generic', 2999, 4499, 'handbag', false],
  ['Vitamin C Brightening Face Serum 30ml', 7, 'Garnier', 1499, 1999, 'serum', false],
  ['Philips Beard Trimmer Series 3000', 7, 'Philips', 8499, 9999, 'trimmer', true],
  ['Non-Stick Cookware Set 7 Pieces', 8, 'Sonex', 9999, 13999, 'cookware', false],
  ['Airtight Kitchen Storage Containers Set of 6', 8, 'Generic', 1999, 2999, 'containers', false],
  ['Adjustable Dumbbells 20kg Set', 9, 'Generic', 8999, 11999, 'dumbbells', false],
  ['Hard Ball Cricket Bat English Willow', 9, 'CA Sports', 12999, 15999, 'cricket', true],
  ['Kids Remote Control Racing Car', 10, 'Generic', 3499, 4999, 'toycar', false],
  ['Pampers Baby Diapers Size 4 Pack of 54', 10, 'Pampers', 4299, 4999, 'baby', false],
  ['Nestle Everyday Milk Powder 900g', 11, 'Nestle', 1899, 2099, 'milk', false],
  ['Cat Food Adult Ocean Fish 1.2kg', 11, 'Whiskas', 2399, 2799, 'cat', false],
  ['Men Classic Analog Watch Stainless Steel', 12, 'Casio', 11999, 14999, 'wristwatch', true],
  ['Polarized Sunglasses UV400', 12, 'Generic', 1499, 2499, 'sunglasses', false],
  ['Full Face Motorbike Helmet', 13, 'Studds', 6999, 8999, 'helmet', false],
  ['Car Phone Holder Magnetic Mount', 13, 'Baseus', 1799, 2499, 'car', false],
];

export const products = raw.map(([title, ci, brand, price, originalPrice, kw, featured], i) => ({
  title,
  categoryIndex: ci,
  brand,
  price,
  originalPrice,
  isFeatured: featured,
  freeDelivery: price > 5000,
  images: [img(kw, 100 + i), img(kw, 200 + i), img(kw, 300 + i), img(kw, 400 + i)],
  shortDescription: `${title} — genuine product available on Daraz with fast delivery across Pakistan.`,
  description:
    `Looking for the best deal on the ${title}? We checked prices on Daraz so you don't have to. `
    + `This ${brand} product offers great value for money, reliable build quality and positive buyer feedback.\n\n`
    + 'Click "Buy Now on Daraz" to see the latest price, vouchers and delivery options in the Daraz app or website. '
    + 'Prices on Daraz may change during sales such as 11.11 and 12.12.',
  highlights: [
    `Original ${brand} product`,
    'Cash on delivery available on Daraz',
    '7-day easy return (per Daraz policy)',
    'Delivery all over Pakistan',
  ],
  specifications: [
    { key: 'Brand', value: brand },
    { key: 'Warranty', value: 'As per seller on Daraz' },
    { key: 'Condition', value: 'New' },
  ],
  tags: [brand.toLowerCase(), kw],
  affiliateLink: darazSearch(title),
}));

export const banners = [
  { title: '12.12 Mega Sale', subtitle: 'Up to 80% off on top Daraz deals', kw: 'shopping', link: '/products?sort=popular' },
  { title: 'Smartphones Under 50K', subtitle: 'Hand-picked best value phones', kw: 'smartphone', link: '/category/mobiles-and-tablets' },
  { title: 'Laptop Fest', subtitle: 'Work, study and gaming laptops', kw: 'laptop', link: '/category/laptops-and-computers' },
  { title: 'New Lawn Collection', subtitle: 'Unstitched suits from top brands', kw: 'fashion', link: '/category/womens-fashion' },
  { title: 'Wireless Audio', subtitle: 'Earbuds & speakers from Rs. 1,999', kw: 'headphones', link: '/category/audio-and-headphones' },
  { title: 'Kitchen Essentials', subtitle: 'Air fryers, cookware and more', kw: 'kitchen', link: '/category/home-and-kitchen' },
  { title: 'Smart Watches', subtitle: 'Track fitness, take calls', kw: 'smartwatch', link: '/category/smart-watches' },
  { title: 'Free Delivery Deals', subtitle: 'Save more on every order', kw: 'delivery', link: '/products' },
].map((b, i) => ({ ...b, order: i + 1, buttonText: 'Shop Now', image: img(b.kw, 900 + i, 1400, 500) }));

export const reviewTexts = [
  [5, 'Excellent product', 'Received in 3 days, exactly as shown. Highly recommended!'],
  [4, 'Good value', 'Quality is good for the price. Packaging could be better.'],
  [5, 'Original item', 'Checked the serial number, it is original. Thanks for the deal link.'],
  [3, 'Average', 'It works fine but delivery took longer than expected.'],
];
