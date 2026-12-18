// src/pages/ProductDetail.jsx
import useWishlistStore from '../store/useWishlistStore';
import toast from '../utils/toast';
import DeliveryCheck from '../components/product/DeliveryCheck';
import SizeGuideModal from '../components/product/SizeGuideModal';
import { hasLetterSizes } from '../utils/sizeChart';
import { stockState } from '../utils/stock';
import useDocumentTitle from '../hooks/useDocumentTitle';
import usePageMeta from '../hooks/usePageMeta';
import { formatPrice } from '../utils/formatPrice';
import { ProductDetailSkeleton } from '../components/common/Skeleton';
import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getProductById } from '../api/productApi';
import { recordViewed } from '../hooks/useRecentlyViewed';
import { flyToCart } from '../utils/flyToCart';
import useMiniCartStore from '../store/useMiniCartStore';
import StickyAddBar from '../components/product/StickyAddBar';
import { addToCart } from '../api/cartApi';
import ProductImageGallery from '../components/product/ProductImageGallery';
import useProductReviews from '../hooks/useProductReviews';
import ProductReviewsSection from '../components/review/ProductReviewsSection';
import useAuthStore from '../store/useAuthStore';
import useCartStore from '../store/useCartStore';
import QuantitySelector from '../components/product/QuantitySelector';
import RatingSummary from '../components/review/RatingSummary';
import VariantSelector from '../components/product/VariantSelector';
import { findSelectedVariant } from '../utils/variants';
import { Breadcrumb, PriceExtras, PerkTiles, SoldBy, ProductDetailsSection } from '../components/product/ProductInfoExtras';
import ExpandableText from '../components/product/ExpandableText';
import ProductRail from '../components/home/ProductRail';
import { filterProducts } from '../api/productApi';

function PageBackground({ children }) {
  return (
    <div className="page-pop relative overflow-hidden">
      <div className="relative">{children}</div>
    </div>
  );
}

