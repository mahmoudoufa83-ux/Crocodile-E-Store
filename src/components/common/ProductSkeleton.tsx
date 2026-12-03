import "../../styles/ProductSkeleton.css";

type Props = {
  count?: number;
};

/*
 * بطاقات وهمية بتظهر وقت تحميل
 * المنتجات، بدل ما الصفحة تقول
 * "لا توجد منتجات" وهي لسه بتحمّل.
 */

function ProductSkeleton({ count = 4 }: Props) {
  return (
    <>
      {Array.from({ length: count }).map((_, index) => (
        <div
          className="product-skeleton"
          key={index}
          aria-hidden="true"
        >
          <div className="skeleton-image" />

          <div className="skeleton-line short" />

          <div className="skeleton-line" />

          <div className="skeleton-line medium" />

          <div className="skeleton-price" />
        </div>
      ))}
    </>
  );
}

export default ProductSkeleton;
