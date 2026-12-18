# ML Hub

[Home](https://www.figma.com/design/U29bRzdeA57X9t1fNyPWbt?node-id=20-2) · [Mobile home](https://www.figma.com/design/U29bRzdeA57X9t1fNyPWbt?node-id=20-141) · [Desktop workbench](https://www.figma.com/design/U29bRzdeA57X9t1fNyPWbt?node-id=8-2) · [Phone](https://www.figma.com/design/U29bRzdeA57X9t1fNyPWbt?node-id=8-61) · [All models](https://www.figma.com/design/U29bRzdeA57X9t1fNyPWbt?node-id=28-2) · [Mobile models](https://www.figma.com/design/U29bRzdeA57X9t1fNyPWbt?node-id=28-71)

## Site map and flow

- Algorithm lessons share a guide and a short experiment. Keep the explanation available above the controls without pushing the chart off the first screen. The guide covers the process, best uses and limitations. Related lessons follow the experiment.
- In Algorithm comparison, align the maps on equal axes and put model selectors directly above each plot. Keep a shared legend and prediction summary visible before the first map on phones. One query moves in both views, with keyboard sliders below. The test set stays fixed when model settings change.
- The shared plot uses Cartesian coordinates from 0 to 100. Pair pointer interactions with labeled keyboard controls. The gradient descent surface uses its own parameter axes and an overhead view.

- The library groups tasks under All, Explore, Train and Visualize. The input filter stays in the URL and carries across compatible tasks. Each entry identifies the input and whether processing happens on the device or on the analysis server.
- On `/models/visualize`, inspect the digit network, compare phrase weights or explore sentence vectors. The network playground, decision tree and audio classifier also appear in Train. Keep sample data available before file selection or device permission.
- Text projects save only on request. Show unsaved edits near Projects and CSV. CSV exchanges training examples, while browser projects also remember the test message and trained state.

- The home page at `/` introduces the workbench, links to the library and explains the three model workflows. The old `/Landing` URL redirects home.
- The transparent navbar overlays the hero. The ML Hub wordmark stays on one line at every screen size. [Griflan](https://www.awwwards.com/sites/griflan-2/) inspired the type scale and [Sakazuki](https://www.awwwards.com/sites/sakazuki/) informed the open background.
- The black and violet hero adapts the WebGL background from [Simon’s portfolio](https://saiimonn.xaria.dev). Browsers without WebGL use a static CSS background. Figma shows stills of this effect.
- Lenis smooths wheel and trackpad scrolling. Touch scrolling stays native. Reduced motion disables smoothing and keeps the background still.
- On `/playground`, drag the divider or focus it and use the arrow keys. Switch subjects without losing the split position. Choose Use your photo to open the detector. The percentage counts white pixels across the full edge map, independent of the visible crop and slider position.
- Browse `/models`, `/models/analytical` or `/models/trainable`. On desktop, hovering or focusing a link reveals the sample from below over 700 ms as it scales from 110% to 100% over one second. Phones and touchscreens use inline thumbnails. Hand landmarks, digit strokes and object and class labels are illustrative. The library shows browser tools first, then adds server models when they load. Retry refreshes that list without leaving the selected category.
- On `/models/[id]`, check the input, run analysis and compare the result. For photo inputs, choose a file or drop it into the input area. Edge results open with the complete map and offer the same draggable comparison as the workbench. The color detector sends frames after the user starts the camera.
- On `/models/image-classifier`, add examples, train, test and manage projects. Browser storage is specific to the device and origin.
- The old `/not-supported` link returns to the workbench.
- The shared [desktop footer](https://www.figma.com/design/U29bRzdeA57X9t1fNyPWbt?node-id=31-2) and [mobile footer](https://www.figma.com/design/U29bRzdeA57X9t1fNyPWbt?node-id=31-45) pair navigation and a Back to top link with a violet scanline mark. [Baseten on Footer Design](https://www.footer.design/sites/baseten) inspired the wordmark scale.

## Components and states

The client uses variable Satoshi. The Figma draft uses Inter. The comparison carries the color. White actions sit on graphite, with amber reserved for selection, focus and measurements. The desktop input and result columns stack in task order on phones.

Shared rules live in `client/app/globals.css`. Navigation uses ordinary links. The comparison uses a native range and pressed buttons. Library filters are routes so back navigation preserves the category. Loading, unavailable and empty views should always leave navigation accessible.

## Source material

The workbench follows the UI audit in [Unslop by Damir Sokolovsky](https://github.com/heydamir/unslop). The [Open Design ClickHouse study](https://github.com/nexu-io/open-design/blob/main/design-systems/clickhouse/DESIGN.md) informed control contrast. [Ross Halfin](https://www.rosshalfin.com/) and [Jon McCormack](https://jonmccormack.com/) informed photo placement and thumbnail navigation.

The photos in `client/public/examples` come from Unsplash. The matching PNG files are outputs of the local Edge Detector. Selecting a sample updates the edge map, ten swatches and detected region. Palettes were computed at 140 px wide. The classifier chart illustrates the output format without claiming a prediction. Hover feedback uses 160–180 ms transitions, disabled for reduced motion. The full library includes the other available models.

| Photo | Source |
| --- | --- |
| Tiger | [Unsplash](https://images.unsplash.com/photo-1561731216-c3a4d99437d5) |
| Car | [Unsplash](https://images.unsplash.com/photo-1503376780353-7e6692767b70) |
| Peaks | [Unsplash](https://images.unsplash.com/photo-1493246507139-91e8fad9978e) |
