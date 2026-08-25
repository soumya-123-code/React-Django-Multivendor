export const GROUPS = [
  { title: 'Dashboard', items: [['/', 'Dashboard']] },
  { title: 'Accounts', items: [
    ['/r/bank-accounts', 'Bank Accounts'],
    ['/r/profiles', 'Profiles'],
    ['/r/vendor-social', 'Social Links'],
  ]},
  { title: 'Users & Access', items: [
    ['/r/users', 'Users'],
    ['/r/groups', 'Groups'],
  ]},
  { title: 'Catalog', items: [
    ['/r/products', 'Products'],
    ['/r/ratings', 'Product Ratings'],
    { title: 'Categories', children: [
      ['/r/super-categories', 'Super Category'],
      ['/r/main-categories', 'Main Category'],
      ['/r/sub-categories', 'Sub Category'],
      ['/r/mini-categories', 'Mini Category'],
    ]},
  ]},
  { title: 'Orders', items: [
    ['/r/orders', 'Orders'],
    ['/r/vendor-orders', 'Order Suppliers'],
    ['/r/payments', 'Payments'],
    ['/r/coupons', 'Coupons'],
  ]},
  { title: 'Vendors', items: [
    ['/r/vendor-payments', 'Vendor Payments'],
  ]},
  { title: 'Homepage', items: [
    ['/r/carousels', 'Carousels'],
    ['/r/head-ads', 'Head Text Ads'],
    ['/r/home-ads-daily', 'Daily Ads'],
    ['/r/home-ads-deal', 'Deal Time Ads'],
    ['/r/home-ads-middle', 'Middle Bar Ads'],
    ['/r/home-ads-sidebar', 'Sidebar Ads'],
    ['/r/home-ads-supplier', 'Supplier Ads'],
    ['/r/hot-deals', 'Hot Deal Ads'],
    ['/r/shop-ads', 'Shop Sidebar Ads'],
    ['/r/vendor-ads', 'Vendor Detail Ads'],
  ]},
  { title: 'Content', items: [
    { title: 'Blog', children: [
      ['/r/posts', 'Posts'],
      ['/r/comments', 'Comments'],
    ]},
    ['/r/pages', 'Pages'],
    ['/r/messages', 'Contact Messages'],
  ]},
  { title: 'Marketing', items: [
    ['/r/newsletters', 'Newsletters'],
  ]},
  { title: 'Reports', items: [
    ['/r/post-reports', 'Post Reports'],
    ['/r/post-views', 'Post Views'],
  ]},
  { title: 'Currency', items: [
    ['/r/currencies', 'Currencies'],
  ]},
  { title: 'Settings', items: [
    ['/r/site-settings', 'Site Settings'],
    ['/r/themes', 'Home Page Theme'],
    ['/r/contact-info', 'Contact Us'],
    ['/r/social-settings', 'Social Links'],
    ['/r/support', 'Support Numbers'],
  ]},
]

function navLinks(items) {
  const out = []
  items.forEach((item) => {
    if (item.children) item.children.forEach((c) => out.push(c))
    else out.push(item)
  })
  return out
}

export const LABELS = Object.fromEntries(GROUPS.flatMap((g) => navLinks(g.items)))
export const API_SLUG = { 'post-views': 'posts', 'post-reports': 'posts' }

export const NAV_ICON = {
  '/': 'fa-chart-pie',
  '/r/bank-accounts': 'fa-landmark',
  '/r/profiles': 'fa-id-card',
  '/r/vendor-social': 'fa-share-alt',
  '/r/users': 'fa-users',
  '/r/groups': 'fa-user-friends',
  '/r/products': 'fa-box',
  '/r/ratings': 'fa-star',
  '/r/super-categories': 'fa-layer-group',
  '/r/main-categories': 'fa-folder-tree',
  '/r/sub-categories': 'fa-folder',
  '/r/mini-categories': 'fa-folder-open',
  '/r/orders': 'fa-shopping-bag',
  '/r/vendor-orders': 'fa-truck-loading',
  '/r/payments': 'fa-credit-card',
  '/r/coupons': 'fa-tags',
  '/r/vendor-payments': 'fa-money-check-alt',
  '/r/carousels': 'fa-images',
  '/r/head-ads': 'fa-bullhorn',
  '/r/home-ads-daily': 'fa-ad',
  '/r/home-ads-deal': 'fa-percent',
  '/r/home-ads-middle': 'fa-ad',
  '/r/home-ads-sidebar': 'fa-ad',
  '/r/home-ads-supplier': 'fa-ad',
  '/r/hot-deals': 'fa-fire',
  '/r/shop-ads': 'fa-ad',
  '/r/vendor-ads': 'fa-ad',
  '/r/posts': 'fa-newspaper',
  '/r/comments': 'fa-comments',
  '/r/pages': 'fa-file-alt',
  '/r/messages': 'fa-envelope',
  '/r/newsletters': 'fa-paper-plane',
  '/r/post-reports': 'fa-flag',
  '/r/post-views': 'fa-eye',
  '/r/currencies': 'fa-coins',
  '/r/site-settings': 'fa-cog',
  '/r/themes': 'fa-palette',
  '/r/contact-info': 'fa-phone-alt',
  '/r/social-settings': 'fa-share-alt',
  '/r/support': 'fa-headset',
  '/r/countries': 'fa-globe-americas',
  '/password': 'fa-key',
}

export const BOTTOM_NAV = [
  ['/', 'Dashboard', 'fa-chart-pie'],
  ['/r/orders', 'Orders', 'fa-shopping-bag'],
  ['/r/products', 'Products', 'fa-box'],
  ['/r/users', 'Users', 'fa-users'],
  ['/r/site-settings', 'Settings', 'fa-cog'],
]

export const ACCOUNT_NAV = [
  ['/password', 'Change Password', 'fa-key'],
]

export function resourceTitle(slug) {
  const path = '/r/' + slug
  for (const g of GROUPS) {
    for (const it of g.items) {
      if (Array.isArray(it) && it[0] === path) return it[1]
      if (it.children) {
        const found = it.children.find((c) => c[0] === path)
        if (found) return found[1]
      }
    }
  }
  return pretty(slug)
}

function pretty(s) {
  return String(s || '')
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
}
