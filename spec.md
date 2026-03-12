# Hamder Bazar

## Current State
New project, no existing code.

## Requested Changes (Diff)

### Add
- Authentication via mobile number or Google (handled via authorization component)
- Home page with search bar and category filters (Mobile, Bike, Clothes, Electronics, Furniture)
- Sell Product page: upload photo, name, price, description, location, phone number
- Product listing page: grid/card view with image, price, location
- Product detail page: full details, call seller button, chat seller button
- User profile page: name, posted products, edit profile
- Admin panel: view/manage all products (approve, delete)
- Ad banner placeholders for monetization

### Modify
N/A

### Remove
N/A

## Implementation Plan
1. Backend: User profiles, product listings (CRUD), categories, admin role management, blob storage for images
2. Frontend: Auth flow, Home, Listings, Product Detail, Sell, Profile, Admin pages
3. Blob storage for product photos
4. Authorization with role-based access (admin/user)
5. Green/white marketplace design theme
