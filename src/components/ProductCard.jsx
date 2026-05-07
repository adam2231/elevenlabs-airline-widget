const GREEN = '#86BC25'

function getKind(product) {
  return (
    product?.kind ||
    product?.cardType ||
    product?.type ||
    product?.__kind ||
    'shopify'
  )
}

function formatMoney(amount, currency) {
  const value = Number(amount)
  if (!Number.isFinite(value)) return ''

  const c = (currency || '').toUpperCase()
  if (c === 'PLN') return `${Math.round(value)} zł`
  if (c === 'USD') return `$${value.toFixed(2)}`
  if (c === 'EUR') return `€${value.toFixed(2)}`
  if (c) return `${value.toFixed(2)} ${c}`
  return value.toFixed(2)
}

function getPlaceLabel(place) {
  if (!place) return ''
  if (typeof place === 'string') return place
  return place.city || place.name || place.airport || place.label || ''
}

function getDateTimeLabel(obj) {
  if (!obj) return ''
  if (typeof obj === 'string') return obj
  const date = obj.date || ''
  const time = obj.time || ''
  if (date && time) return `${date} · ${time}`
  return date || time || ''
}

export default function ProductCard({ product, onAddToCart, onPrimaryAction }) {
  const kind = getKind(product)
  const onAction = onPrimaryAction || onAddToCart

  const isFlight = kind === 'flight' || kind === 'flight_offer'
  const isLuggage = kind === 'luggage' || kind === 'luggage_option'

  if (isFlight) {
    const fromLabel = getPlaceLabel(product.from || product.origin || product.fromCity)
    const toLabel = getPlaceLabel(product.to || product.destination || product.toCity)

    const departLabel = getDateTimeLabel(product.depart || product.departure)
    const returnLabel = getDateTimeLabel(product.return || product.returnFlight)

    const priceLabel = formatMoney(product.cost ?? product.price, product.currency || 'PLN')
    const title = product.title || `Weekend flight: ${fromLabel} → ${toLabel}`

    return (
      <div
        style={{
          background: '#fff',
          border: '1px solid #e5e7eb',
          borderRadius: '12px',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          fontSize: '13px',
          transition: 'transform 0.2s, box-shadow 0.2s',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-2px)'
          e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)'
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)'
          e.currentTarget.style.boxShadow = 'none'
        }}
      >
        <div
          style={{
            padding: '10px',
            borderBottom: '1px solid #f3f4f6',
            background: '#fafafa',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div
              style={{
                fontSize: '10px',
                fontWeight: '700',
                color: '#fff',
                background: GREEN,
                padding: '3px 8px',
                borderRadius: '999px',
              }}
            >
              Flight offer
            </div>
            <div style={{ marginLeft: 'auto', color: GREEN, fontWeight: '800', fontSize: '14px' }}>
              {priceLabel}
            </div>
          </div>
          <div
            style={{
              marginTop: '8px',
              fontWeight: '700',
              color: '#111',
              fontSize: '13px',
              lineHeight: 1.25,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
            }}
          >
            {title}
          </div>
        </div>

        <div style={{ padding: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '10px',
              alignItems: 'start',
            }}
          >
            <div>
              <div style={{ fontSize: '11px', color: '#6b7280', marginBottom: '2px' }}>From</div>
              <div style={{ fontSize: '12px', color: '#111', fontWeight: '600' }}>{fromLabel}</div>
            </div>
            <div>
              <div style={{ fontSize: '11px', color: '#6b7280', marginBottom: '2px' }}>To</div>
              <div style={{ fontSize: '12px', color: '#111', fontWeight: '600' }}>{toLabel}</div>
            </div>
          </div>

          <div style={{ borderTop: '1px solid #f3f4f6', paddingTop: '8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '10px' }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '11px', color: '#6b7280', marginBottom: '2px' }}>Departure</div>
                <div style={{ fontSize: '12px', color: '#111', fontWeight: '600' }}>{departLabel}</div>
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '11px', color: '#6b7280', marginBottom: '2px' }}>Return</div>
                <div style={{ fontSize: '12px', color: '#111', fontWeight: '600' }}>{returnLabel}</div>
              </div>
            </div>
          </div>

          <button
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              onAction?.(product)
            }}
            style={{
              width: '100%',
              padding: '8px',
              fontSize: '12px',
              borderRadius: '8px',
              border: 'none',
              background: GREEN,
              cursor: 'pointer',
              color: '#fff',
              fontWeight: '700',
              transition: 'background 0.2s',
            }}
            onMouseEnter={(e) => (e.target.style.background = '#6fa020')}
            onMouseLeave={(e) => (e.target.style.background = GREEN)}
          >
            Select this flight
          </button>
        </div>
      </div>
    )
  }

  if (isLuggage) {
    const luggageName = product.name || product.title || 'Luggage'
    const description = product.description || product.details || ''
    const flightsCount = Number(product.flightsCount || product.flights || 2)
    const priceLabel = formatMoney(product.price ?? product.cost, product.currency || 'PLN')

    return (
      <div
        style={{
          background: '#fff',
          border: '1px solid #e5e7eb',
          borderRadius: '12px',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          fontSize: '13px',
          transition: 'transform 0.2s, box-shadow 0.2s',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-2px)'
          e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)'
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)'
          e.currentTarget.style.boxShadow = 'none'
        }}
      >
        <div
          style={{
            padding: '10px',
            borderBottom: '1px solid #f3f4f6',
            background: '#fafafa',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div
              style={{
                fontSize: '10px',
                fontWeight: '700',
                color: '#111',
                background: '#fff',
                border: '1px solid #e5e7eb',
                padding: '3px 8px',
                borderRadius: '999px',
              }}
            >
              Luggage option
            </div>
            <div style={{ marginLeft: 'auto', color: GREEN, fontWeight: '800', fontSize: '14px' }}>
              {priceLabel}
            </div>
          </div>
          <div style={{ marginTop: '8px', fontWeight: '800', color: '#111', fontSize: '13px' }}>
            {luggageName}
          </div>
          <div style={{ marginTop: '2px', fontSize: '11px', color: '#6b7280' }}>
            Price for {Number.isFinite(flightsCount) ? flightsCount : 2} flights
          </div>
        </div>

        <div style={{ padding: '10px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {description && (
            <div style={{ fontSize: '12px', color: '#111', lineHeight: 1.35 }}>{description}</div>
          )}

          <button
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              onAction?.(product)
            }}
            style={{
              width: '100%',
              padding: '8px',
              fontSize: '12px',
              borderRadius: '8px',
              border: 'none',
              background: GREEN,
              cursor: 'pointer',
              color: '#fff',
              fontWeight: '700',
              transition: 'background 0.2s',
            }}
            onMouseEnter={(e) => (e.target.style.background = '#6fa020')}
            onMouseLeave={(e) => (e.target.style.background = GREEN)}
          >
            Select this luggage
          </button>
        </div>
      </div>
    )
  }

  // Shopify / default product card
  const {
    name,
    handle,
    price,
    currency = 'USD',
    inStock,
    image,
    productUrl,
    variantId,
    compareAtPrice,
  } = product

  const currencySymbol = currency === 'USD' ? '$' : '€'
  const formattedPrice = `${currencySymbol}${Number(price || 0).toFixed(2)}`
  const hasDiscount = compareAtPrice && parseFloat(compareAtPrice) > parseFloat(price)
  const formattedComparePrice = hasDiscount ? `${currencySymbol}${Number(compareAtPrice).toFixed(2)}` : null

  const displayImage =
    image ||
    `https://via.placeholder.com/300x400/f0f0f0/666666?text=${encodeURIComponent(
      name || handle || 'Product'
    )}`

  const handleViewProduct = () => {
    if (productUrl) {
      window.open(productUrl, '_blank')
    }
  }

  const handleBuyNow = async () => {
    if (!inStock || !variantId) return

    try {
      const res = await fetch('/api/shopify/add-to-cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          variantId: variantId,
          quantity: 1,
        }),
      })

      const { url } = await res.json()
      if (url) {
        window.open(url, '_blank')
        if (onAddToCart) {
          onAddToCart(product)
        }
      }
    } catch (error) {
      console.error('Error adding to cart:', error)
      alert('Unable to add to cart. Please try again.')
    }
  }

  return (
    <div
      style={{
        background: '#fff',
        border: '1px solid #e5e7eb',
        borderRadius: '12px',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        fontSize: '13px',
        opacity: inStock === false ? 0.6 : 1,
        transition: 'transform 0.2s, box-shadow 0.2s',
        cursor: 'pointer',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-2px)'
        e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)'
        e.currentTarget.style.boxShadow = 'none'
      }}
    >
      <div
        style={{
          height: '120px',
          background: '#fafafa',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        <img
          src={displayImage}
          alt={name || handle}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
          onError={(e) => {
            e.target.src = `https://via.placeholder.com/300x400/f0f0f0/666666?text=${encodeURIComponent(
              name || handle || 'Product'
            )}`
          }}
        />
        {inStock === false && (
          <div
            style={{
              position: 'absolute',
              top: '6px',
              right: '6px',
              background: '#ef4444',
              color: '#fff',
              fontSize: '10px',
              fontWeight: '600',
              padding: '3px 8px',
              borderRadius: '4px',
            }}
          >
            Out of Stock
          </div>
        )}
        {hasDiscount && inStock !== false && (
          <div
            style={{
              position: 'absolute',
              top: '6px',
              left: '6px',
              background: GREEN,
              color: '#fff',
              fontSize: '10px',
              fontWeight: '600',
              padding: '3px 8px',
              borderRadius: '4px',
            }}
          >
            Sale
          </div>
        )}
      </div>
      <div style={{ padding: '10px' }}>
        <div
          style={{
            fontWeight: '600',
            color: '#111',
            marginBottom: '4px',
            lineHeight: 1.3,
            fontSize: '12px',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
          }}
        >
          {name || `Product ${handle}`}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
          <div style={{ color: GREEN, fontWeight: '700', fontSize: '15px' }}>{formattedPrice}</div>
          {formattedComparePrice && (
            <div style={{ color: '#999', fontSize: '12px', textDecoration: 'line-through' }}>
              {formattedComparePrice}
            </div>
          )}
        </div>
        <div style={{ display: 'flex', gap: '6px' }}>
          <button
            onClick={handleViewProduct}
            style={{
              flex: 1,
              padding: '7px',
              fontSize: '12px',
              borderRadius: '6px',
              border: '1px solid #e5e7eb',
              background: '#fff',
              cursor: 'pointer',
              color: '#111',
              transition: 'background 0.2s',
            }}
            onMouseEnter={(e) => (e.target.style.background = '#f9fafb')}
            onMouseLeave={(e) => (e.target.style.background = '#fff')}
          >
            View
          </button>
          <button
            onClick={handleBuyNow}
            disabled={inStock === false}
            style={{
              flex: 1,
              padding: '7px',
              fontSize: '12px',
              borderRadius: '6px',
              border: 'none',
              background: inStock === false ? '#ccc' : GREEN,
              cursor: inStock === false ? 'not-allowed' : 'pointer',
              color: '#fff',
              fontWeight: '600',
              transition: 'background 0.2s',
            }}
            onMouseEnter={(e) => {
              if (inStock !== false) e.target.style.background = '#6fa020'
            }}
            onMouseLeave={(e) => {
              if (inStock !== false) e.target.style.background = GREEN
            }}
          >
            {inStock === false ? 'Sold Out' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </div>
  )
}
