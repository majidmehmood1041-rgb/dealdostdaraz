export const formatPKR = (n) => `Rs. ${Number(n || 0).toLocaleString('en-PK', { maximumFractionDigits: 0 })}`;

export const discountOf = (price, original) =>
  original && original > price ? Math.round(((original - price) / original) * 100) : 0;

export const formatDate = (d) =>
  new Date(d).toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' });

export const PLACEHOLDER = '/placeholder.svg';
export const onImgError = (e) => {
  if (!e.currentTarget.src.endsWith(PLACEHOLDER)) e.currentTarget.src = PLACEHOLDER;
};
