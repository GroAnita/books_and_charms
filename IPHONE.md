# The game on an iPhone

Capacitor wraps the finished game in an iPhone app, so there is still only one game to work on.
The Xcode project is in `ios/`, and its settings are in `capacitor.config.json`.

## Run it

1. Run `npm run iphone`. It builds the game, copies it into the app and opens Xcode.
2. Choose a phone at the top of the Xcode window, and press the play button.

Run it again after every change, as the app has its own copy of the game.

### On a real phone

1. Connect the phone with a cable, and tap Trust on it.
2. In Xcode, choose App in the list to the left, then Signing & Capabilities, and pick your team.
3. Choose the phone at the top, and press play. The first time, the phone asks you to turn on
   Developer Mode in Settings, under Privacy & Security.

The app has a save of its own, so it does not share progress with the browser. Deleting the app
deletes the save. The `?archives` shortcuts only work in the browser.

## Tested in the simulator

On the outer screen of an iPhone Duo with iOS 27.1:

- [x] Courtyard, board, room and popups fit, and follow a finger
- [x] Tapping, dragging and merging
- [x] The save is still there after the app is closed
- [x] The archives, with everything moving, at about 60 pictures a second

On an iPhone 13 Pro Max, it plays well. The background reaches the top and the bottom, and
`src/scenes/screen.ts` keeps everything else clear of the notch.

## Still to do

- [ ] A real phone: smoothness, warmth, battery, and whether text and pieces are large enough
- [ ] An ordinary iPhone in the simulator. It needs another download in Xcode, under Settings,
      Components
- [ ] The large, inner screen of the iPhone Duo, and an iPad
- [x] An app icon and a start picture. The icon is `art/ui/app-icon.png`: the celestial logo on a
      night sky, as Apple allows no transparency. The start picture is the bookshop logo
- [ ] Decide the app’s ID before it goes to the App Store. It is `com.chaptersandcharms.game` for
      now, and cannot be changed after that
