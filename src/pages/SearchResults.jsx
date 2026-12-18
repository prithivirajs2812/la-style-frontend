// src/pages/SearchResults.jsx
import { useSearchParams } from 'react-router-dom';
import ProductBrowser from '../components/product/ProductBrowser';

export default function SearchResults() {
  const [searchParams] = useSearchParams();
  const query = (searchParams.get('q') || '').trim();

  return <ProductBrowser eyebrow="Search" title={query ? `Results for "${query}"` : 'Find your style'} />;
}
