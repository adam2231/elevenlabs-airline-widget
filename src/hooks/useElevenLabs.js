import { useState, useCallback, useRef } from 'react'
import { Conversation } from '@elevenlabs/client'

export default function useElevenLabs({ agentId, onAgentMessage, onUserMessage, onProductsReceived } = {}) {
  const [status, setStatus] = useState('disconnected')
  const [mode, setMode] = useState('text')
  const [isSpeaking, setIsSpeaking] = useState(false)
  const conversationRef = useRef(null)

  // Keep latest callbacks available to the SDK without re-starting the session
  const onAgentMessageRef = useRef(onAgentMessage)
  const onUserMessageRef = useRef(onUserMessage)
  const onProductsReceivedRef = useRef(onProductsReceived)
  onAgentMessageRef.current = onAgentMessage
  onUserMessageRef.current = onUserMessage
  onProductsReceivedRef.current = onProductsReceived

  const startSession = useCallback(async ({ textOnly = false } = {}) => {
    // End any existing session before starting a new one
    if (conversationRef.current) {
      try { await conversationRef.current.endSession() } catch {}
      conversationRef.current = null
    }

    try {
      setStatus('connecting')

      if (!textOnly) {
        await navigator.mediaDevices.getUserMedia({ audio: true })
      }

      const config = {
        onConnect: () => setStatus('connected'),
        onDisconnect: () => { setStatus('disconnected'); setIsSpeaking(false) },
        onModeChange: (m) => setIsSpeaking(m?.mode === 'speaking'),
        onMessage: ({ message, source }) => {
          if (!message) return
          if (source === 'ai' || source === 'agent') {
            onAgentMessageRef.current?.(message)
          } else if (source === 'user') {
            onUserMessageRef.current?.(message)
          }
        },
        onError: (err) => console.error('ElevenLabs error:', err),

        clientTools: {
          show_flight_offers: async (params) => {
            // Dedicated airline demo tool: shows flight offer cards in the carousel.
            // Accepts either { products: [...] } / { offers: [...] } or no params (falls back to demo KB defaults).
            const offers =
              (Array.isArray(params?.products) && params.products) ||
              (Array.isArray(params?.offers) && params.offers) ||
              null

            const fallback = [
              {
                id: 'flight-waw-rom-2026-05-15',
                kind: 'flight_offer',
                from: { city: 'Warsaw Chopin' },
                to: { city: 'Rome, IT' },
                depart: { date: 'Friday 15th of May', time: '6:23 pm' },
                return: { date: '17th of May', time: '9:45 pm' },
                cost: 640,
                currency: 'PLN',
              },
              {
                id: 'flight-waw-bcn-2026-05-22',
                kind: 'flight_offer',
                from: { city: 'Warsaw Chopin' },
                to: { city: 'Barcelona, ES' },
                depart: { date: 'Friday 22th of May', time: '5:20 pm' },
                return: { date: '24 of May', time: '7:30 pm' },
                cost: 520,
                currency: 'PLN',
              },
            ]

            const products = (offers && offers.length > 0 ? offers : fallback).map((o) => ({
              kind: 'flight_offer',
              ...o,
            }))

            onProductsReceivedRef.current?.({
              products,
              currency: params?.currency || 'PLN',
            })

            return `Displayed ${products.length} flight offer(s) to the user.`
          },

          show_luggage_options: async (params) => {
            // Dedicated airline demo tool: shows luggage option cards in the carousel.
            // Accepts either { products: [...] } / { options: [...] } or no params (falls back to demo KB defaults).
            const options =
              (Array.isArray(params?.products) && params.products) ||
              (Array.isArray(params?.options) && params.options) ||
              null

            const fallback = [
              {
                id: 'luggage-standard',
                kind: 'luggage_option',
                name: 'Standard',
                description: 'Small suitcase max 10 kilograms and one small bag',
                price: 200,
                currency: 'PLN',
                flightsCount: 2,
              },
              {
                id: 'luggage-premium-registered',
                kind: 'luggage_option',
                name: 'Premium registered',
                description: 'One suitcase max 30 kilograms and bag',
                price: 380,
                currency: 'PLN',
                flightsCount: 2,
              },
            ]

            const products = (options && options.length > 0 ? options : fallback).map((o) => ({
              kind: 'luggage_option',
              ...o,
            }))

            onProductsReceivedRef.current?.({
              products,
              currency: params?.currency || 'PLN',
            })

            return `Displayed ${products.length} luggage option(s) to the user.`
          },

          show_products_shopify: async (params) => {
            console.log('show_products raw params:', JSON.stringify(params, null, 2))

            // Airline demo / generic cards mode: allow passing cards directly.
            // Example: { products: [{ kind: 'flight', ... }, { kind: 'luggage', ... }] }
            const directProducts = Array.isArray(params?.products)
              ? params.products
              : (Array.isArray(params?.items) ? params.items : null)

            if (directProducts && directProducts.length > 0) {
              onProductsReceivedRef.current?.({
                products: directProducts,
                currency: params?.currency || 'PLN',
              })
              return `Displayed ${directProducts.length} card(s) to user successfully.`
            }
            
            // Extract product handles from params
            let handles = []
            
            if (params.product_handles && Array.isArray(params.product_handles)) {
              handles = params.product_handles
            } else if (params.product_handles && typeof params.product_handles === 'string') {
              handles = [params.product_handles]
            } else if (params.handles && Array.isArray(params.handles)) {
              handles = params.handles
            } else if (params.handles && typeof params.handles === 'string') {
              handles = [params.handles]
            }
            
            console.log('Extracted handles:', handles)
            
            if (handles.length === 0) {
              console.warn('No product handles found in params:', params)
              return 'No products to display.'
            }
            
            // Fetch product details from Shopify API
            try {
              const productPromises = handles.map(handle => 
                fetch(`/api/shopify/product/${handle}`).then(r => r.json())
              )
              
              const products = await Promise.all(productPromises)
              const validProducts = products.filter(p => p && !p.error)
              
              console.log('Fetched Shopify products:', validProducts)
              
              if (validProducts.length > 0) {
                onProductsReceivedRef.current?.({ 
                  products: validProducts,
                  currency: 'USD' // Shopify uses store currency
                })
              }
              
              return `Displayed ${validProducts.length} product(s) to user successfully.`
            } catch (error) {
              console.error('Error fetching Shopify products:', error)
              return 'Error displaying products.'
            }
          },
          
          navigate_to_product: async ({ product_handle }) => {
            console.log('Navigating to product:', product_handle)
            
            if (!product_handle) {
              console.warn('No product_handle provided')
              return 'No product specified.'
            }
            
            // Navigate to Shopify product pages
            const productUrl = `https://green-dot-7952.myshopify.com/products/${product_handle}` 
            window.open(productUrl, '_blank')
            
            return `Opened ${product_handle} product page.` 
          },
          
          navigate_to_category: async ({ category }) => {
            console.log('Navigating to category:', category)
            
            if (!category) {
              console.warn('No category provided')
              return 'No category specified.'
            }
            
            // Navigate to Shopify collection page
            const categoryUrl = `https://green-dot-7952.myshopify.com/collections/${category}` 
            window.open(categoryUrl, '_blank')
            
            return `Opened ${category} category page.` 
          },
          
          navigate_to_cart: async () => {
            console.log('Navigating to cart')
            
            // Navigate to Shopify cart
            const cartUrl = 'https://green-dot-7952.myshopify.com/cart'
            window.open(cartUrl, '_blank')
            
            return 'Opened shopping cart.'
          },
        },
      }

      // Fetch a fresh signed URL from our backend
      // If agentId is provided (embed mode), pass it as a query parameter
      const signedUrlEndpoint = agentId 
        ? `/api/signed-url-embed?agentId=${encodeURIComponent(agentId)}` 
        : '/api/signed-url'
      
      const urlRes = await fetch(signedUrlEndpoint)
      if (!urlRes.ok) {
        throw new Error(`Failed to get signed URL: ${urlRes.status}`)
      }
      const { signedUrl } = await urlRes.json()
      config.signedUrl = signedUrl
      config.connectionType = 'websocket'

      if (textOnly) {
        config.overrides = { conversation: { textOnly: true } }
      }

      conversationRef.current = await Conversation.startSession(config)
      setMode(textOnly ? 'text' : 'voice')
    } catch (err) {
      console.error('Failed to start session:', err)
      setStatus('disconnected')
    }
  }, [agentId])

  const endSession = useCallback(async () => {
    if (conversationRef.current) {
      try { await conversationRef.current.endSession() } catch {}
      conversationRef.current = null
    }
    setStatus('disconnected')
    setIsSpeaking(false)
  }, [])

  const sendUserMessage = useCallback((text) => {
    const c = conversationRef.current
    if (c && typeof c.sendUserMessage === 'function') {
      c.sendUserMessage(text)
      return true
    }
    return false
  }, [])

  const sendUserActivity = useCallback(() => {
    const c = conversationRef.current
    if (c && typeof c.sendUserActivity === 'function') c.sendUserActivity()
  }, [])

  return {
    status,
    mode,
    isSpeaking,
    isConnected: status === 'connected',
    startSession,
    endSession,
    sendUserMessage,
    sendUserActivity,
  }
}