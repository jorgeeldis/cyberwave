from api.models import MenuItem

MenuItem.objects.all().delete()

items = [
    # Burgers
    {
        'section': 'Burgers',
        'name': 'Neon Classic Burger',
        'description': 'A timeless smash patty with neon-cured pickles, cyan aioli, and a brioche bun glazed with UV reactive sauce.',
        'price': '9.99',
        'image_url': '/menuitems/1.png',
    },
    {
        'section': 'Burgers',
        'name': 'Cyberstack Double',
        'description': 'Two stacked wagyu patties, glitch-cut cheddar slices, grilled onions, and signature cyberstack sauce.',
        'price': '13.49',
        'image_url': '/menuitems/2.png',
    },
    {
        'section': 'Burgers',
        'name': 'Quantum Bacon Melt',
        'description': 'Crispy quantum-smoked bacon, pepper jack melt, jalapeno relish, and chipotle drizzle on a toasted sesame bun.',
        'price': '12.99',
        'image_url': '/menuitems/3.png',
    },
    {
        'section': 'Burgers',
        'name': 'Inferno AI Burger',
        'description': 'Ghost pepper patty, sriracha-infused AI sauce, habanero slaw, and a black charcoal bun for maximum heat output.',
        'price': '11.99',
        'image_url': '/menuitems/4.png',
    },
    {
        'section': 'Burgers',
        'name': 'Glitched Chicken Burger',
        'description': 'Crispy fried chicken fillet with a corrupted data texture, pickle chips, and neon ranch on a brioche bun.',
        'price': '10.99',
        'image_url': '/menuitems/5.png',
    },

    # Extras
    {
        'section': 'Extras',
        'name': 'Hyper Fries',
        'description': 'Thin-cut fries seasoned with the Hyper Spice Blend. Crispy, electric, and dangerously addictive.',
        'price': '3.99',
        'image_url': '/menuitems/6.png',
    },
    {
        'section': 'Extras',
        'name': 'Loaded Neon Fries',
        'description': 'Thick-cut fries loaded with cyan cheese sauce, bacon bits, pickled jalapenos, and sour cream.',
        'price': '5.99',
        'image_url': '/menuitems/7.png',
    },
    {
        'section': 'Extras',
        'name': 'Onion Rings',
        'description': 'Beer-battered onion rings with a plasma dipping sauce. Crispy outside, melt-in-your-mouth inside.',
        'price': '4.49',
        'image_url': '/menuitems/8.png',
    },
    {
        'section': 'Extras',
        'name': 'Plasma Coleslaw',
        'description': 'Shredded cabbage and carrot tossed in a tangy plasma vinaigrette with a hint of neon sweetness.',
        'price': '2.99',
        'image_url': '/menuitems/9.png',
    },

    # Beverages
    {
        'section': 'Beverages',
        'name': 'Synth Cola',
        'description': 'A sparkling cola infused with a synthetic citrus burst. The classic, reimagined for the grid.',
        'price': '2.49',
        'image_url': '/menuitems/10.png',
    },
    {
        'section': 'Beverages',
        'name': 'Pixel Lemonade',
        'description': 'Fresh-squeezed lemonade with pixel-perfect sweetness and a cyan butterfly pea flower gradient.',
        'price': '3.49',
        'image_url': '/menuitems/11.png',
    },
    {
        'section': 'Beverages',
        'name': 'Cyber Energy Drink',
        'description': 'A proprietary blend of taurine, B-vitamins, and glitch-grade caffeine. Override your fatigue threshold.',
        'price': '3.99',
        'image_url': '/menuitems/12.png',
    },
    {
        'section': 'Beverages',
        'name': 'Neon Milkshake',
        'description': 'A thick vanilla milkshake tinted with neon blue spirulina and topped with chrome whipped cream.',
        'price': '4.99',
        'image_url': '/menuitems/13.png',
    },

    # Desserts
    {
        'section': 'Desserts',
        'name': 'Hologram Sundae',
        'description': 'Vanilla ice cream with holographic edible glitter, caramel drizzle, and a wafer sword garnish.',
        'price': '5.49',
        'image_url': '/menuitems/14.png',
    },
    {
        'section': 'Desserts',
        'name': 'Quantum Brownie',
        'description': 'A dense fudge brownie with quantum chocolate chunks served warm with a scoop of ice cream.',
        'price': '4.99',
        'image_url': '/menuitems/15.png',
    },
    {
        'section': 'Desserts',
        'name': 'Cyber Donut Stack',
        'description': 'Three mini donuts glazed in cyan, magenta, and black with holographic sprinkles.',
        'price': '4.49',
        'image_url': '/menuitems/16.png',
    },
    {
        'section': 'Desserts',
        'name': 'Synthwave Cheesecake',
        'description': 'New York style cheesecake with a gradient purple-to-cyan synthwave jelly topping.',
        'price': '5.99',
        'image_url': '/menuitems/17.png',
    },

    # Combos
    {
        'section': 'Combos',
        'name': 'Cyber Combo Alpha',
        'description': 'Neon Classic Burger + Hyper Fries + Synth Cola. The entry-level loadout.',
        'price': '14.99',
        'image_url': '/menuitems/18.png',
    },
    {
        'section': 'Combos',
        'name': 'Glitch Combo Lite',
        'description': 'Glitched Chicken Burger + Onion Rings + Pixel Lemonade. Lightweight and lethal.',
        'price': '15.49',
        'image_url': '/menuitems/19.png',
    },
    {
        'section': 'Combos',
        'name': 'Inferno Combo Pack',
        'description': 'Inferno AI Burger + Loaded Neon Fries + Cyber Energy Drink. Maximum heat protocol.',
        'price': '17.99',
        'image_url': '/menuitems/20.png',
    },
    {
        'section': 'Combos',
        'name': 'Neon Combo Beta',
        'description': 'Cyberstack Double + Hyper Fries + Neon Milkshake. Full-stack satisfaction.',
        'price': '18.99',
        'image_url': '/menuitems/21.png',
    },
    {
        'section': 'Combos',
        'name': 'Quantum Combo X',
        'description': 'Quantum Bacon Melt + Loaded Neon Fries + Cyber Energy Drink + Quantum Brownie. The full mission.',
        'price': '22.99',
        'image_url': '/menuitems/22.png',
    },

    # Promos
    {
        'section': 'Promos',
        'name': 'Cyber Starter Pack',
        'description': 'Two Neon Classic Burgers + two Hyper Fries + two Synth Colas. Boot up together.',
        'price': '24.99',
        'image_url': '/menuitems/23.png',
    },
    {
        'section': 'Promos',
        'name': 'Glitch Hour Deal',
        'description': 'Any burger + Onion Rings + Pixel Lemonade at a corrupted price. Available all day.',
        'price': '11.99',
        'image_url': '/menuitems/24.png',
    },
    {
        'section': 'Promos',
        'name': 'Holo Weekend Bundle',
        'description': 'Four burgers of your choice + four Hyper Fries + four Synth Colas. Weekend grid party.',
        'price': '44.99',
        'image_url': '/menuitems/25.png',
    },
    {
        'section': 'Promos',
        'name': 'Neon Night Promo',
        'description': 'Cyberstack Double + Loaded Neon Fries + Neon Milkshake + Hologram Sundae. After-hours special.',
        'price': '27.99',
        'image_url': '/menuitems/26.png',
    },
    {
        'section': 'Promos',
        'name': 'Quantum Duo Special',
        'description': 'Two Quantum Bacon Melts + two Plasma Coleslaws + two Cyber Energy Drinks.',
        'price': '29.99',
        'image_url': '/menuitems/27.png',
    },
]

created = MenuItem.objects.bulk_create([MenuItem(**item) for item in items])
print(f"Seeded {len(created)} menu items.")
