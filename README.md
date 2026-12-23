# Myo Teleprompter

Free teleprompter. Paste a script, read it over the camera, and record video in the browser — on desktop or phone.

No account. No server. Video stays on your device.

## Use

1. Open the site (HTTPS or `localhost`). The app starts in Bangla with the dark theme. Use **বাংলা / EN** to switch language, and the sun/moon button to switch theme.
2. Paste or type your script.
3. Tap **শুরু করুন** / **Start** and allow camera + microphone.
4. Use the camera button to turn the camera on or off, and the switch button to change cameras.
5. Tap **রেকর্ড শুরু** / **Start recording**. The text and video start together. Tap again to stop.
6. Preview and save the video. On phones, Save may open the share sheet.

On a phone, use **Add to Home Screen** for an app-like window.

## Run locally

Camera access needs a local server (opening the HTML file directly will not work).

```bash
npx --yes serve .
```

Then open the URL it prints, usually `http://localhost:3000`.

Python also works:

```bash
python -m http.server 8080
```

## Host for free

This is a static site. Upload the folder to GitHub Pages, Cloudflare Pages, Netlify, or any static host.

GitHub Pages: push this repo, then enable Pages from the `main` branch root.

## Browser notes

- Chrome, Edge, and Safari (recent) work best.
- Videos save as a regular **MP4** file that phone editors can open. Older browsers may save WebM.
- Recording needs HTTPS, except on `localhost`.
