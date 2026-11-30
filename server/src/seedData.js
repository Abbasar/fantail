export const categories = [
  {
    name: "Outerwear & Coats",
    slug: "outerwear",
    description: "Architectural silhouettes tailored from double-faced wool, technical twill, and structured cotton.",
    image_url: "https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=800&q=80"
  },
  {
    name: "Shirts & Linen",
    slug: "shirts",
    description: "Breathable French linen, poplin tunics, and relaxed camp-collar designs.",
    image_url: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=800&q=80"
  },
  {
    name: "Knitwear & Sweaters",
    slug: "knitwear",
    description: "Pure extrafine Merino, brushed alpaca blends, and minimalist waffle knits.",
    image_url: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=800&q=80"
  },
  {
    name: "Trousers & Bottoms",
    slug: "trousers",
    description: "Pleated wide-leg trousers, relaxed drawstring pants, and raw denim.",
    image_url: "https://images.unsplash.com/photo-1551854838-212c50b4c184?auto=format&fit=crop&w=800&q=80"
  },
  {
    name: "Tees & Essentials",
    slug: "essentials",
    description: "Heavyweight 280 GSM organic cotton tees with ribbed collars and relaxed cuts.",
    image_url: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=800&q=80"
  },
  {
    name: "Accessories & Bags",
    slug: "accessories",
    description: "Vegetable-tanned leather totes, canvas field bags, and brushed wool scarves.",
    image_url: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80"
  }
];