function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const accessToken = useAuthStore((state) => state.accessToken);
  const user = useAuthStore((state) => state.user);
  const roles = useAuthStore((state) => state.roles) || [];

  const isAuthenticated = !!accessToken;
  const isAdmin = roles.includes('ROLE_ADMIN');

  const setCart = useCartStore((state) => state.setCart);
  const openMiniCart = useMiniCartStore((state) => state.openCart);

  const [product, setProduct] = useState(null);
  useDocumentTitle(product?.title);
  const metaImage = product
    ? [product.image, ...(Array.isArray(product.images) ? product.images : [])].find(
        (u) => typeof u === 'string' && u.trim() !== ''
      )
    : undefined;
  usePageMeta({
    title: product?.title ? `${product.title} – LA Style` : undefined,
    description: product?.description || (product ? `Shop ${product.title} at LA Style.` : ''),
    image: metaImage,
    type: 'product',
    jsonLd: product
      ? {
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: product.title,
          description: product.description || undefined,
          image: metaImage ? [metaImage] : undefined,
          category: product.categoryName || undefined,
          offers: {
            '@type': 'Offer',
            priceCurrency: 'INR',
            price: Number(product.effectivePrice),
            availability:
              product.stock === 0 ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock',
            url: window.location.href,
          },
        }
      : null,
  });
  const [quantity, setQuantity] = useState(1);
  const addBtnRef = useRef(null);
  const [selectedSize, setSelectedSize] = useState('');
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [selectedColor, setSelectedColor] = useState('');
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [addStatus, setAddStatus] = useState({
    type: null,
    message: '',
  });

  const [adding, setAdding] = useState(false);

  const wishlisted = useWishlistStore((st) => !!st.ids[Number(id)]);
  const wishlistBusy = useWishlistStore((st) => !!st.pending[Number(id)]);
  const toggleWishlist = useWishlistStore((st) => st.toggle);
  const [heartPop, setHeartPop] = useState(false);


  const reviewState = useProductReviews({ id, isAuthenticated, navigate });
  const { summary } = reviewState;

  // =========================================================
  // LOAD PRODUCT
  // =========================================================

  useEffect(() => {
    let ignore = false;

    async function loadProduct() {
      setLoading(true);
      setNotFound(false);

      try {
        const res = await getProductById(id);

        if (!ignore) {
          setProduct(res.data);
          recordViewed(res.data?.id ?? id);
        }
      } catch (err) {
        if (!ignore && err.response?.status === 404) {
          setNotFound(true);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadProduct();

    return () => {
      ignore = true;
    };
  }, [id]);

  // =========================================================
  // ADD TO CART
  // =========================================================

  const handleAddToCart = async (fromEl) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (hasVariants && !selectedVariant) {
      setAddStatus({
        type: 'error',
        message: 'Please select all options before adding to cart.',
      });
      return;
    }

    setAdding(true);
    setAddStatus({
      type: null,
      message: '',
    });

    try {
      const res = await addToCart(
        product.id,
        quantity,
        selectedVariant?.id ?? null
      );

      setCart(res.data);
      flyToCart({
        fromEl,
        imageUrl: product.image || (Array.isArray(product.images) ? product.images[0] : null),
      });
      setTimeout(openMiniCart, fromEl ? 700 : 150);

      setAddStatus({
        type: 'success',
        message: 'Added to cart!',
      });
    } catch (err) {
      setAddStatus({
        type: 'error',
        message:
          err.response?.data?.message ||
          'Could not add to cart. Please try again.',
      });
    } finally {
      setAdding(false);
    }
  };

  // =========================================================
  // TOGGLE WISHLIST
  // =========================================================

  const handleToggleWishlist = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    setHeartPop(true);
    setTimeout(() => setHeartPop(false), 400);

    const res = await toggleWishlist(product.id);
    if (!res.ok) toast.error('Could not update your wishlist. Please try again.');
    else if (res.saved) toast.success('Saved to your wishlist');
    else toast.info('Removed from wishlist');
  };

  // =========================================================
  // LOADING
  // =========================================================

  if (loading) {
    return (
      <PageBackground>
        <ProductDetailSkeleton />
      </PageBackground>
    );
  }

  // =========================================================
  // NOT FOUND
  // =========================================================

  if (notFound || !product) {
    return (
      <PageBackground>
        <div className="max-w-7xl mx-auto px-6 py-20 text-center">
          <p className="text-gray-500 text-xl">
            Product not found.
          </p>
        </div>
      </PageBackground>
    );
  }

  // =========================================================
  // VARIANTS (size / colour)
  // =========================================================

  const variants = Array.isArray(product.variants) ? product.variants : [];
  const hasVariants = variants.length > 0;
  const selectedVariant = hasVariants
    ? findSelectedVariant(variants, { size: selectedSize, color: selectedColor })
    : undefined;

  // With options: the chosen variant's stock. Without a full selection yet, fall back to the
  // product total so the page still says whether anything is available at all.
  const availableStock = selectedVariant ? selectedVariant.stock : product.stock;

  // Changing an option can shrink the allowed quantity; keep it within range.
  const clampQuantity = (variantStock) => setQuantity((q) => Math.max(1, Math.min(q, variantStock || 1)));

  const handleSizeChange = (size) => {
    setSelectedSize(size);
    setAddStatus({ type: null, message: '' });
    const match = findSelectedVariant(variants, { size, color: selectedColor });
    if (match) clampQuantity(match.stock);
  };

  const handleColorChange = (color) => {
    setSelectedColor(color);
    setAddStatus({ type: null, message: '' });
    const match = findSelectedVariant(variants, { size: selectedSize, color });
    if (match) clampQuantity(match.stock);
  };

  // =========================================================
  // IMAGE FALLBACK
  // =========================================================

  const validGalleryImages = Array.isArray(product.images)
    ? product.images.filter(
        (image) =>
          typeof image === 'string' &&
          image.trim() !== ''
      )
    : [];

  /*
   * Priority:
   *
   * 1. product.images
   * 2. product.image
   * 3. empty array
   *
   * This prevents "No image" when the product has
   * a cover image but no gallery array.
   */
  const galleryImages =
    validGalleryImages.length > 0
      ? validGalleryImages
      : product.image &&
          typeof product.image === 'string' &&
          product.image.trim() !== ''
        ? [product.image]
        : [];

  return (
    <PageBackground>
      <div className="max-w-7xl mx-auto px-6 py-10">

        <Breadcrumb product={product} />

        {/* =====================================================
            PRODUCT SECTION
        ====================================================== */}

        <div className="pop-card grid gap-8 p-5 md:grid-cols-2 md:gap-12 md:p-10">

          {/* ===================================================
              PRODUCT IMAGE GALLERY
          ==================================================== */}

          <ProductImageGallery
            key={product.id}
            images={galleryImages}
            title={product.title}
            productId={product.id}
          />

          {/* ===================================================
              PRODUCT INFORMATION
          ==================================================== */}

          <div className="min-w-0">

            <div className="flex items-start justify-between gap-4">

              <div>

                <p className="eyebrow mb-2">
                  {product.categoryName}
                </p>

                <h1 className="mb-3 break-words font-display text-2xl font-medium leading-tight text-brand-deep sm:text-4xl">
                  {product.title}
                </h1>

                <RatingSummary summary={summary} />

              </div>

              {/* Wishlist */}

              <button
                onClick={handleToggleWishlist}
                disabled={wishlistBusy}
                aria-label={
                  wishlisted
                    ? 'Remove from wishlist'
                    : 'Add to wishlist'
                }
                className={`shrink-0 disabled:opacity-50 transition-transform duration-200 hover:scale-125 ${
                  heartPop
                    ? 'animate-heart-pop'
                    : ''
                }`}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className={`h-9 w-9 ${
                    wishlisted
                      ? 'text-brand-pink'
                      : 'text-gray-300 hover:text-brand-pink'
                  }`}
                  fill={
                    wishlisted
                      ? 'currentColor'
                      : 'none'
                  }
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                  />
                </svg>
              </button>

            </div>

            {/* =================================================
                PRICE
            ================================================== */}

            <div className="mb-5 mt-5 flex flex-wrap items-center gap-x-3 gap-y-2">

              <p className="text-3xl font-semibold text-ink">
                {formatPrice(product.effectivePrice)}
              </p>

              {product.discountPercent > 0 && (
                <>
                  <p className="text-xl text-ink-soft line-through">
                    {formatPrice(product.price)}
                  </p>

                  <span className="whitespace-nowrap bg-[#2A0F4A] px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#E6C877] dark:bg-[#5B21B6] dark:text-white">
                    {product.discountPercent}% off
                  </span>
                </>
              )}

            </div>

            <PriceExtras product={product} />

            <PerkTiles />

            {/* =================================================
                DESCRIPTION
            ================================================== */}

            <ExpandableText
              text={product.description || ''}
              className="text-gray-600 text-lg leading-relaxed mb-6"
            />

            {/* =================================================
                STOCK
            ================================================== */}

            {(() => {
              const st = stockState(availableStock);
              if (st.kind === 'out') {
                return <p className="mb-6 text-base font-medium text-red-500">Out of stock</p>;
              }
              if (st.kind === 'low') {
                return (
                  <p role="status" className="mb-6 inline-flex items-center gap-2 rounded-full bg-amber-50 px-3 py-1.5 text-base font-semibold text-amber-700">
                    <span aria-hidden="true" className="h-2 w-2 rounded-full bg-amber-500" />
                    {st.left === 1 ? 'Only 1 left. Order soon' : `Only ${st.left} left. Order soon`}
                  </p>
                );
              }
              return <p className="mb-6 text-base font-medium text-green-700">In stock</p>;
            })()}

            {availableStock > 0 && <DeliveryCheck />}

            {/* =================================================
                QUANTITY + CART
            ================================================== */}

            {product.stock > 0 && (
              <>

                {hasVariants && (
                  <VariantSelector
                    variants={variants}
                    size={selectedSize}
                    color={selectedColor}
                    onSizeChange={handleSizeChange}
                    onColorChange={handleColorChange}
                    onSizeGuide={
                      hasLetterSizes(variants.map((v) => v.size).filter(Boolean))
                        ? () => setSizeGuideOpen(true)
                        : undefined
                    }
                  />
                )}

                <div className="mb-6">

                  <p className="text-base font-medium text-gray-700 mb-2">
                    Quantity
                  </p>

                  <QuantitySelector
                    quantity={quantity}
                    onChange={setQuantity}
                    max={availableStock}
                  />

                </div>

                {/* Add status */}

                {addStatus.type && (
                  <div
                    className={`animate-pop-in text-base rounded-lg px-4 py-3 mb-4 ${
                      addStatus.type === 'success'
                        ? 'bg-green-50 text-green-700'
                        : 'bg-red-50 text-red-600'
                    }`}
                  >
                    {addStatus.message}
                  </div>
                )}

                {/* Add to cart */}

                <button
                  ref={addBtnRef}
                  onClick={() => handleAddToCart(addBtnRef.current)}
                  disabled={adding || (hasVariants && !selectedVariant) || availableStock <= 0}
                  className="pop-btn text-center w-full md:w-auto disabled:opacity-60 text-lg px-10 shadow-md"
                >
                  {adding
                    ? 'Adding...'
                    : hasVariants && !selectedVariant
                      ? 'Select options'
                      : 'Add to Cart'}
                </button>

              </>
            )}

            <SoldBy product={product} />

            <SizeGuideModal open={sizeGuideOpen} onClose={() => setSizeGuideOpen(false)} selectedSize={selectedSize} />

          </div>
        </div>

        <ProductDetailsSection product={product} variants={variants} />

        {product.categoryId && (
          <ProductRail
            key={product.id}
            eyebrow="YOU MAY ALSO LIKE"
            title={`More in ${product.categoryName || 'this category'}`}
            to={`/shop?categoryId=${product.categoryId}`}
            fetcher={() =>
              filterProducts({ categoryId: product.categoryId, size: 12 }).then((res) => {
                const d = res.data;
                const items = (Array.isArray(d) ? d : d?.content || []).filter((p) => p.id !== product.id);
                return { data: items };
              })
            }
          />
        )}

        {/* =====================================================
            REVIEWS
        ====================================================== */}

        <ProductReviewsSection
          reviews={reviewState}
          currentUserId={user?.userId}
          isAdmin={isAdmin}
        />

      </div>

      {product.stock > 0 && (
        <StickyAddBar
          targetRef={addBtnRef}
          title={product.title}
          price={product.effectivePrice}
          imageUrl={product.image || (Array.isArray(product.images) ? product.images[0] : null)}
          disabled={adding || availableStock <= 0}
          label={adding ? 'Adding...' : hasVariants && !selectedVariant ? 'Select options' : 'Add to Cart'}
          onAdd={(el) => {
            if (hasVariants && !selectedVariant) {
              addBtnRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
              return;
            }
            handleAddToCart(el);
          }}
        />
      )}
    </PageBackground>
  );
}

export default function ProductDetailPage() {
  const { id } = useParams();

  return <ProductDetail key={id} />;
}