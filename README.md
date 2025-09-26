# Sijil Mobile App

A React Native mobile application for the Sijil Accounting System, providing the same functionality as the web frontend with a native mobile experience.

## Features

- **Authentication** - Secure login with JWT tokens
- **Dashboard** - Interactive charts and real-time statistics
- **Customer Outstanding** - View outstanding amounts with search and PDF download
- **Customer Management** - View and manage customers
- **Sales Management** - View sales with status indicators
- **Dark/Light Theme** - Theme switching with persistence
- **Pull-to-Refresh** - Refresh data by pulling down
- **Search Functionality** - Search across different screens
- **Error Handling** - Flash messages for user feedback
- **Responsive Design** - Works on all screen sizes
- **Native Navigation** - Smooth drawer navigation

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Expo CLI (`npm install -g @expo/cli`)
- iOS Simulator (for iOS development) or Android Studio (for Android development)

## Installation

1. **Clone the repository and navigate to the mobile app directory:**
   ```bash
   cd sijil-mobile
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure the backend URL:**
   Edit `src/services/api.ts` and update the `API_BASE_URL` to point to your backend server:
   ```typescript
   const API_BASE_URL = 'http://your-backend-url:8000/api';
   ```

4. **Start the development server:**
   ```bash
   npm start
   ```

## Running the App

### iOS
```bash
npm run ios
```

### Android
```bash
npm run android
```

### Web (for testing)
```bash
npm run web
```

## Project Structure

```
src/
├── components/          # Reusable UI components
│   └── DrawerContent.tsx
├── contexts/           # React Context providers
│   ├── AuthContext.tsx
│   └── ThemeContext.tsx
├── navigation/         # Navigation configuration
│   └── AppNavigator.tsx
├── screens/           # Screen components
│   ├── LoginScreen.tsx
│   ├── DashboardScreen.tsx
│   ├── CustomersScreen.tsx
│   ├── SalesScreen.tsx
│   └── CustomerOutstandingScreen.tsx
├── services/          # API services
│   └── api.ts
└── theme.ts          # Theme configuration
```

## Key Technologies

- **React Native** - Cross-platform mobile development
- **Expo** - Development platform and tools
- **React Navigation** - Navigation library
- **React Native Paper** - Material Design components
- **Axios** - HTTP client for API calls
- **AsyncStorage** - Local data persistence
- **React Native Chart Kit** - Charts and graphs
- **Expo Linear Gradient** - Gradient backgrounds
- **React Native Flash Message** - Toast notifications

## Configuration

### Backend Connection
Make sure your backend server is running and accessible. Update the `API_BASE_URL` in `src/services/api.ts` to match your backend URL.

### Environment Variables
For production, consider using environment variables for sensitive configuration like API URLs.

## Building for Production

### iOS
```bash
expo build:ios
```

### Android
```bash
expo build:android
```

## Troubleshooting

### Common Issues

1. **Metro bundler issues**: Clear cache with `expo start -c`
2. **iOS simulator not found**: Install Xcode and iOS Simulator
3. **Android emulator not found**: Install Android Studio and create an AVD
4. **Network errors**: Ensure backend is running and accessible

### Dependencies Issues
If you encounter dependency conflicts:
```bash
rm -rf node_modules package-lock.json
npm install
```

## Contributing

1. Follow the existing code style
2. Test on both iOS and Android
3. Ensure all features work with the backend API
4. Update documentation as needed

## License

This project is part of the Sijil Accounting System.