export const products = [
  {
    title: "Double-Breasted Wool Trench Coat",
    slug: "double-breasted-wool-trench-coat",
    category_slug: "outerwear",
    category_name: "Outerwear & Coats",
    price: 245.00,
    original_price: 295.00,
    badge: "BESTSELLER",
    material: "90% Italian Recycled Wool, 10% Cashmere",
    description: "An oversized double-breasted trench featuring clean, unadorned lapels, dropped shoulders, and welt pockets. Unlined for natural drape with bound interior seams.",
    images: [
      "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80"
    ],
    colors: [
      { name: "Oat Oatmeal", hex: "#D6CEBF" },
      { name: "Charcoal Slate", hex: "#2A2E33" },
      { name: "Camel Tan", hex: "#B38B6D" }
    ],
    sizes: ["XS", "S", "M", "L", "XL"],
    stock: 24,
    rating: 4.9,
    reviews_count: 28
  },
  {
    title: "Heavyweight Relaxed Organic Tee",
    slug: "heavyweight-relaxed-organic-tee",
    category_slug: "essentials",
    category_name: "Tees & Essentials",
    price: 48.00,
    original_price: null,
    badge: "ESSENTIAL",
    material: "100% GOTS Certified 280 GSM Organic Cotton",
    description: "Substantial hand-feel with zero translucency. Boxy silhouette with a snug high-rib collar and reinforced flatlock stitching.",
    images: [
      "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=900&q=80"
    ],
    colors: [
      { name: "Chalk White", hex: "#F5F5F0" },
      { name: "Washed Black", hex: "#1A1A1A" },
      { name: "Sage Moss", hex: "#7E8D7B" }
    ],
    sizes: ["S", "M", "L", "XL", "XXL"],
    stock: 85,
    rating: 4.8,
    reviews_count: 64
  },
  {
    title: "Banded Collar French Linen Shirt",
    slug: "banded-collar-french-linen-shirt",
    category_slug: "shirts",
    category_name: "Shirts & Linen",
    price: 88.00,
    original_price: 110.00,
    badge: "NEW",
    material: "100% Normandy Flax Linen (Pre-washed)",
    description: "Relaxed resort cut shirt with a mandarin band collar, mother-of-pearl buttons, and a curved hem. Breathable texture that softens with every wash.",
    images: [
      "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=900&q=80"
    ],
    colors: [
      { name: "Natural Ecru", hex: "#EAE6DF" },
      { name: "Sky Azure", hex: "#B8C7D9" },
      { name: "Olive Slate", hex: "#5C6358" }
    ],
    sizes: ["S", "M", "L", "XL"],
    stock: 40,
    rating: 4.7,
    reviews_count: 19
  },
  {
    title: "Pleated Wide-Leg Wool Trousers",
    slug: "pleated-wide-leg-wool-trousers",
    category_slug: "trousers",
    category_name: "Trousers & Bottoms",
    price: 135.00,
    original_price: null,
    badge: "TAILORED",
    material: "100% Tropical Lightweight Worsted Wool",
    description: "Single deep front pleat creates fluid volume through the leg. Cut with a high rise, side seam slash pockets, and a clean hook-and-bar closure.",
    images: [
      "https://images.unsplash.com/photo-1551854838-212c50b4c184?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=900&q=80"
    ],
    colors: [
      { name: "Deep Charcoal", hex: "#22252A" },
      { name: "Warm Taupe", hex: "#8E8377" }
    ],
    sizes: ["XS", "S", "M", "L"],
    stock: 30,
    rating: 4.9,
    reviews_count: 32
  },
  {
    title: "Chunky Mockneck Ribbed Sweater",
    slug: "chunky-mockneck-ribbed-sweater",
    category_slug: "knitwear",
    category_name: "Knitwear & Sweaters",
    price: 165.00,
    original_price: 190.00,
    badge: "LIMITED",
    material: "100% Sustainable Extrafine Merino Wool (7-Gauge)",
    description: "Knitted in 7-gauge fisherman rib stitch for tactile texture and cozy insulation. Features raglan sleeves and a modest stand collar.",
    images: [
      "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=900&q=80"
    ],
    colors: [
      { name: "Bone White", hex: "#ECE9E1" },
      { name: "Forest Pine", hex: "#23332A" },
      { name: "Espresso", hex: "#32231A" }
    ],
    sizes: ["S", "M", "L", "XL"],
    stock: 18,
    rating: 5.0,
    reviews_count: 15
  },
  {
    title: "Minimalist Structured Overcoat",
    slug: "minimalist-structured-overcoat",
    category_slug: "outerwear",
    category_name: "Outerwear & Coats",
    price: 280.00,
    original_price: null,
    badge: "STUDIO",
    material: "85% Wool, 15% Cashmere with Bemberg Lining",
    description: "Pure architectural simplicity. Single button fastening, concealed placket, and deep internal jet pockets. Designed to layer gracefully over tailored suit jackets or chunky knits.",
    images: [
      "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=900&q=80"
    ],
    colors: [
      { name: "Pitch Black", hex: "#111111" },
      { name: "Slate Grey", hex: "#4A525A" }
    ],
    sizes: ["S", "M", "L", "XL"],
    stock: 14,
    rating: 4.8,
    reviews_count: 11
  },
  {
    title: "Vegetable Tanned Leather Weekender Bag",
    slug: "vegetable-tanned-leather-weekender-bag",
    category_slug: "accessories",
    category_name: "Accessories & Bags",
    price: 210.00,
    original_price: 250.00,
    badge: "CRAFT",
    material: "Full-Grain Italian Tuscan Leather & Brass Hardware",
    description: "Handcrafted unlined minimalist travel bag that patinas with beauty over time. Features YKK Excella zippers, reinforced handles, and an adjustable shoulder strap.",
    images: [
      "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80"
    ],
    colors: [
      { name: "Sienna Cognac", hex: "#6E3821" },
      { name: "Obsidian Black", hex: "#171717" }
    ],
    sizes: ["One Size"],
    stock: 22,
    rating: 4.9,
    reviews_count: 24
  },
  {
    title: "Relaxed Drawstring Linen Trousers",
    slug: "relaxed-drawstring-linen-trousers",
    category_slug: "trousers",
    category_name: "Trousers & Bottoms",
    price: 95.00,
    original_price: null,
    badge: "POPULAR",
    material: "100% Pre-washed European Flax",
    description: "An elasticated waistband with internal woven cotton drawstring. Straight leg with a clean cuff, casual yet effortlessly sophisticated for warm climates.",
    images: [
      "https://images.unsplash.com/photo-1506630448388-4e683c67ddb0?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1516826957135-700dedea698c?auto=format&fit=crop&w=900&q=80"
    ],
    colors: [
      { name: "Sand Dune", hex: "#D9D2C5" },
      { name: "Navy Indigo", hex: "#1C2833" }
    ],
    sizes: ["S", "M", "L", "XL"],
    stock: 35,
    rating: 4.6,
    reviews_count: 14
  },
  {
    title: "Brushed Alpaca V-Neck Cardigan",
    slug: "brushed-alpaca-v-neck-cardigan",
    category_slug: "knitwear",
    category_name: "Knitwear & Sweaters",
    price: 155.00,
    original_price: 180.00,
    badge: "NEW",
    material: "60% Baby Alpaca, 30% Polyamide, 10% Wool",
    description: "Ultra-soft brushed cardigan with genuine horn buttons and dropped shoulders. Feathery lightweight yet exceptionally warm.",
    images: [
      "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=900&q=80"
    ],
    colors: [
      { name: "Heather Grey", hex: "#9E9E9E" },
      { name: "Soft Cream", hex: "#F5F2EB" }
    ],
    sizes: ["S", "M", "L"],
    stock: 16,
    rating: 4.9,
    reviews_count: 12
  },
  {
    title: "Boxy Japanese Denim Overshirt",
    slug: "boxy-japanese-denim-overshirt",
    category_slug: "shirts",
    category_name: "Shirts & Linen",
    price: 120.00,
    original_price: null,
    badge: "LIMITED",
    material: "12 oz Kuroki Mill Selvedge Denim",
    description: "Unwashed raw indigo denim jacket-shirt with oversized chest patch pockets and matte metal snap buttons. Stiff at first, breaking in gracefully.",
    images: [
      "https://images.unsplash.com/photo-1578587018452-892bacefd3f2?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=80"
    ],
    colors: [
      { name: "Raw Indigo", hex: "#1A2536" },
      { name: "Washed Stonewash", hex: "#6C829B" }
    ],
    sizes: ["S", "M", "L", "XL"],
    stock: 20,
    rating: 4.8,
    reviews_count: 22
  },
  {
    title: "Tailored Minimalist Chino Trousers",
    slug: "tailored-minimalist-chino-trousers",
    category_slug: "trousers",
    category_name: "Trousers & Bottoms",
    price: 110.00,
    original_price: 130.00,
    badge: "ESSENTIAL",
    material: "98% Organic Pima Cotton Twill, 2% Elastane",
    description: "Mid-rise, straight leg fit with minimal tonal stitching. Features concealed coin pocket and interior waistband curtain.",
    images: [
      "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1551854838-212c50b4c184?auto=format&fit=crop&w=900&q=80"
    ],
    colors: [
      { name: "Khaki Stone", hex: "#C2B280" },
      { name: "Olive Moss", hex: "#4E5743" },
      { name: "Midnight Navy", hex: "#161E2E" }
    ],
    sizes: ["30", "32", "34", "36"],
    stock: 45,
    rating: 4.7,
    reviews_count: 29
  },
  {
    title: "Heavy Loopback French Terry Crewneck",
    slug: "heavy-loopback-french-terry-crewneck",
    category_slug: "essentials",
    category_name: "Tees & Essentials",
    price: 75.00,
    original_price: null,
    badge: "STAPLE",
    material: "420 GSM Organic Combed French Terry Cotton",
    description: "Constructed with vintage flatlock seams and thick 2x2 ribbed side gussets for free movement. Dense, luxurious weight.",
    images: [
      "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=900&q=80"
    ],
    colors: [
      { name: "Mélange Grey", hex: "#D3D3D3" },
      { name: "Pitch Black", hex: "#101010" }
    ],
    sizes: ["S", "M", "L", "XL"],
    stock: 50,
    rating: 4.9,
    reviews_count: 41
  }
];

export const reviews = [
  {
    product_id: 1,
    user_name: "Tanvir Rahman",
    rating: 5,
    comment: "The drape and wool quality are exceptional. Feels like an Armani or Loro Piana coat at a fraction of the price. The minimalist cut is flawless."
  },
  {
    product_id: 1,
    user_name: "Elena Rostova",
    rating: 5,
    comment: "Clean lines, heavy drape, beautiful unlined seams. Got so many compliments in Copenhagen."
  },
  {
    product_id: 2,
    user_name: "Ayman S.",
    rating: 5,
    comment: "Hands down the best 280 GSM t-shirt I've ever owned. The collar stays crisp even after 10 washes."
  },
  {
    product_id: 3,
    user_name: "Marcus Lind",
    rating: 4,
    comment: "Very breathable linen with a premium natural texture. Highly recommended for hot humid weather."
  }
];
