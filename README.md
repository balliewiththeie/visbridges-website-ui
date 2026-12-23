# VISBRIDGES · Industrial inspection UI

[**Open the live demo ↗**](https://balliewiththeie.github.io/visbridges-website-ui/)　 [Compare the scans](https://balliewiththeie.github.io/visbridges-website-ui/#features)　 [Adjust the tank level](https://balliewiththeie.github.io/visbridges-website-ui/#calibration)　 [Try the ticket flow](https://balliewiththeie.github.io/visbridges-website-ui/#ticket)

<p>
  <a href="https://balliewiththeie.github.io/visbridges-website-ui/"><img width="76%" src="docs/showcase/desktop.jpg" alt="VISBRIDGES desktop homepage with a night view of a refinery beside the headline"></a>
  <a href="docs/showcase/mobile.jpg"><img width="22%" src="docs/showcase/mobile.jpg" alt="Mobile homepage with the refinery below the headline and demo button"></a>
</p>

How do you show a repair team exactly where an inspector found a problem? I designed this responsive product page around a single tank. Visitors can locate it in a survey, examine a gap beneath its foundation and try preparing a repair ticket.

## Two views of the same place

[![A draggable red divider aligns a simulated point cloud with a full-colour panorama of the same tanks, pipes and stairs.](docs/showcase/comparison.jpg)](https://balliewiththeie.github.io/visbridges-website-ui/#features)

Drag the red divider across the yellow stairs. The stairs stay in place as the scan gives way to the panorama, so you can follow the same pipe in both views. The two corner buttons let you see either view in full.

## A closer look at the evidence

[![Four foundation photos beside an inspection finding, with a line connecting the selected detail to a circular magnifier.](docs/showcase/inspection.jpg)](https://balliewiththeie.github.io/visbridges-website-ui/#inspection)

Hover over a photo or tap a detail. A line connects that point to a magnified view, keeping the original photo and the inspector’s notes visible together.

## Tank level on desktop and mobile

<p>
  <a href="https://balliewiththeie.github.io/visbridges-website-ui/#calibration"><img width="78%" src="docs/showcase/calibration.jpg" alt="Desktop tank simulator with the liquid level alongside net volume, fill percentage and remaining capacity"></a>
  <a href="docs/showcase/mobile-calibration.jpg"><img width="19.5%" src="docs/showcase/mobile-calibration.jpg" alt="Phone layout with the tank above its readings and slider"></a>
</p>

The amber fill, height marker and volume readings respond to one slider. On a phone, the controls sit below the tank so your finger stays clear of the illustration.

## From finding to repair ticket

[![Three steps for selecting findings, reviewing the ticket name and checking the number of findings before sending.](docs/showcase/ticket.jpg)](https://balliewiththeie.github.io/visbridges-website-ui/#ticket)

Choose a second finding to see the suggested title and count change. The [mobile layout](docs/showcase/mobile-ticket.jpg) stacks the same three steps in reading order. The final confirmation is simulated and sends nothing to Planexa.

## Local preview

Serve the `docs/` folder over HTTP with a static web server. For example, run `python -m http.server 8000 --directory docs --bind 127.0.0.1` and open [localhost:8000](http://localhost:8000/). No build step is needed.

The prototype uses HTML, CSS, JavaScript and Canvas. The scan, AI-generated inspection photos and tank readings are illustrative. The one-minute overview includes English captions, 4K streaming and a 1080p fallback.

[Manrope font license](docs/OFL.txt) · [HLS player license](docs/video/LICENSE)
