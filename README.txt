COURTSCOPE    |    One dribble. One make.

START HERE

Extract the ZIP first. Double-click CourtScope.html in the extracted folder.
Use a recent version of Microsoft Edge or Google Chrome. Keep the other files
beside CourtScope.html. No installation, server, login or API key is required.

POST ON LINKEDIN

Use Download MP4 or pick CourtScope-LinkedIn.mp4 from this folder.
Select Copy LinkedIn post or open LinkedIn.txt. In LinkedIn, start a post,
attach the MP4, paste or personalize the caption and preview the result.
The 18.5-second vertical highlight includes frame close-ups and is silent.
It is a prepared edit of the featured shot. It does not render new uploads.

SHOT STUDY

The complete featured clip (Jumper.mp4) is 22.88 seconds, 720 x 1280,
60 fps. Click the video to play or pause. Use the arrows to step one frame.
Loop shot repeats the lift through the net. Click a thumbnail to jump:
  Dribble     frame  64    1.07 s
  Release     frame 358    5.97 s    first visible separation
  Rim entry   frame 490    8.17 s    ball at the rim
The timeline starts at frame 0. Some adjacent frames repeat. The interval
of 132 frames (2.20 s) is playback time. No real-world speed is inferred.
Motion markers use hand-reviewed positions and linear interpolation. The
chart shows the ball's vertical position in the image, not physical height.
The trace skips occlusions and ends after the first bounce after the basket.
The CSV uses the embedded video's 720 x 1280 pixels, measured from the top
left. Empty ball fields indicate unavailable or unmarked positions.

The sample comes from Pexels video 20521157, matching the uploaded filename.
https://www.pexels.com/video/20521157/
https://www.pexels.com/license/
The app uses a smaller encode of the public UHD file. The supplied upload
exceeded the transfer limit, so edits to the upload could not be checked.
The shot study does not infer defensive spacing or distance from this view.

ANALYSIS LAB

Use the lab tab for the simulated team possession. Use Import video for
your own clip. All analysis runs on your device. Export before closing or
replacing the clip. Imported video changes are kept in memory only.
1. Open the Analysis lab to explore the simulated possession.
2. Import a video. Choose a fixed angle with the whole painted lane visible.
   Click Calibrate court and follow the four prompts. Looking from midcourt
   toward the hoop, click the left and right baseline corners of the paint,
   then its right and left corners on the free throw line. This assumes an
   NBA lane 16 ft wide and 19 ft long. A camera pan, cut or zoom invalidates
   this calibration. The map shows the basket end out to about 35 feet.
3. Click Auto track. It samples at 5 Hz for up to 30 seconds starting from
   the current time. CPU inference can take several seconds per sample.
   Stop retains completed samples. The generic COCO-SSD model detects people
   and sports balls. It can miss small balls or detect referees. Nearest
   position matching can switch IDs when players cross. Team labels are
   provisional slots, not jersey recognition. Swap detected IDs to exchange
   two entire automatic tracks. A1-A5 are offense and D1-D5 defense.
4. Select an ID and click at the player's feet. Repeat at other times.
   Select Ball and click the center of the ball to trace missed flight paths.
   Manual points interpolate linearly between marks and take priority there.
   Add extra marks on curves. Undo edit reverts manual edits or calibration.
5. Pause at release, select the offensive shooter and click Mark release.
   Distance is from their floor position to the spot below the hoop, 5.25 ft
   from the baseline. Spacing is the nearest marked defender at that time.
   These are estimates. The ball trail is a 2D video path, not a 3D arc.
6. Export CSV before closing or changing clips. Positions are sampled at
   10 Hz plus manual and shot timestamps. Pixel origin is top left. Court
   coordinates in feet start at the left baseline corner, y toward midcourt.
   Blank fields mean unavailable. Edits live in memory only.


SOURCE FILES

CourtScope.html contains the interface. study.js, study.css and motion.js
drive the shot study. lab.js implements the simulator and video analysis.
tf.js, coco.js and weights.js provide TensorFlow.js and the COCO-SSD Lite
MobileNet V2 detector. See license for the Apache 2.0 terms. The files are
ready to run and can be edited in place.

WINDOWS POWERSHELL

For CourtScope-Video-Project.zip saved in your Downloads folder, run these
commands once. They also work from C:\Windows\System32. No admin rights
are required. Use a fresh destination if this folder already exists.

$folder = Join-Path $HOME 'CourtScope-Video'
Expand-Archive -LiteralPath "$HOME\Downloads\CourtScope-Video-Project.zip" -DestinationPath $folder
Start-Process -FilePath "$folder\CourtScope.html"

To reopen the extracted app later:
Start-Process -FilePath "$HOME\CourtScope-Video\CourtScope.html"

If you downloaded only the standalone HTML instead, run:
Start-Process -FilePath "$HOME\Downloads\CourtScope-Video.html"
