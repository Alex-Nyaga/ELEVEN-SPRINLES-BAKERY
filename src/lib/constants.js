// Comprehensive bakery vocabularies for dropdowns.
// "Other…" is handled by SelectOther (type your own, for the session only).

// Grouped ingredients - logical, full, easy to scan.
export const INGREDIENT_GROUPS = [
  { label: 'Flours & grains', items: [
    'Bread flour', 'Cake flour', 'All-purpose flour', 'Wheat flour', 'Whole wheat flour',
    'Rye flour', 'Corn flour', 'Rice flour', 'Oats', 'Semolina', 'Couscous', 'Starch', 'Corn starch',
  ]},
  { label: 'Sugars & sweeteners', items: [
    'Sugar', 'Brown sugar', 'Icing sugar', 'Powdered sugar', 'Honey', 'Golden syrup',
    'Corn syrup', 'Maple syrup', 'Molasses', 'Jaggery',
  ]},
  { label: 'Dairy & eggs', items: [
    'Eggs', 'Milk', 'Powdered milk', 'Evaporated milk', 'Condensed milk', 'Fresh cream',
    'Whipping cream', 'Sour cream', 'Butter', 'Margarine', 'Cheese', 'Cream cheese',
    'Mascarpone', 'Yogurt',
  ]},
  { label: 'Fats & oils', items: [
    'Cooking oil', 'Vegetable oil', 'Sunflower oil', 'Olive oil', 'Coconut oil',
    'Shortening', 'Lard',
  ]},
  { label: 'Leavening & additives', items: [
    'Yeast', 'Instant yeast', 'Baking powder', 'Baking soda', 'Salt', 'Cream of tartar',
    'Gelatin', 'Agar', 'Citric acid', 'Preservatives',
  ]},
  { label: 'Flavourings & colours', items: [
    'Vanilla essence', 'Vanilla extract', 'Almond extract', 'Lemon extract', 'Orange extract',
    'Food coloring', 'Gel color', 'Paste color', 'Flavouring', 'Essence',
  ]},
  { label: 'Chocolate & cocoa', items: [
    'Chocolate', 'Dark chocolate', 'Milk chocolate', 'White chocolate', 'Cocoa powder',
    'Chocolate chips', 'Chocolate ganache', 'Cocoa butter',
  ]},
  { label: 'Nuts, fruits & fillings', items: [
    'Almonds', 'Cashews', 'Walnuts', 'Pecans', 'Hazelnuts', 'Peanuts', 'Raisins', 'Sultanas',
    'Dates', 'Cherries', 'Strawberries', 'Blueberries', 'Bananas', 'Apples', 'Mango',
    'Pineapple', 'Coconut', 'Desiccated coconut', 'Jam', 'Jelly', 'Marmalade',
    'Peanut butter', 'Chocolate spread', 'Custard', 'Cream filling', 'Buttercream',
  ]},
  { label: 'Decorations & toppings', items: [
    'Sprinkles', 'Hundreds and thousands', 'Sugar pearls', 'Fondant', 'Gum paste',
    'Food glitter', 'Cake toppers', 'Candles', 'Chocolate shavings',
  ]},
  { label: 'Drinks & liquids', items: [
    'Water', 'Juice', 'Coffee', 'Tea', 'Soda', 'Syrup',
  ]},
  { label: 'Savoury & spices', items: [
    'Ham', 'Bacon', 'Sausage', 'Onion', 'Garlic', 'Herbs', 'Spices', 'Curry powder',
    'Cinnamon', 'Nutmeg', 'Vanilla pod',
  ]},
]

// Flat list (for simple selects)
export const UNITS = [
  'kg', 'g', 'mg', 'L', 'ml', 'pcs', 'dozen', 'loaf', 'slice', 'pack', 'packet',
  'sachet', 'bag', 'box', 'carton', 'crate', 'tray', 'bottle', 'jar', 'can', 'tin',
  'tub', 'roll', 'bunch', 'bar', 'cube', 'block',
]

export const PRODUCT_CATEGORIES = [
  'Bread', 'White bread', 'Brown bread', 'Sourdough', 'Baguette', 'Bun', 'Burger bun',
  'Hot dog bun', 'Cake', 'Sponge cake', 'Vanilla cake', 'Chocolate cake', 'Fruit cake',
  'Cheesecake', 'Cupcake', 'Muffin', 'Pastry', 'Croissant', 'Danish', 'Pie', 'Tart',
  'Quiche', 'Scone', 'Cookie', 'Biscuit', 'Brownie', 'Donut', 'Doughnut', 'Pretzel',
  'Waffle', 'Pancake', 'Crepe', 'Cake pop', 'Macaron', 'Drink', 'Juice', 'Smoothie',
  'Coffee', 'Tea', 'Milkshake', 'Soda', 'Custom cake', 'Wedding cake', 'Birthday cake',
]

export const EXPENSE_CATEGORIES = [
  'Rent', 'Salaries & wages', 'Electricity', 'Water', 'Gas', 'Fuel & transport',
  'Delivery', 'Packaging', 'Equipment', 'Oven maintenance', 'Repairs', 'Cleaning & hygiene',
  'Pest control', 'Waste disposal', 'Marketing & advertising', 'Website & social media',
  'Licenses & permits', 'Insurance', 'Bank charges', 'Loan repayment', 'Interest',
  'Mobile & airtime', 'Internet', 'Software subscriptions', 'Decor & display', 'Uniforms',
  'Training', 'Security', 'Miscellaneous',
]

export const PAYMENT_METHODS = [
  'Cash', 'M-Pesa', 'Airtel Money', 'Bank transfer', 'Card', 'Cheque', 'Credit',
]