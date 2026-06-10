# Yanımda Release Checklist

## Technical Gate

- Run `npm run release:check` and confirm Expo Doctor plus iOS, Android and web exports pass.
- Build store binaries with `eas build --platform ios --profile production` and `eas build --platform android --profile production`.
- Submit with `eas submit --platform ios --profile production` and `eas submit --platform android --profile production`.
- Confirm `app.json` bundle identifiers are owned by the developer accounts:
  - iOS: `com.yanimda.app`
  - Android: `com.yanimda.app`
- Increment `version`, `ios.buildNumber` and `android.versionCode` for every release.

## Backend Gate

- Set `EXPO_PUBLIC_APP_ENV=production`.
- Set `EXPO_PUBLIC_API_URL` to the production HTTPS API.
- Confirm the API supports events, rooms, stories, messages, moderation reports and blocking.
- Do not submit with only mock/demo data unless the review account can use all core flows.

## Store Policy Gate

- Publish privacy policy, terms of use and community guidelines to public HTTPS URLs.
- Add those URLs to App Store Connect and Google Play Console.
- Provide reviewer credentials if login/auth is required.
- Make sure report/block/safety flows are reachable from profile and chat screens.
- Make sure account deletion requests are reachable from Profile > Account & Privacy and are processed by the production backend.
- Fill Google Play Data Safety and Apple privacy nutrition labels according to the live backend.

## Store Assets

- App icon: `assets/icon.png` is 1024x1024.
- Adaptive icon assets are configured under `assets/`.
- Prepare App Store and Play Store screenshots for phone sizes after final UI testing.
- Use the text drafts in `docs/store/`.

## Manual QA

- Install production builds on a real iPhone and Android device.
- Test onboarding, location selection, event discovery, event creation, joining, chats, stories, safety center and language switching.
- Test poor network/no backend behavior.
- Confirm no development URL, localhost URL or placeholder copy appears in production.
