# Database Structure - Separate Collections

## Overview
The application now uses **separate collections** for Socialiser and Dating users within the same MongoDB database.

## Database: `crushify`
- **Collection 1**: `socialisers` - Stores all socialiser users
- **Collection 2**: `datingusers` - Stores all dating users

## Models

### Socialiser Model (`models/Socialiser.js`)
- Collection name: `socialisers`
- Fields:
  - name (required)
  - email (required, unique)
  - password (required)
  - profileCompleted (boolean)
  - profilePicture (string)
  - bio (string, max 500 chars)
  - createdAt, updatedAt

### Dating Model (`models/Dating.js`)
- Collection name: `datingusers`
- Fields:
  - name (required)
  - email (required, unique)
  - password (required)
  - profileCompleted (boolean)
  - profilePicture (string)
  - bio (string, max 500 chars)
  - gender (enum: male, female, trans)
  - occupation (enum: student, working)
  - hobbies (array)
  - introductoryVideo (string)
  - age (number, 18-100)
  - location (string)
  - interests (array)
  - createdAt, updatedAt

## Authentication Flow

1. **Registration**: User selects userType (socialiser/dating) → Creates user in appropriate collection
2. **Login**: User provides email, password, and userType → Searches in appropriate collection
3. **JWT Token**: Includes both `userId` and `userType` for proper routing

## Benefits

- ✅ Complete separation of user data
- ✅ Different schemas for different user types
- ✅ Easier to manage and query each user type separately
- ✅ Better data organization
- ✅ Can have different indexes/constraints per collection

## Migration Notes

If you have existing users in the old `users` collection, you would need to:
1. Export users with `userType: 'socialiser'` → Import to `socialisers` collection
2. Export users with `userType: 'dating'` → Import to `datingusers` collection

The old `User` model is no longer used but kept for reference.



