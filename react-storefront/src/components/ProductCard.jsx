import { Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext'

export default function ProductCard({ product }) {
  const { addToCart } = useStore()
  if (!product) return null
  const slug = product.slug || product.PRDSlug
  const price = product.price ?? product.PRDPrice
  const oldPrice = product.discount_price ?? product.PRDDiscountPrice
  return (
    <div className="product-cart-wrap mb-30">
      <div className="product-img-action-wrap">
        <div className="product-img product-img-zoom">
          <Link to={`/product/${slug}`}>
            <img className="default-img" src={product.image_url || '/static/assets/imgs/shop/product-1-1.jpg'} alt={product.product_name} />
          </Link>
        </div>
        <div className="product-badges product-badges-position product-badges-mrg">
          {product.promotional === 'Hot' ? <span className="hot">Hot</span> : <span className="new">New</span>}
        </div>
      </div>
      <div className="product-content-wrap">
        <div className="product-category">
          <Link to={`/shop/super/${product.super_category_slug}`}>{product.super_category_name}</Link>
        </div>
        <h2><Link to={`/product/${slug}`}>{product.product_name}</Link></h2>
        <div className="product-rate-cover">
          <div className="product-rate d-inline-block">
            <div className="product-rating" style={{ width: `${product.rating || 0}%` }} />
          </div>
          <span className="font-small ml-5 text-muted"> ({product.reviews || 0})</span>
        </div>
        <div>
          <span className="font-small text-muted">By <Link to={`/vendor/${product.vendor_slug}`}>{product.vendor_name}</Link></span>
        </div>
        <div className="product-card-bottom">
          <div className="product-price">
            <span>${Number(price || 0).toFixed(2)}</span>
            {oldPrice ? <span className="old-price">${Number(oldPrice).toFixed(2)}</span> : null}
          </div>
          <div className="add-cart">
            <button className="add" type="button" onClick={() => addToCart(product.id, 1)}>
              <i className="fi-rs-shopping-cart mr-5" />Add
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
