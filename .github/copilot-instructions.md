# AI Coding Agent Instructions for TeamSync

## Project Overview
TeamSync is a React Native application with backend API integrations. It is designed to manage teams, projects, and leads efficiently. The project structure includes separate directories for Android and iOS configurations, API endpoints, reusable components, and hooks.

## Key Architectural Patterns
1. **Component-Based Architecture**:
   - Components are organized by feature (e.g., `Leads`, `Users`, `Profile`).
   - Shared components are located in `components/` and `app/components/`.

2. **State Management**:
   - Redux is used for global state management.
   - Slices are defined in `store/slices/` (e.g., `leadListSlice.js`, `userSlice.js`).

3. **API Integration**:
   - API calls are centralized in `api/`.
   - `baseQuery.js` defines the base configuration for API requests.

4. **Platform-Specific Code**:
   - Android and iOS configurations are in `android/` and `ios/` respectively.

## Developer Workflows
### Building and Running the App
- **Android**:
  ```bash
  cd android
  ./gradlew assembleDebug
  ```
- **iOS**:
  ```bash
  cd ios
  pod install
  xcodebuild -workspace PhoneSync.xcworkspace -scheme PhoneSync -sdk iphonesimulator
  ```
- **Expo**:
  ```bash
  expo start
  ```

### Testing
- Unit tests are not explicitly defined in the current structure. Add tests in `__tests__/` directories.

### Debugging
- Use React Native Debugger for state inspection.
- For API debugging, use tools like Postman or the `console.log` statements in `api/` files.

## Project-Specific Conventions
1. **File Naming**:
   - Use camelCase for JavaScript files (e.g., `useLogout.js`).
   - Use PascalCase for components (e.g., `CustomTextInput.js`).

2. **Styling**:
   - Styles are defined in `style.js` files within feature directories.
   - Shared styles are in `app/styles/`.

3. **Hooks**:
   - Custom hooks are in `hooks/` directories (e.g., `useMonitorCalllogs.js`).

4. **Navigation**:
   - Navigation is managed in `navigation/AppNavigator.js`.

## Integration Points
- **API Endpoints**:
  - Defined in `api/`.
  - Example: `loginApi.js` handles login-related requests.

- **State Management**:
  - Example: `store/slices/leadsSlice.js` manages lead-related state.

- **Platform-Specific Configurations**:
  - Android: `android/app/build.gradle`.
  - iOS: `ios/PhoneSync.xcodeproj`.

## External Dependencies
- React Native
- Redux
- Expo
- Axios (for API calls)

## Examples
### Adding a New API Endpoint
1. Create a new file in `api/` (e.g., `newEndpoint.js`).
2. Define the endpoint:
   ```javascript
   import baseQuery from './baseQuery';

   export const fetchData = async () => {
     return await baseQuery('/new-endpoint');
   };
   ```

### Adding a New Redux Slice
1. Create a new file in `store/slices/` (e.g., `newSlice.js`).
2. Define the slice:
   ```javascript
   import { createSlice } from '@reduxjs/toolkit';

   const newSlice = createSlice({
     name: 'newFeature',
     initialState: {},
     reducers: {
       setData: (state, action) => {
         state.data = action.payload;
       },
     },
   });

   export const { setData } = newSlice.actions;
   export default newSlice.reducer;
   ```

## Notes
- Follow the existing folder structure and naming conventions.
- Document any new patterns or workflows in this file.